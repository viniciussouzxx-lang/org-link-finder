
-- Drop existing permissive SELECT policy
DROP POLICY IF EXISTS "Allow read access to units" ON public.units;

-- Recreate SELECT as permissive (public read)
CREATE POLICY "Allow public read access to units"
ON public.units
FOR SELECT
USING (true);

-- Block all writes at RLS level (only service_role can bypass)
CREATE POLICY "Block all inserts"
ON public.units
FOR INSERT
WITH CHECK (false);

CREATE POLICY "Block all updates"
ON public.units
FOR UPDATE
USING (false);

CREATE POLICY "Block all deletes"
ON public.units
FOR DELETE
USING (false);
