ALTER TABLE public.user_submitted_quotes
  ADD COLUMN IF NOT EXISTS provenance text NOT NULL DEFAULT 'patient_reference'
  CHECK (provenance IN ('clinic_rate_card','clinic_web','external_reference','patient_reference','forums','estimated'));

ALTER TABLE public.clinics
  ADD COLUMN IF NOT EXISTS provenance text NOT NULL DEFAULT 'external_reference'
  CHECK (provenance IN ('clinic_rate_card','clinic_web','external_reference','patient_reference','forums','estimated'));

ALTER TABLE public.scraped_pricing
  ADD COLUMN IF NOT EXISTS provenance text NOT NULL DEFAULT 'clinic_web'
  CHECK (provenance IN ('clinic_rate_card','clinic_web','external_reference','patient_reference','forums','estimated'));

UPDATE public.user_submitted_quotes SET provenance = 'external_reference', is_verified = false;
UPDATE public.clinics SET provenance = 'external_reference';
UPDATE public.scraped_pricing SET provenance = 'clinic_web';