-- Trigger function to log unit changes automatically
CREATE OR REPLACE FUNCTION public.log_unit_changes()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  field_name text;
  field_label text;
  old_val text;
  new_val text;
  fields text[] := ARRAY[
    'coordenador_nome', 'coordenador_telefone', 'coordenador_email',
    'gerente_nome', 'gerente_telefone', 'gerente_email',
    'endereco', 'aluguel', 'universidade',
    'responsavel_calendario', 'responsavel_rh', 'responsavel_cap',
    'estado', 'codigo', 'cidade'
  ];
  labels text[] := ARRAY[
    'Coordenador', 'Telefone do Coordenador', 'Email do Coordenador',
    'Gerente', 'Telefone do Gerente', 'Email do Gerente',
    'Endereço', 'Aluguel', 'Universidade',
    'Responsável Calendário', 'Responsável RH', 'Responsável CAP',
    'Estado', 'Código', 'Cidade'
  ];
BEGIN
  FOR i IN 1..array_length(fields, 1) LOOP
    field_name := fields[i];
    field_label := labels[i];

    EXECUTE format('SELECT ($1).%I::text, ($2).%I::text', field_name, field_name)
      INTO old_val, new_val
      USING OLD, NEW;

    old_val := COALESCE(TRIM(old_val), '');
    new_val := COALESCE(TRIM(new_val), '');

    IF old_val IS DISTINCT FROM new_val AND new_val <> '' THEN
      INSERT INTO public.unit_changes (cidade, campo_alterado, valor_novo)
      VALUES (NEW.cidade, field_label, new_val);
    END IF;
  END LOOP;

  RETURN NEW;
END;
$$;

-- Create the trigger on units table
CREATE TRIGGER on_unit_update
  AFTER UPDATE ON public.units
  FOR EACH ROW
  EXECUTE FUNCTION public.log_unit_changes();

-- Enable realtime for unit_changes
ALTER PUBLICATION supabase_realtime ADD TABLE public.unit_changes;