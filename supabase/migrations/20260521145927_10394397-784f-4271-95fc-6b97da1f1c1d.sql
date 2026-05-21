
CREATE TABLE public.class_counts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  cidade TEXT NOT NULL,
  curso TEXT NOT NULL,
  turno TEXT NOT NULL,
  qtd_turmas INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX idx_class_counts_cidade ON public.class_counts(cidade);

ALTER TABLE public.class_counts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access on class_counts"
ON public.class_counts FOR SELECT
USING (true);

CREATE POLICY "Block inserts class_counts"
ON public.class_counts FOR INSERT
WITH CHECK (false);

CREATE POLICY "Block updates class_counts"
ON public.class_counts FOR UPDATE
USING (false);

CREATE POLICY "Block deletes class_counts"
ON public.class_counts FOR DELETE
USING (false);
