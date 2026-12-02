-- ══════════════════════════════════════════════════════════════
-- dichava.app · Portal do paciente — extras
--   1) Configurações/preferências (ex.: lembrete por e-mail)
--   2) Materiais compartilhados pelo profissional
--   3) Respostas de sessão (confirmar / remarcar / avisar falta)
--   4) Apoio para o lembrete automático por e-mail (coluna de controle)
--
-- Requer portal-paciente-setup.sql. Rode no SQL Editor. Idempotente.
-- ══════════════════════════════════════════════════════════════

create extension if not exists pgcrypto;

-- preferências do paciente + controle do último lembrete enviado
alter table public.portal_acessos add column if not exists prefs jsonb not null default '{}'::jsonb;
alter table public.portal_acessos add column if not exists lembrete_data date;

-- ───────── materiais compartilhados pelo profissional ─────────
create table if not exists public.portal_materiais (
  id           uuid        primary key default gen_random_uuid(),
  clinica_id   uuid        not null,
  pac_local_id text        not null,
  titulo       text        not null,
  url          text,
  descricao    text,
  criado_em    timestamptz not null default now()
);
create index if not exists portal_materiais_pac on public.portal_materiais(clinica_id, pac_local_id);

-- ───────── respostas do paciente às sessões ─────────
create table if not exists public.portal_sessao_respostas (
  id        uuid        primary key default gen_random_uuid(),
  acesso_id uuid        not null references public.portal_acessos(id) on delete cascade,
  data      date,
  hora      text,
  tipo      text        not null,  -- 'confirmado' | 'remarcar' | 'falta'
  mensagem  text,
  visto     boolean     not null default false,
  criado_em timestamptz not null default now()
);
create index if not exists portal_sessao_resp_acesso on public.portal_sessao_respostas(acesso_id);

alter table public.portal_materiais        enable row level security;
alter table public.portal_sessao_respostas enable row level security;

drop policy if exists portal_materiais_prof on public.portal_materiais;
create policy portal_materiais_prof on public.portal_materiais
  for all using (public.portal_sou_da_clinica(clinica_id))
  with check (public.portal_sou_da_clinica(clinica_id));

drop policy if exists portal_sessao_resp_prof on public.portal_sessao_respostas;
create policy portal_sessao_resp_prof on public.portal_sessao_respostas
  for all using (exists(select 1 from public.portal_acessos a where a.id=acesso_id and public.portal_sou_da_clinica(a.clinica_id)))
  with check (exists(select 1 from public.portal_acessos a where a.id=acesso_id and public.portal_sou_da_clinica(a.clinica_id)));

-- ───────── RPCs do paciente (código + e-mail) ─────────
create or replace function public.portal_conta(p_codigo text, p_email text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare a public.portal_acessos;
begin
  a := public._portal_acesso(p_codigo, p_email);
  if a.id is null then raise exception 'acesso inválido'; end if;
  return jsonb_build_object('email',a.email,'nome',a.nome,'prefs',a.prefs,'tem_senha',(a.senha_hash is not null));
end $$;

create or replace function public.portal_prefs_salvar(p_codigo text, p_email text, p_prefs jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare a public.portal_acessos; r jsonb;
begin
  a := public._portal_acesso(p_codigo, p_email);
  if a.id is null then raise exception 'acesso inválido'; end if;
  update public.portal_acessos
     set prefs = coalesce(prefs,'{}'::jsonb) || coalesce(p_prefs,'{}'::jsonb)
   where id = a.id returning prefs into r;
  return r;
end $$;

create or replace function public.portal_materiais_listar(p_codigo text, p_email text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare a public.portal_acessos;
begin
  a := public._portal_acesso(p_codigo, p_email);
  if a.id is null then raise exception 'acesso inválido'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id',m.id,'titulo',m.titulo,'url',m.url,'descricao',m.descricao,'criado_em',m.criado_em) order by m.criado_em desc)
    from public.portal_materiais m where m.clinica_id=a.clinica_id and m.pac_local_id=a.pac_local_id),'[]'::jsonb);
end $$;

-- registra a resposta do paciente a uma sessão (substitui a anterior da mesma data)
create or replace function public.portal_sessao_responder(p_codigo text, p_email text, p_data date, p_hora text, p_tipo text, p_msg text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare a public.portal_acessos;
begin
  a := public._portal_acesso(p_codigo, p_email);
  if a.id is null then raise exception 'acesso inválido'; end if;
  if p_tipo not in ('confirmado','remarcar','falta') then raise exception 'tipo inválido'; end if;
  delete from public.portal_sessao_respostas where acesso_id=a.id and data=p_data;
  insert into public.portal_sessao_respostas(acesso_id,data,hora,tipo,mensagem)
    values(a.id,p_data,nullif(p_hora,''),p_tipo,nullif(trim(coalesce(p_msg,'')),''));
  return jsonb_build_object('ok',true);
end $$;

create or replace function public.portal_sessao_respostas_listar(p_codigo text, p_email text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare a public.portal_acessos;
begin
  a := public._portal_acesso(p_codigo, p_email);
  if a.id is null then raise exception 'acesso inválido'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('data',r.data,'tipo',r.tipo) order by r.data)
    from public.portal_sessao_respostas r where r.acesso_id=a.id),'[]'::jsonb);
end $$;

grant execute on function
  public.portal_conta(text,text),
  public.portal_prefs_salvar(text,text,jsonb),
  public.portal_materiais_listar(text,text),
  public.portal_sessao_responder(text,text,date,text,text,text),
  public.portal_sessao_respostas_listar(text,text)
to anon, authenticated;

-- ══════════════════════════════════════════════════════════════
-- LEMBRETE AUTOMÁTICO POR E-MAIL (portal)
-- Depende da Edge Function "portal-lembretes" publicada e do pg_cron/pg_net.
-- A função varre portal_acessos (sessões de amanhã no espelho) e envia
-- e-mail pra quem tem prefs->>'lembretes' diferente de 'false'.
--
--   supabase functions deploy portal-lembretes --no-verify-jwt
--   Secrets: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY,
--            EMAIL_FROM, WEBHOOK_SECRET
--
-- Agendamento (rode UMA vez; ajuste a URL do projeto e o WEBHOOK_SECRET):
--
-- select cron.schedule('portal-lembretes-diario', '0 12 * * *', $$
--   select net.http_post(
--     url     := 'https://gnpwaywyexcevtzbwiyq.supabase.co/functions/v1/portal-lembretes',
--     headers := jsonb_build_object('Content-Type','application/json','x-webhook-secret','COLOQUE_O_WEBHOOK_SECRET'),
--     body    := '{}'::jsonb
--   );
-- $$);
-- (12:00 UTC ~ 09:00 no horário de Brasília. Para remover: select cron.unschedule('portal-lembretes-diario');)
-- ══════════════════════════════════════════════════════════════
