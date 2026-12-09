INDRA MART — FRESH QUICK-COMMERCE WEBSITE PACKAGE

WEBSITE FILES
- Fresh storefront theme and layout, product search/categories, cart and checkout shell.
- Existing Supabase project config, admin panel, UPI/COD controls and policy page retained.
- Delivery ETA shown as 30–40 minutes (estimate only).
- Official URL unchanged: https://indraprovisionstores.github.io/stores/

PRICE DISPLAY RULE
- Packaged products: customer-facing price is the verified printed MRP only. Do not use Blinkit discounted/sale price.
- Loose fruits/vegetables: use a verified per-kg/per-unit rate (these do not have a printed pack MRP).
- If exact MRP/rate is not verified, leave price blank and let customer request confirmation on WhatsApp.

CATALOGUE STATUS
This ZIP does not contain a complete Adipur/Gandhidham Blinkit live SKU feed. Blinkit does not publicly provide a downloadable complete PIN-specific inventory. No unverified prices or unrelated product photos are invented. Add verified products through Admin or a verified import.

OPTIONAL DATABASE RESET
After confirming a current backup, run SUPABASE_RESET_OLD_PRODUCTS_ONLY.sql in Supabase SQL Editor to delete rows from public.products only. It does not modify orders, profiles, store_controls, fees, payment settings or policies. If a foreign-key error occurs, stop; do not disable constraints.

GITHUB PUBLISH
Extract ZIP and upload the contents of stores-main/ to the ROOT of the existing GitHub Pages repository. Do not upload the ZIP itself. Supabase SQL is a separate step and is not run by GitHub.
