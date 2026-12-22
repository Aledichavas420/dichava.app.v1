-- ════════════════════════════════════════════════════════════
-- dichava.app · Respirar junto e Mandar força
-- Presença anônima, sem nenhum texto. As telas só recebem contagens:
-- nenhuma função devolve quem é quem. Tudo se apaga sozinho.
-- Rode uma vez no Supabase, em SQL Editor. Pode rodar de novo sem problema.
-- ════════════════════════════════════════════════════════════

-- ── Respirar junto ──
create table if not exists public.respirar_agora (
  user_id uuid primary key references auth.users(id) on delete cascade,
  visto   timestamptz not null default now()
);
create table if not exists public.respirar_dias (
  user_id uuid not null references auth.users(id) on delete cascade,
  dia     date not null default current_date,
  primary key (user_id, dia)
);
create index if not exists respirar_agora_visto on public.respirar_agora (visto);
create index if not exists respirar_dias_dia on public.respirar_dias (dia);
alter table public.respirar_agora enable row level security;
alter table public.respirar_dias  enable row level security;
revoke all on public.respirar_agora, public.respirar_dias from anon, authenticated;

-- outros = quem está respirando agora, sem contar quem pergunta. t = relógio do servidor, pra acertar o compasso.
create or replace function public.respirar_ver()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'não autenticado'; end if;
  return jsonb_build_object(
    'outros', (select count(*) from public.respirar_agora where visto > now() - interval '50 seconds' and user_id <> auth.uid()),
    'semana', (select count(distinct user_id) from public.respirar_dias where dia > current_date - 7),
    't', floor(extract(epoch from clock_timestamp()) * 1000));
end $$;

create or replace function public.respirar_ping()
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'não autenticado'; end if;
  insert into public.respirar_agora (user_id, visto) values (auth.uid(), now()) on conflict (user_id) do update set visto = now();
  insert into public.respirar_dias (user_id) values (auth.uid()) on conflict do nothing;
  if random() < .02 then
    delete from public.respirar_agora where visto < now() - interval '1 hour';
    delete from public.respirar_dias where dia < current_date - 8;
  end if;
  return public.respirar_ver();
end $$;

create or replace function public.respirar_sair()
returns void language sql security definer set search_path = public as $$
  delete from public.respirar_agora where user_id = auth.uid();
$$;

-- ── Mandar força ──
-- Só existe pedido de quem tocou em "Quero receber". Vale 24 horas.
create table if not exists public.forca_pedidos (
  user_id uuid primary key references auth.users(id) on delete cascade,
  em      timestamptz not null default now()
);
create table if not exists public.forca_envios (
  de   uuid not null references auth.users(id) on delete cascade,
  para uuid not null references public.forca_pedidos(user_id) on delete cascade,
  em   timestamptz not null default now(),
  primary key (de, para)
);
create index if not exists forca_envios_para on public.forca_envios (para);
alter table public.forca_pedidos enable row level security;
alter table public.forca_envios  enable row level security;
revoke all on public.forca_pedidos, public.forca_envios from anon, authenticated;

-- precisam = pedidos abertos de outras pessoas que ainda não receberam nada meu. meu = quantas luzes chegaram pra mim.
create or replace function public.forca_ver()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'não autenticado'; end if;
  return jsonb_build_object(
    'precisam', (select count(*) from public.forca_pedidos p where p.em > now() - interval '24 hours' and p.user_id <> uid
                 and not exists (select 1 from public.forca_envios e where e.de = uid and e.para = p.user_id)),
    'meu', (select jsonb_build_object('luzes', (select count(*) from public.forca_envios e where e.para = uid))
            from public.forca_pedidos p where p.user_id = uid and p.em > now() - interval '24 hours'));
end $$;

create or replace function public.forca_pedir()
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'não autenticado'; end if;
  delete from public.forca_pedidos where em < now() - interval '24 hours';   -- os envios caem junto
  insert into public.forca_pedidos (user_id) values (auth.uid()) on conflict (user_id) do nothing;
  return public.forca_ver();
end $$;

create or replace function public.forca_parar()
returns void language sql security definer set search_path = public as $$
  delete from public.forca_pedidos where user_id = auth.uid();
$$;

-- A luz vai pra quem recebeu menos até agora. Uma por pessoa, até 30 por dia.
create or replace function public.forca_enviar()
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); alvo uuid;
begin
  if uid is null then raise exception 'não autenticado'; end if;
  if (select count(*) from public.forca_envios where de = uid and em > now() - interval '24 hours') < 30 then
    select p.user_id into alvo from public.forca_pedidos p
     where p.em > now() - interval '24 hours' and p.user_id <> uid
       and not exists (select 1 from public.forca_envios e where e.de = uid and e.para = p.user_id)
     order by (select count(*) from public.forca_envios e where e.para = p.user_id), p.em limit 1;
    if alvo is not null then insert into public.forca_envios (de, para) values (uid, alvo) on conflict do nothing; end if;
  end if;
  return public.forca_ver() || jsonb_build_object('foi', alvo is not null);
end $$;

revoke all on function public.respirar_ver(), public.respirar_ping(), public.respirar_sair(), public.forca_ver(), public.forca_pedir(), public.forca_parar(), public.forca_enviar() from public, anon;
grant execute on function public.respirar_ver(), public.respirar_ping(), public.respirar_sair(), public.forca_ver(), public.forca_pedir(), public.forca_parar(), public.forca_enviar() to authenticated;

notify pgrst, 'reload schema';
