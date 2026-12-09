INDRA PROVISION STORE — BLINKIT-INSPIRED ALL-PLUS WEBSITE

WHAT THIS PACKAGE CONTAINS
- Website storefront, responsive CSS, product catalogue, Supabase configuration and Admin Panel.
- Product list intentionally blank; add only products from the new lists supplied by the store owner.
- Store policies and existing admin/storage SQL setup files.
- The official website URL remains unchanged:
  https://indraprovisionstores.github.io/stores/

STOREFRONT REVIEW UPDATE
- Category tiles now appear only when at least one loaded product belongs to that category.
- Empty categories are hidden automatically. Grocery & Staples remains visible because product records exist in Grocery Items / Daily Essentials.
- Products display available MRP values; SKUs without a verified MRP continue to show "Price on Request".
- Customers can add an active product to the cart even when price or stock has not been entered.
- Customer enters name and mobile number; delivery address is optional.
- The WhatsApp link opens a pre-filled message to 918733042025 (8733042025). The message includes customer details, product names, pack/size and quantities.
- The message asks the store to share current price, availability and alternative brand/company rates. Customer only needs to press Send in WhatsApp.
- This is a price inquiry, not a confirmed order. Confirm the final order only after the customer accepts the quoted price.
- Checkout displays the bill and supports UPI / Cash on Delivery. UPI payments are manually verified by the store.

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
- Added manifest.json, service-worker.js and installable app icons at the website root.
- PWA install prompt appears when the browser supports beforeinstallprompt.
- Service worker caches the app shell only. Supabase REST/Auth/Storage calls are not cached.
- Offline mode can show the storefront shell and cached files; live inventory, account and data updates still need internet.
- GitHub Pages must be served over HTTPS. Upload ALL files and the icons folder to the repository root.
- After deployment, open the website in Chrome on Android and use the browser menu > Install app / Add to Home screen.
- PWA does not automatically publish the app to Google Play. Android packaging and Play Store release are a later, separate step.


नया Checkout अपडेट (8 Dec 2026)
- Product price अब उपलब्ध MRP होने पर dark/clear style में दिखेगा।
- Cart में Product Total, Service Charge, Night Charge और Grand Total दिखेंगे।
- ₹400 तक Service Charge 10%; ₹400 से अधिक पर पूरे Product Total का 8%।
- India time के अनुसार रात 9 बजे से सुबह 8 बजे तक ₹30 Night Charge।
- UPI और Cash on Delivery दोनों विकल्प; तीन UPI IDs चयन योग्य हैं। UPI app link चुनी गई ID और ज्ञात कुल रकम के साथ खुलेगा।
- UPI payment दुकान द्वारा manually verify करना होगा।
- उपलब्ध PDF से केवल स्पष्ट रूप से match हुए 30 SKU के MRP जोड़े गए हैं। बाकी products पर MRP match न होने तक Price on Request दिखेगा; कोई अनुमानित कीमत नहीं भरी गई।
- Product descriptions से D Mart / DMart text display के समय हटाया जाता है।

GitHub Pages पर अपडेट के लिए ZIP extract करके stores-main folder की सभी files repository root में replace/upload करें। Supabase database को यह बदलाव सीधे modify नहीं करता।


नया सुधार (8 Dec 2026 — price/name visibility)
- Product card पर उपलब्ध कीमत अब dark card के ऊपर high-contrast हल्के सुनहरे रंग में bold दिखाई देगी।
- DMart / D-Mart शब्द product name, Hindi name और product descriptions से display के समय हटाया जाता है; असली product brands जैसे Aashirvaad, Tata, Fortune आदि सुरक्षित रहते हैं।
- Supabase में price NULL, blank या 0 हो तो केवल उपलब्ध verified local MRP map से fallback होगा। कोई नई/अनुमानित कीमत नहीं बनाई जाती।
- CSS/JS cache versions अपडेट किए गए हैं ताकि पुराने मोबाइल cache से पुरानी styling/load न हो।
- ध्यान दें: इस ZIP के 644-row CSV में सभी price fields blank और stock 0 हैं। इसलिए जिन products की सही MRP Supabase या verified MRP map में नहीं है, वे अब भी “Price on Request” दिखेंगे। यह जानबूझकर है; कीमत का अनुमान नहीं लगाया गया।
- Existing Supabase URL/key, QR image, admin files और database data को नहीं बदला गया।


UPDATE 09 DECEMBER 2026 — SEARCH & FRESH PRODUCE
- Product search now checks product name, Hindi name, brand, pack size, category and descriptions.
- Search is token-based and recognizes common query variants such as litre/liter and Lijjat/Papad spellings.
- A search query searches across all categories instead of remaining trapped in a previously selected category.
- Fruits and vegetables use a minimum 1 KG selection; larger quantities are available in the selector.
- Fruit/vegetable price calculation uses the product base unit, pack size, or 1 KG default.
- Existing Terms, Policies, confirmed charge rules, WhatsApp order workflow, Admin, Supabase config and UPI QR are retained.
- Official URL remains https://indraprovisionstores.github.io/stores/

IMPORTANT CATALOG NOTE
The product catalogue files in this ZIP are blank by design. This update adds search and quantity behaviour, but it does not yet contain the complete Blinkit Gandhidham inventory. Products must be added from the lists/screenshots/catalogues supplied by the owner. Existing Supabase database rows are not deleted by uploading this ZIP.
