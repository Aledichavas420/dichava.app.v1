-- ════════════════════════════════════════════════════════════
-- dichava.app · Correção: login/senha do Portal do Paciente
--
-- Sintoma: ao criar a senha no portal (primeiro acesso), dá
-- "Não foi possível entrar agora". No banco o erro é:
--   42883: function gen_salt(unknown) does not exist
--
-- Causa: a extensão pgcrypto (bcrypt) fica no schema "extensions"
-- no Supabase, mas portal_definir_senha / portal_login_senha tinham
-- search_path = public, então não enxergavam gen_salt() / crypt().
--
-- Correção: recria as duas funções com search_path = public, extensions.
-- Idempotente. Rode no SQL Editor do Supabase.
-- ════════════════════════════════════════════════════════════

create extension if not exists pgcrypto;

-- define/redefine a senha (precisa do código + e-mail) e já devolve o login
create or replace function public.portal_definir_senha(p_codigo text, p_email text, p_senha text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare a public.portal_acessos;
begin
  a := public._portal_acesso(p_codigo, p_email);
  if a.id is null then return jsonb_build_object('ok', false, 'erro', 'acesso'); end if;
  if length(coalesce(p_senha,'')) < 4 then return jsonb_build_object('ok', false, 'erro', 'curta'); end if;
  update public.portal_acessos set senha_hash = crypt(p_senha, gen_salt('bf')) where id = a.id;
  return jsonb_build_object('ok', true, 'codigo', a.codigo, 'nome', a.nome, 'dados', a.dados, 'atualizado_em', a.atualizado_em);
end $$;

-- login por e-mail + senha (devolve o código para as demais operações)
create or replace function public.portal_login_senha(p_email text, p_senha text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare a public.portal_acessos;
begin
  for a in
    select * from public.portal_acessos
     where lower(trim(email)) = lower(trim(p_email)) and ativo = true and senha_hash is not null
  loop
    if a.senha_hash = crypt(coalesce(p_senha,''), a.senha_hash) then
      return jsonb_build_object('ok', true, 'codigo', a.codigo, 'nome', a.nome, 'dados', a.dados, 'atualizado_em', a.atualizado_em);
    end if;
  end loop;
  return jsonb_build_object('ok', false);
end $$;

grant execute on function
  public.portal_definir_senha(text,text,text),
  public.portal_login_senha(text,text)
to anon, authenticated;

notify pgrst, 'reload schema';
