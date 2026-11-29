-- ════════════════════════════════════════════════════════════
-- dichava.app · Inscrições (pré-cadastro da rede)
-- O admin cola os dados do Google Forms, importa, e envia o grupo
-- do WhatsApp + e-mail de confirmação. Só o admin acessa.
-- Requer public.eh_admin(). Rode no SQL Editor do Supabase.
-- ════════════════════════════════════════════════════════════

create extension if not exists "pgcrypto";

create table if not exists public.inscricoes (
  id         uuid        primary key default gen_random_uuid(),
  nome       text        not null,
  email      text,
  telefone   text,
  evento     text,          -- título da roda de conversa
  quando     text,          -- ex: "02/12 às 19h"
  obs        text,
  criado_em  timestamptz not null default now(),
  grupo_em   timestamptz,   -- quando o link do grupo foi enviado
  email_em   timestamptz    -- quando a confirmação por e-mail foi enviada
);

-- se a tabela já existia sem essas colunas:
alter table public.inscricoes add column if not exists evento text;
alter table public.inscricoes add column if not exists quando text;

alter table public.inscricoes enable row level security;

drop policy if exists inscricoes_admin on public.inscricoes;
create policy inscricoes_admin on public.inscricoes
  for all using (public.eh_admin()) with check (public.eh_admin());
