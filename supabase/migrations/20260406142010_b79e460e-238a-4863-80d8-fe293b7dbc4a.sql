
CREATE TABLE public.dashboard_data (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  cidade text NOT NULL,
  unidade text NOT NULL,
  curso_serie text NOT NULL,
  turma text NOT NULL,
  turno text NOT NULL,
  sala text NOT NULL,
  enturmado integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.dashboard_data ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access on dashboard_data"
  ON public.dashboard_data FOR SELECT
  USING (true);

CREATE INDEX idx_dashboard_data_cidade ON public.dashboard_data (cidade);
CREATE INDEX idx_dashboard_data_turno ON public.dashboard_data (turno);
