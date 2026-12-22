-- ════════════════════════════════════════════════════════════
-- dichava.app · Ranking dos jogos (Pausa)
-- Só entra quem autoriza. Aparece um apelido SORTEADO (três números que o
-- app traduz, ex.: "Lua de Boa 27"), nunca texto digitado, nome ou e-mail.
-- Ninguém lê as tabelas direto: tudo passa pelas funções abaixo.
-- Rode uma vez no Supabase, em SQL Editor. Pode rodar de novo sem problema.
-- ════════════════════════════════════════════════════════════

create table if not exists public.jogos_apelidos (
  user_id   uuid        primary key references auth.users(id) on delete cascade,
  figura    smallint    not null check (figura between 0 and 11),
  jeito     smallint    not null check (jeito  between 0 and 23),
  numero    smallint    not null check (numero between 1 and 99),
  aceito_em timestamptz not null default now()
);

-- Um resultado por pessoa, por jogo, por semana: o melhor. Sair (ou excluir a conta) apaga tudo.
create table if not exists public.jogos_ranking (
  user_id uuid        not null references public.jogos_apelidos(user_id) on delete cascade,
  jogo    text        not null check (jogo in ('pedras','flap','pop','pong','tetris','tintas')),
  semana  date        not null,
  pontos  int         not null check (pontos > 0),
  em      timestamptz not null default now(),
  primary key (user_id, jogo, semana)
);
create index if not exists jogos_ranking_lista on public.jogos_ranking (jogo, semana, pontos desc, em);

alter table public.jogos_apelidos enable row level security;
alter table public.jogos_ranking  enable row level security;
revoke all on public.jogos_apelidos, public.jogos_ranking from anon, authenticated;

-- A semana vira na segunda, no horário de Brasília.
create or replace function public.jogos_semana() returns date
language sql stable set search_path = public as $$
  select date_trunc('week', now() at time zone 'America/Sao_Paulo')::date;
$$;

-- Lista: os 20 primeiros e a posição de quem está pedindo. Nunca devolve id de ninguém.
create or replace function public.ranking_ver(p_jogo text, p_sempre boolean default false)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); r jsonb;
begin
  if uid is null then raise exception 'não autenticado'; end if;
  with melhor as (
    select distinct on (k.user_id) k.user_id, k.pontos, k.em
    from public.jogos_ranking k
    where k.jogo = p_jogo and (p_sempre or k.semana = public.jogos_semana())
    order by k.user_id, k.pontos desc, k.em
  ), l as (
    select m.*, a.figura, a.jeito, a.numero,
           rank() over (order by m.pontos desc) as pos,
           row_number() over (order by m.pontos desc, m.em) as ordem
    from melhor m join public.jogos_apelidos a using (user_id)
  )
  select jsonb_build_object(
    'total', (select count(*) from l),
    'lista', coalesce((select jsonb_agg(jsonb_build_object('pos', pos, 'f', figura, 'j', jeito, 'n', numero, 'p', pontos, 'eu', user_id = uid) order by ordem) from l where ordem <= 20), '[]'::jsonb),
    'eu',    (select jsonb_build_object('pos', pos, 'p', pontos) from l where user_id = uid),
    'apelido', (select jsonb_build_object('f', figura, 'j', jeito, 'n', numero) from public.jogos_apelidos where user_id = uid)
  ) into r;
  return r;
end $$;

-- Autorizar (ou trocar o apelido sorteado).
create or replace function public.ranking_entrar(p_figura int, p_jeito int, p_numero int)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'não autenticado'; end if;
  insert into public.jogos_apelidos (user_id, figura, jeito, numero)
  values (auth.uid(), p_figura, p_jeito, p_numero)
  on conflict (user_id) do update set figura = excluded.figura, jeito = excluded.jeito, numero = excluded.numero;
end $$;

-- Sair: apaga a autorização e todos os resultados.
create or replace function public.ranking_sair()
returns void language sql security definer set search_path = public as $$
  delete from public.jogos_apelidos where user_id = auth.uid();
$$;

-- Guarda o resultado da semana, só se for melhor. Sem autorização, ignora.
-- O teto barra números impossíveis; ponto feito no aparelho não tem como ser conferido 100%.
create or replace function public.ranking_enviar(p_jogo text, p_pontos int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); teto int;
begin
  if uid is null then raise exception 'não autenticado'; end if;
  teto := case p_jogo when 'pedras' then 400 when 'flap' then 1000 when 'pop' then 2000 when 'pong' then 2000 when 'tetris' then 1500 when 'tintas' then 1000 end;
  if teto is null then raise exception 'jogo inválido'; end if;
  if p_pontos between 1 and teto and exists (select 1 from public.jogos_apelidos where user_id = uid) then
    insert into public.jogos_ranking as k (user_id, jogo, semana, pontos)
    values (uid, p_jogo, public.jogos_semana(), p_pontos)
    on conflict (user_id, jogo, semana) do update set pontos = excluded.pontos, em = now()
    where k.pontos < excluded.pontos;
  end if;
  return public.ranking_ver(p_jogo, false) - 'lista';
end $$;

revoke all on function public.jogos_semana(), public.ranking_ver(text, boolean), public.ranking_entrar(int, int, int), public.ranking_sair(), public.ranking_enviar(text, int) from public, anon;
grant execute on function public.ranking_ver(text, boolean), public.ranking_entrar(int, int, int), public.ranking_sair(), public.ranking_enviar(text, int) to authenticated;

notify pgrst, 'reload schema';
