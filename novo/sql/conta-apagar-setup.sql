-- ════════════════════════════════════════════════════════════
-- dichava.app · Apagar meus dados e Excluir minha conta (app do paciente)
--
-- 1) rede_apagar_meus_dados(): apaga tudo o que a pessoa deixou nos recursos
--    coletivos (Respirar junto, Força, Floresta, O que ajudou, Mapa, Dupla,
--    ranking, termômetro, pausa coletiva e Passa adiante). A conta continua.
-- 2) excluir_conta_app(): apaga também a conta e o login. Não guarda e-mail
--    nem motivo. Conta de profissional ou de equipe de clínica é recusada
--    aqui: nela há dados de pacientes, e a exclusão é pelo painel.
--
-- Nenhuma das duas recebe id: usam sempre auth.uid(), então ninguém apaga
-- os dados de outra pessoa.
-- Rode uma vez no Supabase, em SQL Editor, DEPOIS de rede-junto, rede-viva e
-- jogos-ranking. Pode rodar de novo sem problema.
-- ════════════════════════════════════════════════════════════

create or replace function public.tem_coluna(t text, c text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = t and column_name = c);
$$;
revoke all on function public.tem_coluna(text, text) from public, anon, authenticated;

create or replace function public.rede_apagar_meus_dados()
returns void language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); x text[];
begin
  if uid is null then raise exception 'não autenticado'; end if;
  -- ordem: primeiro o que aponta para outras tabelas
  foreach x slice 1 in array array[
    ['forca_envios','de'], ['forca_pedidos','user_id'], ['respirar_agora','user_id'], ['respirar_dias','user_id'],
    ['rede_folhas','user_id'], ['rede_estados','user_id'], ['rede_ajudou','user_id'],
    ['dupla_fila','user_id'], ['dupla_sinais','de'], ['duplas','a'], ['duplas','b'],
    ['jogos_ranking','user_id'], ['jogos_apelidos','user_id'],
    ['app_termometro','user_id'], ['app_tbreak_ativos','user_id'], ['app_passa','user_id']
  ] loop
    -- tabela que ainda não existe não tem o que apagar; qualquer outro erro cancela tudo
    if public.tem_coluna(x[1], x[2]) then
      execute format('delete from public.%I where %I::text = $1', x[1], x[2]) using uid::text;
    end if;
  end loop;
end $$;

create or replace function public.excluir_conta_app()
returns void language plpgsql security definer set search_path = public, auth as $$
declare uid uuid := auth.uid(); x text[]; n int;
begin
  if uid is null then raise exception 'não autenticado'; end if;

  foreach x slice 1 in array array[['clinicas','dono_id'], ['clinica_membros','user_id'], ['profissionais','id']] loop
    if public.tem_coluna(x[1], x[2]) then
      execute format('select count(*) from public.%I where %I::text = $1', x[1], x[2]) into n using uid::text;
      if n > 0 then raise exception 'conta_profissional'; end if;
    end if;
  end loop;

  perform public.rede_apagar_meus_dados();
  if to_regclass('public.mensagens') is not null and to_regclass('public.conversas') is not null then
    delete from public.mensagens where conversa_id in (select id from public.conversas where user_id = uid);
  end if;
  foreach x slice 1 in array array[
    ['conversas','user_id'], ['registros','user_id'], ['solicitacoes','user_id'], ['avaliacoes_prof','user_id'],
    ['push_subs','user_id'], ['perfis','user_id'], ['cadastro_lembrete','user_id'], ['pagamentos','user_id'],
    ['indicacoes','indicado_id']
  ] loop
    if public.tem_coluna(x[1], x[2]) then
      execute format('delete from public.%I where %I::text = $1', x[1], x[2]) using uid::text;
    end if;
  end loop;

  delete from auth.users where id = uid;
end $$;

revoke all on function public.rede_apagar_meus_dados(), public.excluir_conta_app() from public, anon;
grant execute on function public.rede_apagar_meus_dados(), public.excluir_conta_app() to authenticated;

notify pgrst, 'reload schema';
