
-- 1) Lock down SELECT on sensitive tables (only service_role can read)
DROP POLICY IF EXISTS "Anyone can read admin emails" ON public.admin_emails;
DROP POLICY IF EXISTS "Anyone can read allowed emails" ON public.allowed_emails;
DROP POLICY IF EXISTS "Anyone can read login attempts" ON public.login_attempts_log;
DROP POLICY IF EXISTS "Anyone can read unit audit log" ON public.unit_audit_log;
DROP POLICY IF EXISTS "Anyone can read unit changes" ON public.unit_changes;
DROP POLICY IF EXISTS "Anyone can read feedbacks" ON public.feedbacks;

CREATE POLICY "Block public select admin_emails" ON public.admin_emails FOR SELECT USING (false);
CREATE POLICY "Block public select allowed_emails" ON public.allowed_emails FOR SELECT USING (false);
CREATE POLICY "Block public select login_attempts_log" ON public.login_attempts_log FOR SELECT USING (false);
CREATE POLICY "Block public select unit_audit_log" ON public.unit_audit_log FOR SELECT USING (false);
CREATE POLICY "Block public select unit_changes" ON public.unit_changes FOR SELECT USING (false);
CREATE POLICY "Block public select feedbacks" ON public.feedbacks FOR SELECT USING (false);

-- 2) Tighten feedback INSERT validation (was WITH CHECK true)
DROP POLICY IF EXISTS "Anyone can submit feedback" ON public.feedbacks;
CREATE POLICY "Anyone can submit feedback"
ON public.feedbacks FOR INSERT
WITH CHECK (
  length(coalesce(email, '')) BETWEEN 3 AND 200
  AND length(coalesce(mensagem, '')) BETWEEN 1 AND 2000
  AND length(coalesce(tipo, '')) BETWEEN 1 AND 50
  AND (nome IS NULL OR length(nome) <= 200)
);

-- 3) Remove unit_changes from realtime publication (sensitive contact data)
ALTER PUBLICATION supabase_realtime DROP TABLE public.unit_changes;

-- 4) Revoke EXECUTE on SECURITY DEFINER function that's not meant to be public
REVOKE EXECUTE ON FUNCTION public.get_distinct_cidades() FROM PUBLIC, anon, authenticated;
