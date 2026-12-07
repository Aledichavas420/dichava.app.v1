-- ══════════════════════════════════════════════════════════════
-- dichava.app · Uso do app (analítica anônima e privacy-first)
--
-- Mede usuários diários/semanais, tempo médio de sessão e recorrência
-- SEM identificar ninguém: guarda só um ID aleatório de dispositivo
-- (gerado no navegador, não ligado a e-mail, nome ou conta), a página,
-- o dia e os segundos de sessão. Nada de IP, user-agent ou dado pessoal.
--
-- A escrita entra por uma RPC controlada (uso_ping, security definer);
-- ninguém lê a tabela direto, só o admin (eh_admin).
-- Requer public.eh_admin() (admin-setup.sql). Rode no SQL Editor. Idempotente.
-- ══════════════════════════════════════════════════════════════

create table if not exists public.uso_sessoes (
  session_id uuid primary key,
  anon_id    uuid not null,
  dia        date not null default ((now() at time zone 'America/Sao_Paulo')::date),
  path       text,
  segundos   integer not null default 0,
  criado_em  timestamptz not null default now(),
  visto_em   timestamptz not null default now()
);
create index if not exists uso_sessoes_dia  on public.uso_sessoes(dia);
create index if not exists uso_sessoes_anon on public.uso_sessoes(anon_id, dia);

alter table public.uso_sessoes enable row level security;

-- Leitura só do admin.
grant select on public.uso_sessoes to authenticated;
drop policy if exists uso_admin_select on public.uso_sessoes;
create policy uso_admin_select on public.uso_sessoes
  for select to authenticated using (public.eh_admin());
-- Sem policy de insert/update: ninguém escreve direto, só a RPC abaixo.

-- RPC pública: registra/atualiza a sessão. Guarda a MAIOR duração vista.
create or replace function public.uso_ping(p_session uuid, p_anon uuid, p_path text, p_seg integer)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_seg  int  := least(greatest(coalesce(p_seg,0),0), 21600);           -- cap em 6h
  v_path text := left(coalesce(nullif(trim(p_path),''), '/'), 80);
begin
  if p_session is null or p_anon is null then return; end if;
  insert into public.uso_sessoes (session_id, anon_id, path, segundos)
  values (p_session, p_anon, v_path, v_seg)
  on conflict (session_id) do update
    set segundos = greatest(public.uso_sessoes.segundos, excluded.segundos),
        visto_em = now(),
        path     = coalesce(public.uso_sessoes.path, excluded.path);
end $$;
grant execute on function public.uso_ping(uuid,uuid,text,integer) to anon, authenticated;

-- RPC do admin: resumo de uso (DAU/WAU, tempo médio, recorrência, série 14d).
create or replace function public.admin_uso_stats()
returns json language plpgsql security definer set search_path = public as $$
declare r json; hoje date := (now() at time zone 'America/Sao_Paulo')::date;
begin
  if not public.eh_admin() then raise exception 'not authorized'; end if;
  with
  prim as ( select anon_id, min(dia) as d0 from public.uso_sessoes group by anon_id ),
  dh   as ( select distinct anon_id from public.uso_sessoes where dia = hoje ),
  serie as (
    select g::date as dia,
      (select count(distinct anon_id) from public.uso_sessoes s where s.dia = g::date) as dau,
      (select count(*)                from public.uso_sessoes s where s.dia = g::date) as sessoes,
      (select coalesce(round(avg(segundos) filter (where segundos > 0)),0)
         from public.uso_sessoes s where s.dia = g::date) as seg_medio
    from generate_series(hoje - 13, hoje, interval '1 day') g
  )
  select json_build_object(
    'hoje',             hoje,
    'dau_hoje',         (select count(*) from dh),
    'dau_ontem',        (select count(distinct anon_id) from public.uso_sessoes where dia = hoje - 1),
    'wau',              (select count(distinct anon_id) from public.uso_sessoes where dia >  hoje - 7),
    'mau',              (select count(distinct anon_id) from public.uso_sessoes where dia >  hoje - 30),
    'sessoes_hoje',     (select count(*) from public.uso_sessoes where dia = hoje),
    'seg_medio_hoje',   (select coalesce(round(avg(segundos) filter (where segundos > 0)),0)
                           from public.uso_sessoes where dia = hoje),
    'seg_medio_7d',     (select coalesce(round(avg(segundos) filter (where segundos > 0)),0)
                           from public.uso_sessoes where dia > hoje - 7),
    'recorrentes_hoje', (select count(*) from dh join prim on prim.anon_id = dh.anon_id where prim.d0 < hoje),
    'novos_hoje',       (select count(*) from dh join prim on prim.anon_id = dh.anon_id where prim.d0 = hoje),
    'ret_d1', (
      select case when den = 0 then null else round(100.0 * num / den) end from (
        select
          (select count(*) from prim where d0 = hoje - 1) as den,
          (select count(distinct s.anon_id)
             from public.uso_sessoes s join prim on prim.anon_id = s.anon_id
             where prim.d0 = hoje - 1 and s.dia = hoje) as num
      ) x
    ),
    'serie', (select coalesce(json_agg(json_build_object(
               'dia', dia, 'dau', dau, 'sessoes', sessoes, 'seg', seg_medio) order by dia), '[]'::json)
             from serie)
  ) into r;
  return r;
end $$;
revoke all on function public.admin_uso_stats() from public, anon;
grant execute on function public.admin_uso_stats() to authenticated;

notify pgrst, 'reload schema';
