-- INDRA MART: hide every legacy product from the customer storefront.
-- Existing order history is preserved. No legacy product, image, description or price
-- is displayed because all old product rows are marked inactive.
-- Run once in Supabase SQL Editor before publishing this fresh catalogue.
BEGIN;
UPDATE public.products SET is_active = false;
COMMIT;
