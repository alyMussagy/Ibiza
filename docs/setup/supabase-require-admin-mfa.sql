-- Executar SÓ depois de todos os administradores configurarem o segundo factor no painel.
-- Passa a exigir aal2 na própria base de dados, para que a palavra-passe sozinha não chegue
-- mesmo chamando a API do Supabase directamente.
-- Reverter: voltar a executar a definição sem a linha do 'aal'.
CREATE OR REPLACE FUNCTION public.is_platform_admin() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT coalesce(auth.jwt()->>'aal','')='aal2'
   AND EXISTS(SELECT 1 FROM public.platform_roles WHERE profile_id=(SELECT auth.uid()) AND role='super_admin')
$$;
