INDRA PROVISION STORE — BLINKIT-INSPIRED ALL-PLUS WEBSITE

WHAT CHANGED
- Website ka storefront Blinkit-style quick-commerce layout mein refresh kiya gaya hai.
- Grocery, fruits/vegetables, dairy, snacks, dry fruits, personal care/beauty, baby care, home/kitchen, cleaning, pooja, electronics/appliances, mobile accessories, fashion/footwear, bags, books/stationery, furniture/decor, health/wellness, pet supplies aur electrical ke category sections add kiye gaye hain.
- Mobile aur desktop dono ke liye responsive layout hai.
- Existing Supabase connection, Admin Panel, store controls, cart, UPI/COD selection aur WhatsApp order workflow preserve kiye gaye hain.

IMPORTANT — PRODUCT DATA / JIOMART
- Yeh website design aur category navigation update hai; JioMart ka complete live catalogue automatically copy/import nahi hua hai.
- JioMart ke saare live SKU, exact branded photos, descriptions, sizes, price aur stock ko import karne ke liye authorised catalogue feed/API ya permission aur data source chahiye.
- Database mein jo products pehle se hain wahi product cards mein dikhte hain. Nayi category tiles department navigation placeholders hain; unmein products tab dikhenge jab Admin Panel/database mein us category ke actual product records add honge.
- Product photo, name, brand, description aur pack/model size database fields se display hote hain. Exact branded photos ko authorised image URLs se update karein.

DIRECT ORDER SAFETY
- Product par Add button tabhi active hoga jab uski price > 0 aur stock > 0 ho.
- Price ya stock confirm na hone par product Coming soon dikhega aur confirmed order submit nahi hoga.
- Is package mein imported catalog ke products ki price NULL aur stock 0 reh sakti hai. Direct orders chalu karne se pehle Admin Panel mein real selling price aur actual stock set karein.
- Checkout existing WhatsApp order workflow use karta hai; WhatsApp mein message review karke Send karna hota hai.

GITHUB PAGES UPDATE
1. ZIP extract karein.
2. `website-files/stores-main/` folder open karein.
3. Is folder ke andar ki files ko existing GitHub Pages repository ke ROOT mein upload/replace karein.
4. GitHub par commit changes karein.
5. Deploy complete hone ke baad existing official URL par check karein:
   https://indraprovisionstores.github.io/stores/

SUPABASE SAFETY
- Supabase project URL/key aur existing Admin Panel files preserve hain.
- Website files upload karne se Supabase database rows delete nahi hoti.
- SQL import alag se Supabase SQL Editor mein run hota hai; ise dobara run karne se pehle current data ka backup rakhein.

CONTACT / STORE
WhatsApp: 8733042025
Admin email: Indraprovisionstores@gmail.com
Location text: Varsamedi, Anjar
Official website URL: https://indraprovisionstores.github.io/stores/
