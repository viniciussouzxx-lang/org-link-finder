CREATE OR REPLACE FUNCTION public.get_distinct_cidades()
RETURNS TABLE(cidade text)
LANGUAGE sql
STABLE SECURITY INVOKER
SET search_path TO 'public'
AS $function$
  SELECT DISTINCT d.cidade
  FROM public.dashboard_data d
  ORDER BY d.cidade;
$function$;

GRANT EXECUTE ON FUNCTION public.get_distinct_cidades() TO anon, authenticated;