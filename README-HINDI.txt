INDRA MART — GITHUB UPLOAD PACKAGE

1) ZIP extract karein. `stores-main` folder ke ANDAR ki sabhi files existing GitHub Pages repository ke ROOT mein upload/replace karein.
2) Commit karein. Official URL unchanged: https://indraprovisionstores.github.io/stores/
3) Supabase SQL alag file hai: `INDRA_MART_SUPABASE_IMPORT_209.sql` (ZIP ke root mein bhi). SQL Editor mein run karne se pehle database backup lein.

CATALOGUE KI SACHCHAI (IMPORTANT)
Is SQL mein 209 rows hi hain jo aapke supplied source files se verify hui: 52 vegetables, 24 fruits, aur baaki phone/mobile accessories + electrical items. TVS Spare Parts exclude hain. Vegetables/Fruits 1 KG minimum hain. Mother Dairy ka koi product nahi hai; SQL mein Mother Dairy exclusion validation bhi hai.

Yeh Gandhidham Blinkit ki complete live catalogue nahi hai. Is package mein Blinkit Gandhidham ke sabhi live SKUs, dairy/grocery brands, har pack size aur verified photos/price ka data available nahi tha. Isliye ise complete Blinkit catalogue samajhkar publish na karein. Prices NULL aur stock 0 hain; exact product photos bhi source mein na hon to blank hain.

SQL WARNING
SQL transaction `public.products` ki existing rows DELETE karke 209 source rows insert karta hai. Sirf tab run karein jab aap purane products replace karna chahte hon. Existing orders/history delete nahi karta. Agar FK constraint error aaye to constraints disable na karein; error share karein.
