DROP POLICY "Allow authenticated read access on courses" ON public.courses;

CREATE POLICY "Allow public read access on courses"
  ON public.courses
  FOR SELECT
  TO public
  USING (true);