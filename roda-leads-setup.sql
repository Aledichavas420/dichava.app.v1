-- ══════════════════════════════════════════════════════════════
-- dichava.app · roda_leads — contatos da roda pra convidar pra Rede
-- Guarda quem participou da roda e marcou interesse. O painel admin
-- lê, filtra e marca como enviado. Dados PRIVADOS: só o admin acessa.
-- Rode no Supabase → SQL Editor. Idempotente.
-- Depois rode o arquivo de importação dos contatos (separado, não vai
-- pro repositório porque contém dados pessoais).
-- ══════════════════════════════════════════════════════════════

create table if not exists public.roda_leads (
  id             uuid primary key default gen_random_uuid(),
  nome           text,
  primeiro_nome  text,
  email          text unique,
  whatsapp       text,                 -- só dígitos, formato 55DDDNUMERO
  cidade         text,
  categoria      text,                 -- resposta de "Você é:" (ex.: Psicóloga(o))
  registro       text,
  interesse      text,                 -- 'Talvez' | 'Sim, quero saber mais'
  origem         text default 'roda 2026-11',
  respondido_em  timestamptz,
  enviado_em     timestamptz,          -- preenchido quando o convite é disparado
  criado_em      timestamptz default now()
);

alter table public.roda_leads enable row level security;

-- Só o admin (função eh_admin, decide pelo e-mail do login) acessa.
drop policy if exists roda_leads_admin_all on public.roda_leads;
create policy roda_leads_admin_all on public.roda_leads
  for all using ( public.eh_admin() ) with check ( public.eh_admin() );

-- recarrega o cache do PostgREST
notify pgrst, 'reload schema';
