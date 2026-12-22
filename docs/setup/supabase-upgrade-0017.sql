-- Executar depois do upgrade 0016.
-- A versão de 5 argumentos (0015) deixou de ser usada e continuava aberta a anónimos.
DROP FUNCTION IF EXISTS public.record_traffic_session(uuid,text,text,text,text);
