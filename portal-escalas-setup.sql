-- ════════════════════════════════════════════════════════════
-- dichava.app · Escalas no Portal do Paciente
--
-- Permite o PROFISSIONAL "pedir" uma escala (AUDIT, PHQ-9, GAD-7,
-- DAST-10, ASSIST) para o paciente responder no Portal. O paciente
-- responde (código + e-mail, como o resto do portal), a pontuação é
-- calculada no app e a resposta volta para o prontuário.
--
-- Segurança: o paciente não acessa a tabela direto; tudo passa por
-- funções SECURITY DEFINER que exigem código + e-mail. O profissional
-- (dono/membro da clínica do acesso) gerencia via RLS.
--
-- Requer: portal-paciente-setup.sql. Rode no SQL Editor. Idempotente.
-- ════════════════════════════════════════════════════════════

create table if not exists public.portal_escalas (
  id            uuid        primary key default gen_random_uuid(),
  acesso_id     uuid        not null references public.portal_acessos(id) on delete cascade,
  escala        text        not null,                   -- 'phq9'|'gad7'|'audit'|'dast10'|'assist'
  subs          text,                                   -- substância (só ASSIST), opcional
  obs_prof      text,                                   -- recado do profissional
  status        text        not null default 'pendente',-- pendente | respondida | cancelada
  respostas     jsonb,                                  -- respostas do paciente
  score         int,                                    -- pontuação calculada no envio
  faixa         text,                                   -- rótulo de interpretação no envio
  pedido_em     timestamptz not null default now(),
  respondida_em timestamptz
);
create index if not exists portal_escalas_acesso on public.portal_escalas(acesso_id);
create index if not exists portal_escalas_status on public.portal_escalas(acesso_id, status);

alter table public.portal_escalas enable row level security;

-- Profissional (dono/membro da clínica do acesso) gerencia tudo via RLS.
-- O paciente NÃO tem policy: só chega pelas RPCs abaixo.
drop policy if exists portal_escalas_prof on public.portal_escalas;
create policy portal_escalas_prof on public.portal_escalas
  for all using (exists(select 1 from public.portal_acessos a where a.id = acesso_id and public.portal_sou_da_clinica(a.clinica_id)))
  with check (exists(select 1 from public.portal_acessos a where a.id = acesso_id and public.portal_sou_da_clinica(a.clinica_id)));

-- ──────────────── RPCs do PROFISSIONAL ────────────────
-- Atribui uma escala a um paciente (precisa do portal já ativo).
create or replace function public.portal_escala_atribuir(p_clinica uuid, p_pac_local text, p_escala text, p_subs text default null, p_obs text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare a public.portal_acessos; r public.portal_escalas;
begin
  if not public.portal_sou_da_clinica(p_clinica) then raise exception 'sem permissão'; end if;
  if coalesce(trim(p_escala),'') = '' then raise exception 'escala obrigatória'; end if;
  select * into a from public.portal_acessos
   where clinica_id = p_clinica and pac_local_id = p_pac_local and ativo = true;
  if a.id is null then raise exception 'portal do paciente não está ativo'; end if;
  insert into public.portal_escalas(acesso_id, escala, subs, obs_prof)
    values(a.id, p_escala, nullif(trim(coalesce(p_subs,'')),''), nullif(trim(coalesce(p_obs,'')),''))
    returning * into r;
  return jsonb_build_object('id', r.id);
end $$;

-- Cancela um pedido ainda pendente.
create or replace function public.portal_escala_cancelar(p_clinica uuid, p_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.portal_sou_da_clinica(p_clinica) then raise exception 'sem permissão'; end if;
  update public.portal_escalas e set status = 'cancelada'
   where e.id = p_id
     and e.status = 'pendente'
     and exists(select 1 from public.portal_acessos a where a.id = e.acesso_id and a.clinica_id = p_clinica);
end $$;

-- ──────────────── RPCs do PACIENTE (código + e-mail) ────────────────
-- Lista pendentes + respondidas (as canceladas não aparecem).
create or replace function public.portal_escalas_listar(p_codigo text, p_email text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare a public.portal_acessos;
begin
  a := public._portal_acesso(p_codigo, p_email);
  if a.id is null then raise exception 'acesso inválido'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', e.id, 'escala', e.escala, 'subs', e.subs, 'obs', e.obs_prof,
      'status', e.status, 'score', e.score, 'faixa', e.faixa,
      'pedido_em', e.pedido_em, 'respondida_em', e.respondida_em)
      order by (e.status = 'pendente') desc, e.pedido_em desc)
    from public.portal_escalas e
    where e.acesso_id = a.id and e.status in ('pendente','respondida')
  ), '[]'::jsonb);
end $$;

-- Grava a resposta do paciente (pontuação calculada no app).
create or replace function public.portal_escala_responder(p_codigo text, p_email text, p_id uuid, p_respostas jsonb, p_score int, p_faixa text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare a public.portal_acessos; r public.portal_escalas;
begin
  a := public._portal_acesso(p_codigo, p_email);
  if a.id is null then raise exception 'acesso inválido'; end if;
  update public.portal_escalas
     set respostas = p_respostas, score = p_score, faixa = p_faixa,
         status = 'respondida', respondida_em = now()
   where id = p_id and acesso_id = a.id and status = 'pendente'
   returning * into r;
  if r.id is null then raise exception 'questionário não encontrado ou já respondido'; end if;
  return jsonb_build_object('ok', true);
end $$;

-- ──────────────── GRANTS ────────────────
grant execute on function
  public.portal_escalas_listar(text,text),
  public.portal_escala_responder(text,text,uuid,jsonb,int,text)
to anon, authenticated;

grant execute on function
  public.portal_escala_atribuir(uuid,text,text,text,text),
  public.portal_escala_cancelar(uuid,uuid)
to authenticated;

notify pgrst, 'reload schema';
