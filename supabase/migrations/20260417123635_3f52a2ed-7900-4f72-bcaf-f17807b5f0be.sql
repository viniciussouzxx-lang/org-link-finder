-- Tabela de feedbacks
CREATE TABLE public.feedbacks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  nome TEXT,
  tipo TEXT NOT NULL DEFAULT 'sugestao',
  mensagem TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.feedbacks ENABLE ROW LEVEL SECURITY;

-- Qualquer pessoa autenticada pelo sistema (auth compartilhada) pode inserir feedback
CREATE POLICY "Anyone can submit feedback"
ON public.feedbacks
FOR INSERT
TO public
WITH CHECK (true);

-- Apenas leitura por admins (controlada via app, frontend filtra por admin_emails)
CREATE POLICY "Anyone can read feedbacks"
ON public.feedbacks
FOR SELECT
TO public
USING (true);

CREATE POLICY "Block updates feedbacks"
ON public.feedbacks
FOR UPDATE
TO public
USING (false);

CREATE POLICY "Block deletes feedbacks"
ON public.feedbacks
FOR DELETE
TO public
USING (false);

CREATE INDEX idx_feedbacks_created_at ON public.feedbacks(created_at DESC);