
CREATE TABLE public.allowed_emails (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.allowed_emails ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read allowed emails"
  ON public.allowed_emails FOR SELECT USING (true);

CREATE POLICY "Block inserts allowed_emails"
  ON public.allowed_emails FOR INSERT WITH CHECK (false);

CREATE POLICY "Block updates allowed_emails"
  ON public.allowed_emails FOR UPDATE USING (false);

CREATE POLICY "Block deletes allowed_emails"
  ON public.allowed_emails FOR DELETE USING (false);
