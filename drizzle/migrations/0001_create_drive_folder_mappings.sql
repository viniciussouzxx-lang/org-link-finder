CREATE TABLE public.drive_folder_mappings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  drive_folder_id TEXT NOT NULL UNIQUE,
  drive_folder_name TEXT NOT NULL,
  unit_id UUID NOT NULL REFERENCES public.units(id) ON DELETE CASCADE,
  created_by_email TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT drive_folder_id_length CHECK (char_length(drive_folder_id) BETWEEN 1 AND 255),
  CONSTRAINT drive_folder_name_length CHECK (char_length(drive_folder_name) BETWEEN 1 AND 500)
);

CREATE INDEX drive_folder_mappings_unit_id_idx ON public.drive_folder_mappings(unit_id);

GRANT ALL ON public.drive_folder_mappings TO service_role;

ALTER TABLE public.drive_folder_mappings ENABLE ROW LEVEL SECURITY;

COMMENT ON TABLE public.drive_folder_mappings IS 'Associações administrativas entre pastas privadas do Google Drive e unidades. Acesso exclusivo via service role após validação do token HMAC de administrador.';