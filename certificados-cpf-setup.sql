-- ══════════════════════════════════════════════════════════════
-- dichava.app · Certificados — adiciona CPF do participante
-- O participante preenche o CPF no link de presença; o CPF aparece
-- nos modelos de certificado e na validação.
-- Requer certificados-setup.sql. Rode no SQL Editor. Idempotente.
-- ══════════════════════════════════════════════════════════════

alter table public.cert_presencas add column if not exists cpf text;

-- registra presença agora com CPF (guarda só os dígitos)
create or replace function public.cert_presenca_add(
  p_evento uuid, p_nome text, p_email text, p_profissao text default null,
  p_cidade text default null, p_cpf text default null
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare ok boolean; v_cpf text;
begin
  select ativo into ok from public.cert_eventos where id = p_evento;
  if ok is null then return jsonb_build_object('erro','evento não encontrado'); end if;
  if ok = false then return jsonb_build_object('erro','inscrições encerradas'); end if;
  if coalesce(trim(p_nome),'')='' or coalesce(trim(p_email),'') !~ '.+@.+\..+' then
    return jsonb_build_object('erro','preencha nome e e-mail válidos');
  end if;
  v_cpf := nullif(regexp_replace(coalesce(p_cpf,''),'\D','','g'),'');
  insert into public.cert_presencas (evento_id, nome, email, profissao, cidade, cpf)
  values (p_evento, trim(p_nome), lower(trim(p_email)), nullif(trim(p_profissao),''), nullif(trim(p_cidade),''), v_cpf)
  on conflict (evento_id, email)
  do update set nome = excluded.nome, profissao = excluded.profissao,
                cidade = excluded.cidade, cpf = coalesce(excluded.cpf, public.cert_presencas.cpf);
  return jsonb_build_object('ok', true);
end;
$$;

-- validação passa a devolver o CPF
create or replace function public.cert_validar(p_codigo text)
returns jsonb language sql security definer set search_path = public as $$
  select jsonb_build_object(
    'valido', true,
    'nome', p.nome,
    'cpf', p.cpf,
    'profissao', p.profissao,
    'cidade', p.cidade,
    'codigo', p.codigo,
    'emitido_em', p.emitido_em,
    'evento', e.titulo,
    'data_evento', e.data_evento,
    'carga_horaria', e.carga_horaria,
    'modalidade', e.modalidade,
    'local_emissao', e.local_emissao,
    'modelo', e.modelo
  )
  from public.cert_presencas p
  join public.cert_eventos  e on e.id = p.evento_id
  where p.codigo = upper(trim(p_codigo)) and p.emitido_em is not null;
$$;

grant execute on function public.cert_presenca_add(uuid,text,text,text,text,text) to anon, authenticated;
grant execute on function public.cert_validar(text)                                to anon, authenticated;

-- IMPORTANTE: recarrega o cache do PostgREST (senão a nova função com CPF
-- pode não ser reconhecida e o formulário de presença falha ao enviar).
notify pgrst, 'reload schema';

-- ── Conferência rápida (opcional) ──
-- Veja se a coluna existe e se há CPF gravado nos últimos registros:
--   select nome, email, cpf, codigo, emitido_em
--     from public.cert_presencas order by criado_em desc limit 5;
-- Se 'cpf' vier NULL, essa presença foi registrada ANTES do CPF existir:
-- refaça o preenchimento pelo link /presenca (o mesmo e-mail atualiza o CPF)
-- e emita/valide o certificado de novo.
