
-- Table for app settings (maintenance mode)
CREATE TABLE public.app_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text UNIQUE NOT NULL,
  value text NOT NULL,
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;

-- Public read access
CREATE POLICY "Anyone can read settings" ON public.app_settings
FOR SELECT USING (true);

-- Block all client writes
CREATE POLICY "Block inserts" ON public.app_settings FOR INSERT WITH CHECK (false);
CREATE POLICY "Block updates" ON public.app_settings FOR UPDATE USING (false);
CREATE POLICY "Block deletes" ON public.app_settings FOR DELETE USING (false);

-- Insert default maintenance mode setting
INSERT INTO public.app_settings (key, value) VALUES ('maintenance_mode', 'false');
INSERT INTO public.app_settings (key, value) VALUES ('maintenance_message', 'Sistema em manutenção. Tente novamente mais tarde.');

-- Table for admin emails
CREATE TABLE public.admin_emails (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_emails ENABLE ROW LEVEL SECURITY;

-- Public read so the app can check admin status
CREATE POLICY "Anyone can read admin emails" ON public.admin_emails
FOR SELECT USING (true);

-- Block all client writes
CREATE POLICY "Block inserts" ON public.admin_emails FOR INSERT WITH CHECK (false);
CREATE POLICY "Block updates" ON public.admin_emails FOR UPDATE USING (false);
CREATE POLICY "Block deletes" ON public.admin_emails FOR DELETE USING (false);
