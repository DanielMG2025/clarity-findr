-- clinics
DROP POLICY IF EXISTS "Anyone can view clinics" ON public.clinics;
CREATE POLICY "Admins view clinics" ON public.clinics
  FOR SELECT TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

-- aggregated_pricing
DROP POLICY IF EXISTS "Anyone can view aggregated pricing" ON public.aggregated_pricing;
CREATE POLICY "Admins view aggregated pricing" ON public.aggregated_pricing
  FOR SELECT TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

-- scraped_pricing
DROP POLICY IF EXISTS "Anyone can view scraped pricing" ON public.scraped_pricing;
CREATE POLICY "Admins view scraped pricing" ON public.scraped_pricing
  FOR SELECT TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

-- user_submitted_quotes: lock READS to admins; keep the public INSERT policy untouched
DROP POLICY IF EXISTS "Anyone can view quotes" ON public.user_submitted_quotes;
CREATE POLICY "Admins view quotes" ON public.user_submitted_quotes
  FOR SELECT TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));