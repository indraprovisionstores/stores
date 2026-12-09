-- Indra Provision Store: Blinkit-style grocery SKU catalogue
-- Each pack size is a separate product row/card. Prices are NULL for owner to enter.
-- Photos are representative category/product photos; replace with exact branded pack photos in Admin Panel where needed.
BEGIN;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS brand text;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS pack_size text;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS description text;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS description_en text;

-- Additive import only: existing product rows are never deactivated or deleted.
-- Old product catalogue removed. Add only products from the user's new lists.
COMMIT;
