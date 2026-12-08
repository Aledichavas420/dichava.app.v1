-- ══════════════════════════════════════════════════════════════
-- dichava.app · Portal do paciente — senha + contrato
--
-- 1) Senha do paciente: além do código (entregue pelo profissional),
--    o paciente cria uma senha para os próximos acessos. Login passa a
--    ser e-mail + senha; o código vira "primeiro acesso / esqueci a
--    senha". A senha é guardada com hash (bcrypt via pgcrypto).
--
-- 2) Contrato no portal: o profissional vincula um contrato ao paciente
--    (clinica_id + pac_local_id) e ele aparece no portal para assinar e
--    consultar sempre que quiser (reusa /contrato/?id= já existente).
--
-- Requer portal-paciente-setup.sql já aplicado. Rode no SQL Editor.
-- ══════════════════════════════════════════════════════════════

create extension if not exists pgcrypto;

-- ───────────────────────── SENHA ─────────────────────────
alter table public.portal_acessos add column if not exists senha_hash text;

-- define/redefine a senha (precisa do código + e-mail) e já devolve o login
create or replace function public.portal_definir_senha(p_codigo text, p_email text, p_senha text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare a public.portal_acessos;
begin
  a := public._portal_acesso(p_codigo, p_email);
  if a.id is null then return jsonb_build_object('ok', false, 'erro', 'acesso'); end if;
  if length(coalesce(p_senha,'')) < 4 then return jsonb_build_object('ok', false, 'erro', 'curta'); end if;
  update public.portal_acessos set senha_hash = crypt(p_senha, gen_salt('bf')) where id = a.id;
  return jsonb_build_object('ok', true, 'codigo', a.codigo, 'nome', a.nome, 'dados', a.dados, 'atualizado_em', a.atualizado_em);
end $$;

-- login por e-mail + senha (devolve o código para as demais operações)
create or replace function public.portal_login_senha(p_email text, p_senha text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare a public.portal_acessos;
begin
  for a in
    select * from public.portal_acessos
     where lower(trim(email)) = lower(trim(p_email)) and ativo = true and senha_hash is not null
  loop
    if a.senha_hash = crypt(coalesce(p_senha,''), a.senha_hash) then
      return jsonb_build_object('ok', true, 'codigo', a.codigo, 'nome', a.nome, 'dados', a.dados, 'atualizado_em', a.atualizado_em);
    end if;
  end loop;
  return jsonb_build_object('ok', false);
end $$;

-- ───────────────────────── CONTRATO ─────────────────────────
-- liga um contrato a um paciente do portal (o profissional seta via painel)
alter table public.contratos add column if not exists clinica_id   uuid;
alter table public.contratos add column if not exists pac_local_id text;
create index if not exists contratos_portal on public.contratos(clinica_id, pac_local_id);

-- lista os contratos do paciente (pendentes e assinados)
create or replace function public.portal_contratos(p_codigo text, p_email text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare a public.portal_acessos;
begin
  a := public._portal_acesso(p_codigo, p_email);
  if a.id is null then raise exception 'acesso inválido'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('id',c.id,'titulo',c.titulo,'status',c.status,'aceite_em',c.aceite_em,'criado_em',c.criado_em) order by c.criado_em desc)
    from public.contratos c
    where c.clinica_id = a.clinica_id and c.pac_local_id = a.pac_local_id
  ), '[]'::jsonb);
end $$;

-- ───────────────────────── GRANTS ─────────────────────────
grant execute on function
  public.portal_definir_senha(text,text,text),
  public.portal_login_senha(text,text),
  public.portal_contratos(text,text)
to anon, authenticated;
