INDRA PROVISION STORE — BLINKIT-INSPIRED ALL-PLUS WEBSITE

WHAT THIS PACKAGE CONTAINS
- Website storefront, responsive CSS, product catalogue, Supabase configuration and Admin Panel.
- A supplied database import CSV with 644 product records.
- Store policies and existing admin/storage SQL setup files.
- The official website URL remains unchanged:
  https://indraprovisionstores.github.io/stores/

STOREFRONT REVIEW UPDATE
- Category tiles now appear only when at least one loaded product belongs to that category.
- Empty categories are hidden automatically. Grocery & Staples remains visible because product records exist in Grocery Items / Daily Essentials.
- Products display "Price on Request" rather than requiring a pre-entered price.
- Customers can add an active product to the cart even when price or stock has not been entered.
- Customer enters name and mobile number; delivery address is optional.
- The WhatsApp link opens a pre-filled message to 918733042025 (8733042025). The message includes customer details, product names, pack/size and quantities.
- The message asks the store to share current price, availability and alternative brand/company rates. Customer only needs to press Send in WhatsApp.
- This is a price inquiry, not a confirmed order. Confirm the final order only after the customer accepts the quoted price.
- Payment selection and totals are intentionally not collected during the inquiry stage.

IMPORTANT — PRODUCT DATA / JIOMART
- The supplied CSV contains 644 catalog records. All 644 CSV price fields are blank and stock values are 0.
- This is not JioMart's complete live catalogue. The ZIP does not contain an authorised live JioMart feed/API.
- Product names, descriptions, sizes and image URLs in the supplied CSV are the available import data; verify product image rights and product accuracy before publishing.
- Actual storefront products are loaded from Supabase when available, with local product data as fallback.

GITHUB PAGES UPDATE
1. Extract this ZIP.
2. Open `website-files/stores-main/`.
3. Upload/replace the files inside this folder in the ROOT of the existing GitHub Pages repository.
4. Commit the changes in GitHub.
5. After deployment, check the unchanged official URL:
   https://indraprovisionstores.github.io/stores/

SUPABASE SAFETY
- Existing Supabase project URL/key and Admin Panel files are preserved.
- These website-file changes do not delete or modify Supabase database rows.
- The SQL import is separate. Back up current database data before running an import again.

CONTACT / STORE
WhatsApp: 8733042025
Admin email: Indraprovisionstores@gmail.com
Location text: Varsamedi, Anjar
Official website URL: https://indraprovisionstores.github.io/stores/

PWA / MOBILE APP UPDATE
- Added manifest.json, service-worker.js and installable app icons in /icons/.
- PWA install prompt appears when the browser supports beforeinstallprompt.
- Service worker caches the app shell only. Supabase REST/Auth/Storage calls are not cached.
- Offline mode can show the storefront shell and cached files; live inventory, account and data updates still need internet.
- GitHub Pages must be served over HTTPS. Upload ALL files and the icons folder to the repository root.
- After deployment, open the website in Chrome on Android and use the browser menu > Install app / Add to Home screen.
- PWA does not automatically publish the app to Google Play. Android packaging and Play Store release are a later, separate step.
