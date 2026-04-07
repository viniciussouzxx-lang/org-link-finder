
-- Drop old columns and add new ones
ALTER TABLE public.dashboard_data
  DROP COLUMN IF EXISTS turma,
  DROP COLUMN IF EXISTS sala,
  DROP COLUMN IF EXISTS curso_serie;

ALTER TABLE public.dashboard_data
  ADD COLUMN IF NOT EXISTS ies text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS grupo text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS curso text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS semestre integer NOT NULL DEFAULT 1;

-- Clear existing data
TRUNCATE TABLE public.dashboard_data;
