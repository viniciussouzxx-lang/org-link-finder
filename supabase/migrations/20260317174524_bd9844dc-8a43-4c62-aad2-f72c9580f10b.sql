
CREATE TABLE public.unit_changes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  cidade TEXT NOT NULL,
  campo_alterado TEXT NOT NULL,
  valor_novo TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.unit_changes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read unit changes" ON public.unit_changes FOR SELECT TO public USING (true);
CREATE POLICY "Block inserts" ON public.unit_changes FOR INSERT TO public WITH CHECK (false);
CREATE POLICY "Block updates" ON public.unit_changes FOR UPDATE TO public USING (false);
CREATE POLICY "Block deletes" ON public.unit_changes FOR DELETE TO public USING (false);
