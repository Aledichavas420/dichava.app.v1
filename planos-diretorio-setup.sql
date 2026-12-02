-- ══════════════════════════════════════════════════════════════
-- dichava.app · Diretório só a partir do plano Profissional
--
-- Regra NOVA: o plano Essencial (R$ 79,90) é só para uso do painel.
-- Para aparecer no diretório da Rede dichava, é preciso plano
-- Profissional ou Clínica.
--
-- Grandfather (vovô): TODO profissional que JÁ ESTÁ aprovado hoje
-- continua no diretório, mesmo no Essencial, para sempre. A regra
-- nova vale só para quem entrar daqui pra frente.
--
-- Como funciona: uma coluna "sticky" (diretorio_legado). A view do
-- diretório mostra quem é Profissional/Clínica OU quem é legado.
-- Nada recalcula esse flag depois, então renovar o plano não tira
-- ninguém que já estava.
--
-- Rode no SQL Editor do Supabase (uma vez). Idempotente.
-- ══════════════════════════════════════════════════════════════

-- 1) Flag sticky de "já estava no diretório"
alter table public.profissionais
  add column if not exists diretorio_legado boolean not null default false;

-- 2) Grandfather: todos os aprovados de HOJE continuam aparecendo.
--    (roda uma vez; quem entrar depois nasce com o flag em false)
update public.profissionais
   set diretorio_legado = true
 where status = 'aprovado'
   and diretorio_legado = false;

-- 3) View do diretório: aprovado E (plano Profissional/Clínica OU legado).
--    Mantém exatamente as mesmas colunas seguras de antes.
drop view if exists public.profissionais_pub;
create view public.profissionais_pub as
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
  and ( plano in ('profissional','clinica') or diretorio_legado = true );

grant select on public.profissionais_pub to anon, authenticated;

notify pgrst, 'reload schema';

-- ── Conferência (opcional)
-- Quantos aparecem hoje no diretório:
--   select count(*) from public.profissionais_pub;
-- Um novo Essencial (não-legado) NÃO deve aparecer:
--   select id, nome, plano, diretorio_legado, status from public.profissionais
--    where status='aprovado' and plano='essencial' and diretorio_legado=false;
