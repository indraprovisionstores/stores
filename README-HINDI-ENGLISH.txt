INDRA PROVISION STORE — GANDHIDHAM (PIN 370205) CATALOG IMPORT

WHAT IS INCLUDED
- Current website source files copied from the latest complete-refresh package.
- Additive Supabase SQL import for the expanded grocery catalogue.
- CSV preview of every row in the SQL import.

CATALOG SCOPE
The import contains 644 product/pack-size rows (644 unique English product names) across 5 categories.
- Dairy & Bakery: 18
- Dry Fruits: 112
- Grocery Items: 439
- Home Care & Cleaning: 30
- Snacks & Beverages: 45

IMPORTANT LOCAL AVAILABILITY NOTE
PIN 370205 is associated with Blinkit dark-store listings in Adipur, Gandhidham. Public sources confirm local service presence, but Blinkit does not publish its live, PIN-specific full SKU inventory as a downloadable public list. Therefore this is a broad Blinkit-style local grocery catalogue, not a verified copy of every live Blinkit SKU at PIN 370205. Confirm exact brands, pack sizes, current local availability, selling price, and product images before making products orderable.

SAFE IMPORT BEHAVIOUR
- Existing Supabase project configuration is retained in website-files/stores-main/config.js.
- SQL adds optional catalogue columns if missing and inserts only products not already present by name_en.
- No existing products are deleted or deactivated.
- Imported prices are NULL and stock is 0, so products should not be treated as available until you enter real prices and stock in Admin Panel.
- Product images are representative reference images, not guaranteed exact branded pack shots. Replace them with photos of the actual stock.

HOW TO IMPORT
1. Open Supabase Dashboard for the project already configured in config.js.
2. Open SQL Editor and create a new query.
3. Copy/paste database-import/INDRA_BLINKIT_STYLE_CATALOG_IMPORT.sql and run it.
4. Open Indra Provision Store Admin Panel and set the actual selling price, stock, and exact images for products you sell.
5. Check the public storefront and test one cart/order before announcing the catalogue.

WEBSITE FILES
- Upload the CONTENTS of website-files/stores-main/ to the root of the existing GitHub Pages repository (replace matching files).
- Keep the current official URL unchanged: https://indraprovisionstores.github.io/stores/
- Do not upload the ZIP itself to the GitHub repository.
- The website files preserve the existing Supabase connection, login, orders, and store controls.

PRODUCT COUNTS BY CATEGORY
- Dairy & Bakery: 18
- Dry Fruits: 112
- Grocery Items: 439
- Home Care & Cleaning: 30
- Snacks & Beverages: 45
