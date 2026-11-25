CREATE OR REPLACE FUNCTION public.sync_room_cards_batch(p_cidades jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_cidades integer;
  v_turnos integer;
BEGIN
  IF jsonb_typeof(p_cidades) IS DISTINCT FROM 'array' OR jsonb_array_length(p_cidades) = 0 THEN
    RAISE EXCEPTION 'Nenhuma cidade recebida';
  END IF;

  -- Serialize conference synchronizations so concurrent replacements cannot mix shifts.
  PERFORM pg_advisory_xact_lock(729104263);

  INSERT INTO public.room_counts (cidade, total_salas, updated_at)
  SELECT c.cidade, c.total_salas, now()
  FROM jsonb_to_recordset(p_cidades) AS c(cidade text, total_salas integer)
  ON CONFLICT (cidade) DO UPDATE
    SET total_salas = EXCLUDED.total_salas, updated_at = EXCLUDED.updated_at;
  GET DIAGNOSTICS v_cidades = ROW_COUNT;

  DELETE FROM public.room_usage AS r
  WHERE r.cidade IN (
    SELECT c.cidade FROM jsonb_to_recordset(p_cidades) AS c(cidade text)
  );

  INSERT INTO public.room_usage (cidade, turno, salas_usadas)
  SELECT c.cidade, u.turno, u.salas_usadas
  FROM jsonb_to_recordset(p_cidades) AS c(cidade text, usage jsonb)
  CROSS JOIN LATERAL jsonb_to_recordset(c.usage) AS u(turno text, salas_usadas integer);
  GET DIAGNOSTICS v_turnos = ROW_COUNT;

  RETURN jsonb_build_object('success', true, 'cidades', v_cidades, 'turnos', v_turnos);
END;
$$;
REVOKE ALL ON FUNCTION public.sync_room_cards_batch(jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.sync_room_cards_batch(jsonb) TO service_role;