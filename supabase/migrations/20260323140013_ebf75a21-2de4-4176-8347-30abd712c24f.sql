CREATE TABLE public.courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cidade text NOT NULL,
  turno text NOT NULL,
  curso_serie text NOT NULL,
  nome_disciplina text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated read access on courses"
  ON public.courses
  FOR SELECT
  TO authenticated
  USING (true);

CREATE INDEX idx_courses_cidade ON public.courses(cidade);
CREATE INDEX idx_courses_curso_serie ON public.courses(curso_serie);
