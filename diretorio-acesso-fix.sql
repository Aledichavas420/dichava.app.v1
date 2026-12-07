-- ══════════════════════════════════════════════════════════════
-- dichava.app · Diretório — só mostra quem tem acesso ativo
--
-- Problema: a view profissionais_pub filtrava só por status='aprovado'
-- (e plano/legado), mas NÃO olhava o vencimento (acesso_ate). Resultado:
-- profissional com assinatura vencida continuava aparecendo no diretório.
--
-- Correção: adiciona o filtro de acesso. Mostra só quem está ativo e com
-- acesso em dia (com uma pequena carência, pra não sumir no meio de uma
-- renovação recorrente).
--
-- Requer planos-diretorio-setup.sql (coluna diretorio_legado). Idempotente.
-- ══════════════════════════════════════════════════════════════

create or replace view public.profissionais_pub as
select
  id, nome, tipo_prof, reg, bio, especialidades, modalidade, cidade,
  valor, duracao, disponibilidade, publicos, idiomas, foto, foto_mini, link, telefone,
  case when plano in ('profissional','clinica') then agenda_codigo else null end as agenda_codigo,
  destaque, ativo, em_teste, oculto_diretorio, status,
  capa,
  case when plano in ('profissional','clinica') then agenda_config else null end as agenda_config,
  bio_links, bio_config,
  instagram, site, linkedin, estado, instituicao, ano_formacao, especializacao
from public.profissionais
where status = 'aprovado'
  and ( plano in ('profissional','clinica') or diretorio_legado = true )
  and ativo = true
  and ( acesso_ate is null or acesso_ate > (now() - interval '3 days') );

grant select on public.profissionais_pub to anon, authenticated;

notify pgrst, 'reload schema';

-- ── Conferência ──
-- Quantos aparecem no diretório agora:
--   select count(*) from public.profissionais_pub;
-- Quem ESTAVA aparecendo mas tem acesso vencido (some agora):
--   select id, nome, plano, status, ativo, acesso_ate
--     from public.profissionais
--    where status='aprovado' and acesso_ate is not null
--      and acesso_ate <= (now() - interval '3 days')
--    order by acesso_ate;
