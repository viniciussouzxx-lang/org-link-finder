CREATE TABLE public.login_attempts_log (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email text NOT NULL,
  reason text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE INDEX idx_login_attempts_log_created_at ON public.login_attempts_log (created_at DESC);

ALTER TABLE public.login_attempts_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read login attempts" ON public.login_attempts_log FOR SELECT USING (true);
CREATE POLICY "Block inserts login_attempts_log" ON public.login_attempts_log FOR INSERT WITH CHECK (false);
CREATE POLICY "Block updates login_attempts_log" ON public.login_attempts_log FOR UPDATE USING (false);
CREATE POLICY "Block deletes login_attempts_log" ON public.login_attempts_log FOR DELETE USING (false);