
CREATE TABLE public.unit_audit_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  unit_id UUID NOT NULL,
  codigo TEXT,
  cidade TEXT,
  campo TEXT NOT NULL,
  valor_antigo TEXT,
  valor_novo TEXT,
  alterado_por TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_unit_audit_log_unit_id ON public.unit_audit_log(unit_id);
CREATE INDEX idx_unit_audit_log_created_at ON public.unit_audit_log(created_at DESC);

ALTER TABLE public.unit_audit_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read unit audit log"
  ON public.unit_audit_log FOR SELECT USING (true);

CREATE POLICY "Block inserts unit_audit_log"
  ON public.unit_audit_log FOR INSERT WITH CHECK (false);

CREATE POLICY "Block updates unit_audit_log"
  ON public.unit_audit_log FOR UPDATE USING (false);

CREATE POLICY "Block deletes unit_audit_log"
  ON public.unit_audit_log FOR DELETE USING (false);
