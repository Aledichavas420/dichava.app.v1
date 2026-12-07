-- ══════════════════════════════════════════════════════════════
-- dichava.app · Parça — controle de uso (proteção de custo)
--
-- NÃO guarda conversa nenhuma. Só conta quantas mensagens cada
-- aparelho (anon_id aleatório, sem identificar a pessoa) manda por dia,
-- pra limitar o gasto com a API de IA. A Edge Function "parca" chama a
-- função parca_consumir a cada mensagem.
--
-- Ajuste os dois limites abaixo como quiser. Rode no SQL Editor.
-- ══════════════════════════════════════════════════════════════

create table if not exists public.parca_uso (
  anon_id text not null,
  dia     date not null default ((now() at time zone 'America/Sao_Paulo')::date),
  total   integer not null default 0,
  primary key (anon_id, dia)
);
create index if not exists parca_uso_dia on public.parca_uso(dia);

alter table public.parca_uso enable row level security;
-- ninguém lê direto; só o admin (pra acompanhar o volume)
drop policy if exists parca_uso_admin on public.parca_uso;
create policy parca_uso_admin on public.parca_uso
  for select to authenticated using (public.eh_admin());

-- Consome 1 mensagem e diz se pode seguir. Caps aqui dentro:
--   LIMITE_POR_APARELHO = 60 mensagens/dia por anon_id
--   TETO_GLOBAL_DIA     = 4000 mensagens/dia no total (rede de segurança)
create or replace function public.parca_consumir(p_anon text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_dia  date := (now() at time zone 'America/Sao_Paulo')::date;
  v_anon text := coalesce(nullif(trim(p_anon), ''), 'sem-id');
  per  integer;
  glob integer;
  LIMITE_POR_APARELHO constant integer := 60;
  TETO_GLOBAL_DIA     constant integer := 4000;
begin
  insert into public.parca_uso (anon_id, dia, total)
  values (v_anon, v_dia, 1)
  on conflict (anon_id, dia) do update set total = public.parca_uso.total + 1
  returning total into per;

  select coalesce(sum(total), 0) into glob from public.parca_uso where dia = v_dia;

  if per > LIMITE_POR_APARELHO then
    return jsonb_build_object('ok', false, 'motivo', 'limite diario');
  end if;
  if glob > TETO_GLOBAL_DIA then
    return jsonb_build_object('ok', false, 'motivo', 'capacidade do dia');
  end if;
  return jsonb_build_object('ok', true, 'usos', per);
end $$;

-- a Edge Function chama via service_role; liberamos execução ampla.
grant execute on function public.parca_consumir(text) to anon, authenticated, service_role;

notify pgrst, 'reload schema';

-- ── Conferência (opcional) ──
--   select dia, count(*) aparelhos, sum(total) mensagens
--     from public.parca_uso group by dia order by dia desc limit 7;
