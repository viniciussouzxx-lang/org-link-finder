
CREATE TABLE public.room_counts (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  cidade text NOT NULL UNIQUE,
  total_salas integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.room_counts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read room_counts" ON public.room_counts FOR SELECT USING (true);
CREATE POLICY "Block insert room_counts" ON public.room_counts FOR INSERT WITH CHECK (false);
CREATE POLICY "Block update room_counts" ON public.room_counts FOR UPDATE USING (false);
CREATE POLICY "Block delete room_counts" ON public.room_counts FOR DELETE USING (false);

CREATE TABLE public.room_usage (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  cidade text NOT NULL,
  turno text NOT NULL,
  salas_usadas integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (cidade, turno)
);
ALTER TABLE public.room_usage ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read room_usage" ON public.room_usage FOR SELECT USING (true);
CREATE POLICY "Block insert room_usage" ON public.room_usage FOR INSERT WITH CHECK (false);
CREATE POLICY "Block update room_usage" ON public.room_usage FOR UPDATE USING (false);
CREATE POLICY "Block delete room_usage" ON public.room_usage FOR DELETE USING (false);
