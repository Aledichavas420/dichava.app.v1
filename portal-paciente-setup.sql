-- ════════════════════════════════════════════════════════════
-- dichava.app · Portal do Paciente
-- Um "espelho" por paciente (agenda, sessões, pagamentos) publicado
-- pelo painel da clínica. O paciente entra com CÓDIGO + E-MAIL (os dois
-- têm que bater) e lê só os próprios dados. Prontuário nunca sai daqui.
-- O paciente escreve de volta: anotações, pedidos de documento e as
-- ferramentas (registro entre sessões, plano de enfrentamento).
--
-- Segurança: as tabelas só têm policy para o profissional (dono/membro
-- da clínica). O paciente não tem acesso direto a tabela nenhuma; tudo
-- passa por funções SECURITY DEFINER que exigem código + e-mail.
--
-- Rode no SQL Editor do Supabase.
-- ════════════════════════════════════════════════════════════

create extension if not exists pgcrypto;

-- ───────────────────────── tabelas ─────────────────────────
create table if not exists public.portal_acessos (
  id            uuid        primary key default gen_random_uuid(),
  clinica_id    uuid        not null,
  pac_local_id  text        not null,        -- id do paciente dentro do DB da clínica
  codigo        text        not null unique, -- código de acesso único
  email         text        not null,        -- e-mail cadastrado (normalizado)
  nome          text,
  ativo         boolean     not null default true,
  dados         jsonb       not null default '{}'::jsonb, -- espelho: agenda, sessões, pagamentos
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  unique (clinica_id, pac_local_id)
);
create index if not exists portal_acessos_clinica on public.portal_acessos(clinica_id);

create table if not exists public.portal_notas (
  id            uuid        primary key default gen_random_uuid(),
  acesso_id     uuid        not null references public.portal_acessos(id) on delete cascade,
  texto         text        not null,
  compartilhada boolean     not null default false,  -- visível pro profissional?
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create index if not exists portal_notas_acesso on public.portal_notas(acesso_id);

create table if not exists public.portal_pedidos (
  id            uuid        primary key default gen_random_uuid(),
  acesso_id     uuid        not null references public.portal_acessos(id) on delete cascade,
  tipo          text        not null,                 -- relatorio / atestado / declaracao / recibo / outro
  descricao     text,
  status        text        not null default 'aberto',-- aberto / em_andamento / concluido
  resposta      text,
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create index if not exists portal_pedidos_acesso on public.portal_pedidos(acesso_id);

-- ferramentas do processo (registro entre sessões, plano de enfrentamento…)
create table if not exists public.portal_ferramentas (
  acesso_id     uuid        not null references public.portal_acessos(id) on delete cascade,
  chave         text        not null,                 -- 'registro' | 'plano'
  dados         jsonb       not null default '{}'::jsonb,
  compartilhada boolean     not null default false,
  atualizado_em timestamptz not null default now(),
  primary key (acesso_id, chave)
);

-- ───────────────────────── RLS ─────────────────────────
-- Quem é dono/membro da clínica?
create or replace function public.portal_sou_da_clinica(p_clinica uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists(
    select 1 from public.clinica_membros m
    where m.clinica_id = p_clinica and m.user_id = auth.uid()
  );
$$;

alter table public.portal_acessos     enable row level security;
alter table public.portal_notas       enable row level security;
alter table public.portal_pedidos     enable row level security;
alter table public.portal_ferramentas enable row level security;

drop policy if exists portal_acessos_prof on public.portal_acessos;
create policy portal_acessos_prof on public.portal_acessos
  for all using (public.portal_sou_da_clinica(clinica_id))
  with check (public.portal_sou_da_clinica(clinica_id));

drop policy if exists portal_notas_prof on public.portal_notas;
create policy portal_notas_prof on public.portal_notas
  for all using (exists(select 1 from public.portal_acessos a where a.id = acesso_id and public.portal_sou_da_clinica(a.clinica_id)))
  with check (exists(select 1 from public.portal_acessos a where a.id = acesso_id and public.portal_sou_da_clinica(a.clinica_id)));

drop policy if exists portal_pedidos_prof on public.portal_pedidos;
create policy portal_pedidos_prof on public.portal_pedidos
  for all using (exists(select 1 from public.portal_acessos a where a.id = acesso_id and public.portal_sou_da_clinica(a.clinica_id)))
  with check (exists(select 1 from public.portal_acessos a where a.id = acesso_id and public.portal_sou_da_clinica(a.clinica_id)));

drop policy if exists portal_ferr_prof on public.portal_ferramentas;
create policy portal_ferr_prof on public.portal_ferramentas
  for all using (exists(select 1 from public.portal_acessos a where a.id = acesso_id and public.portal_sou_da_clinica(a.clinica_id)))
  with check (exists(select 1 from public.portal_acessos a where a.id = acesso_id and public.portal_sou_da_clinica(a.clinica_id)));

-- ──────────────────── código único ────────────────────
create or replace function public.portal_gera_codigo()
returns text language plpgsql volatile set search_path = public as $$
declare c text; ok boolean;
begin
  loop
    select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789',(floor(random()*31)+1)::int,1),'')
      into c from generate_series(1,8);
    select not exists(select 1 from public.portal_acessos where codigo = c) into ok;
    exit when ok;
  end loop;
  return c;
end $$;

-- ──────────────── RPCs do PROFISSIONAL ────────────────
create or replace function public.portal_ativar(p_clinica uuid, p_pac_local text, p_email text, p_nome text, p_dados jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare r public.portal_acessos; e text;
begin
  if not public.portal_sou_da_clinica(p_clinica) then raise exception 'sem permissão'; end if;
  e := lower(trim(coalesce(p_email,'')));
  if e = '' then raise exception 'email obrigatório'; end if;
  select * into r from public.portal_acessos where clinica_id = p_clinica and pac_local_id = p_pac_local;
  if not found then
    insert into public.portal_acessos(clinica_id,pac_local_id,codigo,email,nome,ativo,dados)
      values(p_clinica,p_pac_local,public.portal_gera_codigo(),e,p_nome,true,coalesce(p_dados,'{}'::jsonb))
      returning * into r;
  else
    update public.portal_acessos
       set email=e, nome=p_nome, ativo=true, dados=coalesce(p_dados,dados), atualizado_em=now()
     where id=r.id returning * into r;
  end if;
  return jsonb_build_object('codigo',r.codigo,'email',r.email,'ativo',r.ativo);
end $$;

create or replace function public.portal_desativar(p_clinica uuid, p_pac_local text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.portal_sou_da_clinica(p_clinica) then raise exception 'sem permissão'; end if;
  update public.portal_acessos set ativo=false, atualizado_em=now()
   where clinica_id=p_clinica and pac_local_id=p_pac_local;
end $$;

-- sincroniza os espelhos (lote) só dos pacientes já ativos
create or replace function public.portal_sync(p_clinica uuid, p_itens jsonb)
returns void language plpgsql security definer set search_path = public as $$
declare it jsonb;
begin
  if not public.portal_sou_da_clinica(p_clinica) then raise exception 'sem permissão'; end if;
  for it in select * from jsonb_array_elements(coalesce(p_itens,'[]'::jsonb)) loop
    update public.portal_acessos
       set dados = coalesce(it->'dados','{}'::jsonb),
           email = coalesce(nullif(lower(trim(coalesce(it->>'email',''))),''), email),
           nome  = coalesce(it->>'nome', nome),
           atualizado_em = now()
     where clinica_id = p_clinica and pac_local_id = (it->>'pac_local_id') and ativo = true;
  end loop;
end $$;

-- ──────────────── RPCs do PACIENTE (código + e-mail) ────────────────
-- resolve o acesso; uso interno apenas (revogado do público mais abaixo)
create or replace function public._portal_acesso(p_codigo text, p_email text)
returns public.portal_acessos language sql stable security definer set search_path = public as $$
  select * from public.portal_acessos
   where upper(trim(codigo)) = upper(trim(p_codigo))
     and lower(trim(email))  = lower(trim(p_email))
     and ativo = true
   limit 1;
$$;

create or replace function public.portal_login(p_codigo text, p_email text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare a public.portal_acessos;
begin
  a := public._portal_acesso(p_codigo,p_email);
  if a.id is null then return jsonb_build_object('ok',false); end if;
  return jsonb_build_object('ok',true,'nome',a.nome,'dados',a.dados,'atualizado_em',a.atualizado_em);
end $$;

create or replace function public.portal_notas_listar(p_codigo text, p_email text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare a public.portal_acessos;
begin
  a := public._portal_acesso(p_codigo,p_email);
  if a.id is null then raise exception 'acesso inválido'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id',n.id,'texto',n.texto,'compartilhada',n.compartilhada,'criado_em',n.criado_em,'atualizado_em',n.atualizado_em) order by n.atualizado_em desc)
                   from public.portal_notas n where n.acesso_id=a.id),'[]'::jsonb);
end $$;

create or replace function public.portal_nota_salvar(p_codigo text, p_email text, p_id uuid, p_texto text, p_compartilhada boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare a public.portal_acessos; r public.portal_notas;
begin
  a := public._portal_acesso(p_codigo,p_email);
  if a.id is null then raise exception 'acesso inválido'; end if;
  if coalesce(trim(p_texto),'')='' then raise exception 'texto vazio'; end if;
  if p_id is null then
    insert into public.portal_notas(acesso_id,texto,compartilhada)
      values(a.id,p_texto,coalesce(p_compartilhada,false)) returning * into r;
  else
    update public.portal_notas set texto=p_texto, compartilhada=coalesce(p_compartilhada,false), atualizado_em=now()
      where id=p_id and acesso_id=a.id returning * into r;
    if r.id is null then raise exception 'nota não encontrada'; end if;
  end if;
  return jsonb_build_object('id',r.id);
end $$;

create or replace function public.portal_nota_apagar(p_codigo text, p_email text, p_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare a public.portal_acessos;
begin
  a := public._portal_acesso(p_codigo,p_email);
  if a.id is null then raise exception 'acesso inválido'; end if;
  delete from public.portal_notas where id=p_id and acesso_id=a.id;
end $$;

create or replace function public.portal_pedido_criar(p_codigo text, p_email text, p_tipo text, p_descricao text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare a public.portal_acessos; r public.portal_pedidos;
begin
  a := public._portal_acesso(p_codigo,p_email);
  if a.id is null then raise exception 'acesso inválido'; end if;
  insert into public.portal_pedidos(acesso_id,tipo,descricao)
    values(a.id, coalesce(nullif(trim(p_tipo),''),'outro'), p_descricao) returning * into r;
  return jsonb_build_object('id',r.id);
end $$;

create or replace function public.portal_pedidos_listar(p_codigo text, p_email text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare a public.portal_acessos;
begin
  a := public._portal_acesso(p_codigo,p_email);
  if a.id is null then raise exception 'acesso inválido'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'tipo',p.tipo,'descricao',p.descricao,'status',p.status,'resposta',p.resposta,'criado_em',p.criado_em) order by p.criado_em desc)
                   from public.portal_pedidos p where p.acesso_id=a.id),'[]'::jsonb);
end $$;

-- ferramentas: ler/salvar por chave ('registro', 'plano')
create or replace function public.portal_ferramenta_ler(p_codigo text, p_email text, p_chave text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare a public.portal_acessos; f public.portal_ferramentas;
begin
  a := public._portal_acesso(p_codigo,p_email);
  if a.id is null then raise exception 'acesso inválido'; end if;
  select * into f from public.portal_ferramentas where acesso_id=a.id and chave=p_chave;
  if f.acesso_id is null then return jsonb_build_object('dados','{}'::jsonb,'compartilhada',false); end if;
  return jsonb_build_object('dados',f.dados,'compartilhada',f.compartilhada,'atualizado_em',f.atualizado_em);
end $$;

create or replace function public.portal_ferramenta_salvar(p_codigo text, p_email text, p_chave text, p_dados jsonb, p_compartilhada boolean)
returns void language plpgsql security definer set search_path = public as $$
declare a public.portal_acessos;
begin
  a := public._portal_acesso(p_codigo,p_email);
  if a.id is null then raise exception 'acesso inválido'; end if;
  insert into public.portal_ferramentas(acesso_id,chave,dados,compartilhada,atualizado_em)
    values(a.id,p_chave,coalesce(p_dados,'{}'::jsonb),coalesce(p_compartilhada,false),now())
  on conflict (acesso_id,chave) do update
    set dados=excluded.dados, compartilhada=excluded.compartilhada, atualizado_em=now();
end $$;

-- ──────────────── GRANTS ────────────────
-- helper interno: ninguém chama direto
revoke all on function public._portal_acesso(text,text) from public, anon, authenticated;

-- paciente (anon) chama o login e as operações do próprio acesso
grant execute on function
  public.portal_login(text,text),
  public.portal_notas_listar(text,text),
  public.portal_nota_salvar(text,text,uuid,text,boolean),
  public.portal_nota_apagar(text,text,uuid),
  public.portal_pedido_criar(text,text,text,text),
  public.portal_pedidos_listar(text,text),
  public.portal_ferramenta_ler(text,text,text),
  public.portal_ferramenta_salvar(text,text,text,jsonb,boolean)
to anon, authenticated;

-- profissional (logado) gerencia os acessos
grant execute on function
  public.portal_ativar(uuid,text,text,text,jsonb),
  public.portal_desativar(uuid,text),
  public.portal_sync(uuid,jsonb)
to authenticated;
