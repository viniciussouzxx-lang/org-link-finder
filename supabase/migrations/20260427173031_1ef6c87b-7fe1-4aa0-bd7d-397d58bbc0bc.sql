CREATE TABLE public.allowed_domains (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  domain TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.allowed_domains ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read allowed domains"
ON public.allowed_domains FOR SELECT USING (true);

CREATE POLICY "Block inserts allowed_domains"
ON public.allowed_domains FOR INSERT WITH CHECK (false);

CREATE POLICY "Block updates allowed_domains"
ON public.allowed_domains FOR UPDATE USING (false);

CREATE POLICY "Block deletes allowed_domains"
ON public.allowed_domains FOR DELETE USING (false);

INSERT INTO public.allowed_domains (domain) VALUES
  ('grupoavp.com.br'),
  ('grupoavp.com'),
  ('unigrande.com.br');