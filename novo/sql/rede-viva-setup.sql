-- ════════════════════════════════════════════════════════════
-- dichava.app · A rede: Floresta, O que ajudou, Mapa de luzes e Dupla de pausa
-- Sem nenhum texto digitado. As telas recebem só somas, porcentagens e sinais
-- prontos; nenhuma função devolve quem é quem.
-- Rode uma vez no Supabase, em SQL Editor, DEPOIS de rede-junto-setup.sql.
-- Pode rodar de novo sem problema.
-- ════════════════════════════════════════════════════════════

create or replace function public.rede_hoje() returns date language sql stable set search_path = public as $$
  select (now() at time zone 'America/Sao_Paulo')::date;
$$;

-- ── Floresta: cada pessoa da semana é uma árvore, que cresce a cada cuidado (até 5 por dia).
--    Não guarda o que a pessoa fez, só quantos cuidados ──
create table if not exists public.rede_folhas (
  user_id uuid     not null references auth.users(id) on delete cascade,
  dia     date     not null,
  n       smallint not null default 1 check (n between 1 and 5),
  primary key (user_id, dia)
);
create index if not exists rede_folhas_dia on public.rede_folhas (dia);

-- ── Mapa: só o estado, e só de quem escolheu ──
create table if not exists public.rede_estados (
  user_id uuid primary key references auth.users(id) on delete cascade,
  uf      text not null check (uf in ('ac','al','am','ap','ba','ce','df','es','go','ma','mg','ms','mt','pa','pb','pe','pi','pr','rj','rn','ro','rr','rs','sc','se','sp','to'))
);

-- ── O que ajudou: um humor e até 3 respostas prontas por dia ──
create table if not exists public.rede_ajudou (
  user_id uuid       not null references auth.users(id) on delete cascade,
  dia     date       not null,
  humor   text       not null check (humor in ('tranquilo','bem','triste','ansioso','intenso')),
  opcoes  smallint[] not null check (cardinality(opcoes) between 1 and 3 and opcoes <@ array[0,1,2,3,4,5,6,7,8,9,10,11]::smallint[]),
  primary key (user_id, dia)
);
create index if not exists rede_ajudou_humor on public.rede_ajudou (humor, dia);

-- ── Dupla de pausa ──
create table if not exists public.dupla_fila (
  user_id uuid primary key references auth.users(id) on delete cascade,
  inicio  date not null,
  trilha  int  not null check (trilha in (7,14,31)),
  rosto   jsonb not null,
  visto   timestamptz not null default now()
);
create table if not exists public.duplas (
  id       uuid primary key default gen_random_uuid(),
  a        uuid not null references auth.users(id) on delete cascade,
  b        uuid not null references auth.users(id) on delete cascade,
  a_inicio date not null, b_inicio date not null, a_trilha int not null, b_trilha int not null,
  a_rosto  jsonb not null, b_rosto jsonb not null,
  em       timestamptz not null default now(),
  a_saiu   timestamptz, b_saiu timestamptz
);
create index if not exists duplas_a on public.duplas (a, em desc);
create index if not exists duplas_b on public.duplas (b, em desc);
create table if not exists public.dupla_sinais (
  id    bigserial primary key,
  dupla uuid not null references public.duplas(id) on delete cascade,
  de    uuid not null references auth.users(id) on delete cascade,
  sinal smallint not null check (sinal between 0 and 5),
  em    timestamptz not null default now()
);
create index if not exists dupla_sinais_d on public.dupla_sinais (dupla, em desc);

do $$ declare t text; begin
  foreach t in array array['rede_folhas','rede_estados','rede_ajudou','dupla_fila','duplas','dupla_sinais'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;

-- ═══ Floresta e mapa ═══
create or replace function public.rede_ver()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); hj date := public.rede_hoje(); seg date := date_trunc('week', public.rede_hoje())::date;
begin
  if uid is null then raise exception 'não autenticado'; end if;
  return jsonb_build_object(
    'minhas',  (select coalesce(sum(n), 0) from public.rede_folhas where dia >= seg and user_id = uid),
    'pessoas', (select count(distinct user_id) from public.rede_folhas where dia >= seg),
    -- quantas árvores pequenas, médias e grandes há no campo
    'tam',     (select jsonb_build_array(count(*) filter (where q < 3), count(*) filter (where q between 3 and 10), count(*) filter (where q > 10))
                from (select sum(n) q from public.rede_folhas where dia >= seg group by user_id) x),
    -- total de árvores até cada dia, de segunda até hoje
    'dias',    (select jsonb_agg((select count(*) from (select min(dia) p from public.rede_folhas where dia >= seg group by user_id) y where y.p <= g::date) order by g)
                from generate_series(seg, hj, interval '1 day') g),
    -- força da luz em 3 níveis, nunca o número, pra ninguém ser identificado num estado com pouca gente
    'luzes',   (select coalesce(jsonb_object_agg(uf, case when q >= 20 then 3 when q >= 5 then 2 else 1 end), '{}'::jsonb)
                from (select e.uf, count(*) q from public.rede_estados e join public.rede_folhas f on f.user_id = e.user_id and f.dia = hj group by e.uf) x),
    'meu',     (select uf from public.rede_estados where user_id = uid));
end $$;

create or replace function public.rede_plantar()
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'não autenticado'; end if;
  insert into public.rede_folhas as f (user_id, dia) values (auth.uid(), public.rede_hoje())
  on conflict (user_id, dia) do update set n = f.n + 1 where f.n < 5;
end $$;

-- p_uf nulo apaga a luz
create or replace function public.rede_estado(p_uf text)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'não autenticado'; end if;
  if p_uf is null then delete from public.rede_estados where user_id = auth.uid();
  else insert into public.rede_estados values (auth.uid(), p_uf) on conflict (user_id) do update set uf = excluded.uf; end if;
  return public.rede_ver();
end $$;

-- ═══ O que ajudou (últimos 30 dias; só mostra a partir de 5 pessoas) ═══
create or replace function public.ajudou_ver(p_humor text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); q int;
begin
  if uid is null then raise exception 'não autenticado'; end if;
  select count(distinct user_id) into q from public.rede_ajudou where humor = p_humor and dia > public.rede_hoje() - 30;
  return jsonb_build_object('pessoas', q,
    'lista', case when q < 5 then '[]'::jsonb else (select coalesce(jsonb_agg(jsonb_build_object('o', o, 'pc', round(100.0 * c / q)) order by c desc, o), '[]'::jsonb)
       from (select o, count(distinct user_id) c from public.rede_ajudou, unnest(opcoes) o where humor = p_humor and dia > public.rede_hoje() - 30 group by o order by c desc, o limit 5) x) end,
    'minhas', (select to_jsonb(opcoes) from public.rede_ajudou where user_id = uid and dia = public.rede_hoje() and humor = p_humor));
end $$;

create or replace function public.ajudou_marcar(p_humor text, p_opcoes int[])
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'não autenticado'; end if;
  insert into public.rede_ajudou values (auth.uid(), public.rede_hoje(), p_humor, (select array_agg(distinct o)::smallint[] from unnest(p_opcoes) o))
  on conflict (user_id, dia) do update set humor = excluded.humor, opcoes = excluded.opcoes;
  return public.ajudou_ver(p_humor);
end $$;

-- ═══ Dupla ═══
-- estado: 'fora' | 'fila' | 'dupla' | 'acabou' (a outra pessoa saiu)
create or replace function public.dupla_ver()
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); d public.duplas; sou_a boolean; hj date := public.rede_hoje();
begin
  if uid is null then raise exception 'não autenticado'; end if;
  select * into d from public.duplas where (a = uid and a_saiu is null) or (b = uid and b_saiu is null) order by em desc limit 1;
  if d.id is null then
    update public.dupla_fila set visto = now() where user_id = uid;
    return jsonb_build_object('estado', case when found then 'fila' else 'fora' end);
  end if;
  sou_a := d.a = uid;
  return jsonb_build_object(
    'estado', case when (case when sou_a then d.b_saiu else d.a_saiu end) is not null then 'acabou' else 'dupla' end,
    'eu', case when sou_a then d.a_rosto else d.b_rosto end,
    'par', (case when sou_a then d.b_rosto else d.a_rosto end) || jsonb_build_object(
       'dia', least(greatest(hj - case when sou_a then d.b_inicio else d.a_inicio end + 1, 1), case when sou_a then d.b_trilha else d.a_trilha end),
       'trilha', case when sou_a then d.b_trilha else d.a_trilha end,
       'quieto', hj - coalesce((select max(s.em) from public.dupla_sinais s where s.dupla = d.id and s.de <> uid), d.em)::date),
    'sinais', (select coalesce(jsonb_agg(jsonb_build_object('s', sinal, 'eu', de = uid, 'em', em) order by em), '[]'::jsonb)
               from (select * from public.dupla_sinais where dupla = d.id order by em desc limit 6) x));
end $$;

-- Entra na fila e já tenta formar: começo da pausa com até 3 dias de diferença, nunca a mesma pessoa de novo.
create or replace function public.dupla_entrar(p_inicio date, p_trilha int, p_f int, p_j int, p_n int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); r jsonb; o public.dupla_fila; v jsonb;
begin
  if uid is null then raise exception 'não autenticado'; end if;
  if p_f not between 0 and 11 or p_j not between 0 and 23 or p_n not between 1 and 99 then raise exception 'rosto inválido'; end if;
  perform pg_advisory_xact_lock(778123);
  v := public.dupla_ver();
  if v->>'estado' = 'dupla' then return v; end if;
  update public.duplas set a_saiu = now() where a = uid and a_saiu is null;
  update public.duplas set b_saiu = now() where b = uid and b_saiu is null;
  r := jsonb_build_object('f', p_f, 'j', p_j, 'n', p_n);
  select f.* into o from public.dupla_fila f
   where f.user_id <> uid and f.visto > now() - interval '3 days' and abs(f.inicio - p_inicio) <= 3
     and not exists (select 1 from public.duplas d where (d.a = uid and d.b = f.user_id) or (d.b = uid and d.a = f.user_id))
   order by (f.trilha = p_trilha) desc, abs(f.inicio - p_inicio), f.visto desc limit 1;
  if o.user_id is null then
    insert into public.dupla_fila (user_id, inicio, trilha, rosto) values (uid, p_inicio, p_trilha, r)
    on conflict (user_id) do update set inicio = excluded.inicio, trilha = excluded.trilha, rosto = excluded.rosto, visto = now();
  else
    insert into public.duplas (a, b, a_inicio, b_inicio, a_trilha, b_trilha, a_rosto, b_rosto) values (o.user_id, uid, o.inicio, p_inicio, o.trilha, p_trilha, o.rosto, r);
    delete from public.dupla_fila where user_id in (uid, o.user_id);
  end if;
  return public.dupla_ver();
end $$;

create or replace function public.dupla_sinal(p_sinal int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); d uuid;
begin
  if uid is null then raise exception 'não autenticado'; end if;
  select id into d from public.duplas where (a = uid or b = uid) and a_saiu is null and b_saiu is null order by em desc limit 1;
  if d is not null and (select count(*) from public.dupla_sinais where dupla = d and de = uid and em > now() - interval '24 hours') < 12 then
    insert into public.dupla_sinais (dupla, de, sinal) values (d, uid, p_sinal);
  end if;
  return public.dupla_ver();
end $$;

create or replace function public.dupla_sair()
returns void language plpgsql security definer set search_path = public as $$
begin
  delete from public.dupla_fila where user_id = auth.uid();
  update public.duplas set a_saiu = now() where a = auth.uid() and a_saiu is null;
  update public.duplas set b_saiu = now() where b = auth.uid() and b_saiu is null;
  delete from public.dupla_sinais s using public.duplas d where s.dupla = d.id and d.a_saiu is not null and d.b_saiu is not null;
end $$;

revoke all on function public.rede_hoje(), public.rede_ver(), public.rede_plantar(), public.rede_estado(text), public.ajudou_ver(text), public.ajudou_marcar(text, int[]), public.dupla_ver(), public.dupla_entrar(date, int, int, int, int), public.dupla_sinal(int), public.dupla_sair() from public, anon;
revoke all on function public.rede_hoje() from authenticated;
grant execute on function public.rede_ver(), public.rede_plantar(), public.rede_estado(text), public.ajudou_ver(text), public.ajudou_marcar(text, int[]), public.dupla_ver(), public.dupla_entrar(date, int, int, int, int), public.dupla_sinal(int), public.dupla_sair() to authenticated;

notify pgrst, 'reload schema';
