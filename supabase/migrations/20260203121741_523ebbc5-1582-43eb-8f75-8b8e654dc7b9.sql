-- Update RLS policy for units table to allow public read access
-- Authentication is handled by the edge function, not Supabase Auth
DROP POLICY IF EXISTS "Authenticated users can view units" ON public.units;

CREATE POLICY "Allow read access to units" 
ON public.units 
FOR SELECT 
USING (true);