CREATE OR REPLACE FUNCTION public.get_distinct_cidades()
RETURNS TABLE(cidade text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT DISTINCT d.cidade
  FROM public.dashboard_data d
  ORDER BY d.cidade;
$$;