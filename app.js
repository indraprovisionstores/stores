
const $ = s => document.querySelector(s);

let cart = {};
let activeCategory = "All";
let currentLang = localStorage.getItem("indraLang") || "en";
let products = [];

const whatsappNumber = "918733042025";
const upiId = "8733042025@kotakbank";

let supabaseClient = null;

function money(n) {
  return "₹" + Number(n || 0).toLocaleString("en-IN");
}

function tr(hi, en) {
  return currentLang === "hi" ? hi : en;
}

/* SUPABASE CONNECTION */
function connectSupabase() {
  if (
    !window.supabase ||
    !window.INDRA_SUPABASE_URL ||
    !window.INDRA_SUPABASE_ANON_KEY
  ) {
    return false;
  }

  supabaseClient = window.supabase.createClient(
    window.INDRA_SUPABASE_URL,
    window.INDRA_SUPABASE_ANON_KEY
  );

  return true;
}

/* LOAD PRODUCTS: merge Supabase admin data with the 150-item photo catalogue */
async function loadProducts() {
  $("#productGrid").innerHTML = "<p>Loading products...</p>";

  const localProducts = Array.isArray(window.INDRA_PRODUCTS)
    ? window.INDRA_PRODUCTS
    : [];

  const normalize = value => String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

  const localByName = new Map(localProducts.map(p => [normalize(p.name), p]));

  if (!connectSupabase()) {
    products = localProducts.map(p => ({...p, id:String(p.id)}));
    buildCategoryTiles();
    renderProducts();
    renderCart();
    return;
  }

  const { data, error } = await supabaseClient
    .from("products")
    .select("*")
    .eq("is_active", true)
    .order("name_en");

  if (error) {
    console.error("Supabase products error:", error);
    products = localProducts.map(p => ({...p, id:String(p.id)}));
  } else {
    const databaseProducts = (data || []).map(p => {
      const name = p.name_en || p.name_hi || "Product";
      const local = localByName.get(normalize(name)) || {};
      return {
        ...local,
        id: String(p.id),
        name,
        nameHi: p.name_hi || local.nameHi || name,
        category: p.category || local.category || "Other",
        price: p.price === null || p.price === undefined
          ? (local.price ?? null)
          : Number(p.price),
        stock: Number(p.stock ?? local.stock ?? 0),
        image: p.image_url || local.image || "",
        sellingType: p.selling_type || local.sellingType || "piece",
        baseUnitGrams: Number(p.base_unit_grams ?? local.baseUnitGrams ?? 0),
        description: local.description || "",
        descriptionEn: local.descriptionEn || ""
      };
    });

    // Keep the complete 150-product catalogue visible even if a few rows
    // have not yet been inserted into Supabase. Matching rows use admin data.
    const dbNames = new Set(databaseProducts.map(p => normalize(p.name)));
    const missingLocal = localProducts
      .filter(p => !dbNames.has(normalize(p.name)))
      .map(p => ({...p, id:String(p.id)}));

    products = [...databaseProducts, ...missingLocal];
  }

  buildCategoryTiles();
  renderProducts();
  renderCart();
  console.log("Store products ready:", products.length);
}

/* LANGUAGE */
function applyLanguage() {
  document.documentElement.lang = currentLang;

  document.querySelectorAll("[data-hi][data-en]").forEach(el => {
    el.innerHTML = el.dataset[currentLang];
  });

  document.querySelectorAll(
    "[data-placeholder-hi][data-placeholder-en]"
  ).forEach(el => {
    el.placeholder =
      el.dataset[
        "placeholder" + (currentLang === "hi" ? "Hi" : "En")
      ];
  });

  $("#langToggle").textContent =
    currentLang === "hi" ? "English" : "हिंदी";

  buildCategoryTiles();
  renderProducts();
  renderCart();
}

const categoryHindi = {
  "All": "सभी सामान",
  "Vegetables": "सब्ज़ियाँ",
  "Flower Vegetables & Beans": "फूल वाली सब्ज़ियाँ, बीन्स और अन्य",
  "Fruits": "फल",
  "Tropical & Regional Fruits": "ट्रॉपिकल और क्षेत्रीय फल",
  "Berries & Dry Fruits": "बेरीज़ और ड्राई फ्रूट्स",
  "Grocery Items": "किराना सामान",
  "Daily Essentials & Grocery": "रोज़मर्रा का किराना",
  "Snacks & Beverages": "स्नैक्स और पेय पदार्थ",
  "Personal Care": "पर्सनल केयर",
  "Basic OTC & First Aid": "फर्स्ट एड और बेसिक OTC",
  "Home Care & Cleaning": "घर की सफाई",
  "Puja & Stationery": "पूजा और स्टेशनरी",
  "Small Electronics": "छोटे इलेक्ट्रॉनिक सामान",
  "Dairy & Bakery": "डेयरी और बेकरी",
  "Mobile Accessories – Charging & Power": "मोबाइल एक्सेसरीज़ – चार्जिंग और पावर",
  "Mobile Accessories – Protection & Grip": "मोबाइल एक्सेसरीज़ – सुरक्षा और ग्रिप",
  "Mobile Accessories – Audio": "मोबाइल एक्सेसरीज़ – ऑडियो",
  "Mobile Accessories – Camera, Stand & Storage": "मोबाइल एक्सेसरीज़ – कैमरा, स्टैंड और स्टोरेज",
  "Electrical – Switches, Sockets & Holders": "इलेक्ट्रिकल – स्विच, सॉकेट और होल्डर",
  "Electrical – Wiring, Conduit & Boxes": "इलेक्ट्रिकल – वायरिंग, कंड्यूट और बॉक्स",
  "Electrical – Protection & Connection Parts": "इलेक्ट्रिकल – सुरक्षा और कनेक्शन पार्ट्स",
  "Electrical – Basic Testing & Fitting Tools": "इलेक्ट्रिकल – टेस्टिंग और फिटिंग टूल्स",
  "Electrical": "इलेक्ट्रिकल सामान"
};

const browseSections = [
  {title:"Grocery & Kitchen", hi:"किराना और किचन", cards:[
    ["vegfruit","Vegetables & Fruits","सब्ज़ियाँ और फल",["Vegetables","Flower Vegetables & Beans","Fruits","Tropical & Regional Fruits","Berries & Dry Fruits"],["apple","tomato","banana"]],
    ["atta","Atta, Rice & Dal","आटा, चावल और दाल",["Grocery Items"],["rice","atta","toor dal"]],
    ["oil","Oil, Ghee & Masala","तेल, घी और मसाले",["Daily Essentials & Grocery","Grocery Items"],["oil","ghee","masala"]],
    ["dairy","Dairy & Bread","डेयरी और ब्रेड",["Dairy & Bakery"],["milk","bread","butter"]],
    ["bakery","Bakery & Biscuits","बेकरी और बिस्किट",["Dairy & Bakery","Grocery Items","Snacks & Beverages"],["biscuits","bread"]],
    ["dryfruit","Dry Fruits & Cereals","ड्राई फ्रूट्स और सीरियल",["Berries & Dry Fruits"],["almond","cashew","raisins"]],
    ["plant","Plant Based Meat","प्लांट बेस्ड फूड",[],["mushroom","beans"]],
    ["kitchen","Kitchenware & Appliances","किचनवेयर और उपकरण",[],["kitchen","appliance"]]
  ]},
  {title:"Snacks & Drinks",hi:"स्नैक्स और ड्रिंक्स",cards:[
    ["chips","Chips & Namkeen","चिप्स और नमकीन",["Snacks & Beverages"],["chips","namkeen"]],
    ["sweets","Sweets & Chocolates","मिठाई और चॉकलेट",["Snacks & Beverages"],["chocolate"]],
    ["drinks","Drinks & Juices","ड्रिंक्स और जूस",["Snacks & Beverages"],["cold drink","juice"]],
    ["tea","Tea, Coffee & More","चाय, कॉफी और अन्य",["Grocery Items","Snacks & Beverages"],["tea","coffee"]],
    ["instant","Instant Food","इंस्टेंट फूड",["Snacks & Beverages"],["noodles"]],
    ["sauce","Sauces & Spreads","सॉस और स्प्रेड",[],["sauce","spread"]],
    ["paan","Paan Corner","पान कॉर्नर",[],["paan"]],
    ["icecream","Ice Creams","आइसक्रीम",["Snacks & Beverages"],["ice cream"]]
  ]},
  {title:"Beauty & Personal Care",hi:"ब्यूटी और पर्सनल केयर",cards:[
    ["bath","Bath & Body","नहाना और बॉडी",["Personal Care"],["soap"]],
    ["hair","Hair","बालों की देखभाल",["Personal Care"],["shampoo"]],
    ["skin","Skin & Face","स्किन और फेस",["Personal Care"],["skin care"]],
    ["cosmetics","Beauty & Cosmetics","ब्यूटी और कॉस्मेटिक्स",["Personal Care"],["makeup"]],
    ["feminine","Feminine Hygiene","महिला स्वच्छता",["Personal Care"],["sanitary"]],
    ["baby","Baby Care","बेबी केयर",["Personal Care"],["diaper","baby"]],
    ["health","Health & Pharma","हेल्थ और फार्मा",["Basic OTC & First Aid"],["bandage","thermometer","pain relief","cough"]],
    ["wellness","Sexual Wellness","सेक्सुअल वेलनेस",[],["wellness"]]
  ]},
  {title:"Household Essentials",hi:"घर की ज़रूरतें",cards:[
    ["home","Home & Lifestyle","होम और लाइफस्टाइल",["Home Care & Cleaning"],["floor cleaner"]],
    ["clean","Cleaners & Repellents","क्लीनर और रिपेलेंट",["Home Care & Cleaning"],["detergent","dishwash","cleaner"]],
    ["electronics","Electronics","इलेक्ट्रॉनिक्स",["Small Electronics"],["battery","earphones","usb"]],
    ["stationery","Stationery & Games","स्टेशनरी और गेम्स",["Puja & Stationery"],["notebook","pen","puja"]]
  ]},
  {title:"Stores in Spotlight",hi:"खास स्टोर",cards:[
    ["spotice","Ice Cream Store","आइसक्रीम स्टोर",["Snacks & Beverages"],["ice cream"]],
    ["travel","Travel Store","ट्रैवल स्टोर",[],["travel"]],
    ["hobby","Hobby Store","हॉबी स्टोर",[],["hobby"]],
    ["sports","Sports Store","स्पोर्ट्स स्टोर",[],["sports"]]
  ]},
  {title:"Picks for Your Lifestyle",hi:"आपकी लाइफस्टाइल के लिए",cards:[
    ["spiritual","Spiritual Needs","पूजा सामग्री",["Puja & Stationery"],["puja"]],
    ["pet","Pet Store","पेट स्टोर",[],["pet"]],
    ["fashion","Fashion Basics","फैशन",[],["fashion"]],
    ["toy","Toy Store","टॉय स्टोर",["Puja & Stationery"],["game"]],
    ["books","Book Store","बुक स्टोर",["Puja & Stationery"],["notebook"]],
    ["pharma","Pharma Store","फार्मा स्टोर",["Basic OTC & First Aid"],["bandage","thermometer"]],
    ["gifts","E-Gifts Store","ई-गिफ्ट स्टोर",[],["gift"]],
    ["jewellery","Jewellery Store","ज्वेलरी स्टोर",[],["jewellery"]]
  ]}
];

function cardProducts(card) {
  return products.filter(p => {
    const catMatch = card[3].includes(p.category);
    const hay = (p.name + " " + p.nameHi + " " + p.category).toLowerCase();
    const wordMatch = card[4].some(word => hay.includes(word));
    return catMatch || wordMatch;
  });
}

function categoryCardImage(card) {
  const found = cardProducts(card).find(p => p.image);
  return found ? found.image : "https://placehold.co/500x400/25252d/ffffff?text=Coming+Soon";
}

function categoryLabel(cat) {
  return currentLang === "hi" ? (categoryHindi[cat] || cat) : cat;
}

function buildCategoryTiles() {
  const host = $("#categoryGrid");
  host.classList.add("visual-category-sections");
  host.innerHTML = `
    <button class="browse-all-btn" id="browseAllProducts">
      🛍️ ${tr("सभी 150 सामान देखें","View all products")}
    </button>
  ` + browseSections.map(section => `
    <section class="browse-section">
      <h3>${currentLang === "hi" ? section.hi : section.title}</h3>
      <div class="browse-grid">
        ${section.cards.map(card => {
          const count = cardProducts(card).length;
          return `
            <button class="browse-card ${activeCategory === card[0] ? "active" : ""}"
              data-browse="${card[0]}">
              <img loading="lazy" src="${categoryCardImage(card)}"
                alt="${currentLang === "hi" ? card[2] : card[1]}"
                onerror="this.onerror=null;this.src='https://placehold.co/500x400/25252d/ffffff?text=Indra+Store'">
              <b>${currentLang === "hi" ? card[2] : card[1]}</b>
              <small>${count ? count + " " + tr("सामान","items") : tr("जल्द आ रहा है","Coming soon")}</small>
            </button>
          `;
        }).join("")}
      </div>
    </section>
  `).join("");

  const allButton = $("#browseAllProducts");
  if (allButton) allButton.addEventListener("click", () => {
    activeCategory = "All";
    renderProducts();
    host.querySelectorAll(".browse-card").forEach(card => card.classList.remove("active"));
    document.querySelector(".products-section").scrollIntoView({behavior:"smooth"});
  });

  host.querySelectorAll(".browse-card").forEach(button => {
    button.addEventListener("click", () => {
      activeCategory = button.dataset.browse;
      renderProducts();
      host.querySelectorAll(".browse-card").forEach(card =>
        card.classList.toggle("active", card.dataset.browse === activeCategory)
      );
      document.querySelector(".products-section").scrollIntoView({behavior:"smooth"});
    });
  });
}

/* WEIGHT AND PRICE */
function isWeightProduct(p) {
  return p.sellingType === "weight";
}

function packOptions(p) {
  return (
    p.category === "Vegetables" ||
    p.category === "Flower Vegetables & Beans"
  )
    ? [250, 500, 1000, 2000, 5000, 10000]
    : [500, 1000, 2000, 5000];
}

function packLabel(g) {
  return g >= 1000 ? (g / 1000) + " kg" : g + " gm";
}

function getPackPrice(p, grams) {
  const base = Number(p.price);

  if (!Number.isFinite(base) || base <= 0) return null;

  const baseGrams = Number(p.baseUnitGrams) || 250;

  let value = base * grams / baseGrams;

  if (
    (p.category === "Vegetables" ||
     p.category === "Flower Vegetables & Beans") &&
    grams === 10000
  ) {
    value *= 0.90;
  }

  if (
    ["Fruits", "Tropical & Regional Fruits", "Berries & Dry Fruits"].includes(p.category) &&
    grams === 5000
  ) {
    value *= 0.95;
  }

  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/* SHOW PRODUCTS */
function renderProducts() {
  if (!products.length) {
    $("#productHeading").textContent = tr("Popular Items", "Popular Items");
    $("#resultCount").textContent = "0 " + tr("सामान", "items");
    $("#productGrid").innerHTML =
      "<p>अभी कोई सामान उपलब्ध नहीं है।</p>";
    return;
  }

  const q = $("#searchInput").value.trim().toLowerCase();

  const selectedCard = browseSections.flatMap(section => section.cards)
    .find(card => card[0] === activeCategory);

  const list = products.filter(p => {
    const selectedMatch = !selectedCard || cardProducts(selectedCard).some(item => item.id === p.id);
    const searchMatch = !q || (
      p.name + " " + p.nameHi + " " + p.category + " " +
      p.description + " " + p.descriptionEn
    ).toLowerCase().includes(q);
    return (activeCategory === "All" || selectedMatch) && searchMatch;
  });

  const activeCard = browseSections.flatMap(section => section.cards)
    .find(card => card[0] === activeCategory);
  $("#productHeading").textContent = activeCard
    ? (currentLang === "hi" ? activeCard[2] : activeCard[1])
    : tr("All Products", "All Products");

  $("#resultCount").textContent =
    list.length + " " + tr("सामान", "items");

  $("#productGrid").innerHTML = list.map(p => {
    const weight = isWeightProduct(p);
    const defaultPack = weight ? Number(p.baseUnitGrams) : 0;

    const price = weight
      ? getPackPrice(p, defaultPack)
      : Number(p.price) > 0 ? Number(p.price) : null;

    const image = p.image || "https://placehold.co/600x400/fff2e7/f06a0b?text=Indra+Store";

    return `
      <article class="product-card">
        <div class="product-image">
          <img loading="lazy"
            src="${image}"
            alt="${p.name}"
            onerror="this.onerror=null;this.src='https://placehold.co/600x400/fff2e7/f06a0b?text=Indra+Store'">
          <span class="stock-tag">
            ${tr("स्टॉक", "In Stock")}: ${p.stock}
          </span>
        </div>

        <div class="product-info">
          <div class="product-category">${categoryLabel(p.category)}</div>

          <h3>${currentLang === "hi" ? p.nameHi : p.name}</h3>

          <p>${currentLang === "hi" ? p.description : p.descriptionEn}</p>

          ${
            weight
              ? `<label class="pack-label">
                  ${tr("वजन चुनें", "Choose weight")}
                  <select class="pack-select" id="pack-${p.id}">
                    ${packOptions(p).map(g => `
                      <option value="${g}" ${g === defaultPack ? "selected" : ""}>
                        ${packLabel(g)}
                      </option>
                    `).join("")}
                  </select>
                </label>`
              : `<small class="unit-note">${tr("प्रति नग (PC)", "Per piece (PC)")}</small>`
          }

          <div class="product-bottom">
            <span class="${price ? "price-tag" : "price-pending"}" id="price-${p.id}">
              ${price ? money(price) : tr("कीमत जल्द जोड़ी जाएगी", "Price coming soon")}
            </span>
            <button class="add-btn" onclick="addToCart('${p.id}')">
              ${tr("＋ जोड़ें", "＋ Add")}
            </button>
          </div>
        </div>
      </article>
    `;
  }).join("") || "<p>इस खोज में कोई सामान नहीं मिला।</p>";

  list.filter(isWeightProduct).forEach(p => {
    const el = $("#pack-" + p.id);

    if (el) {
      el.addEventListener("change", () => {
        const price = getPackPrice(p, Number(el.value));

        $("#price-" + p.id).textContent =
          price ? money(price) : tr("कीमत जल्द जोड़ी जाएगी", "Price coming soon");
      });
    }
  });
}

/* CART */
function addToCart(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;

  const grams = isWeightProduct(p)
    ? Number($("#pack-" + id)?.value || p.baseUnitGrams)
    : 0;

  const key = id + (grams ? "|" + grams : "");
  const current = cart[key] || 0;

  const stockLimit = isWeightProduct(p)
    ? Math.floor((p.stock * 1000) / grams)
    : p.stock;

  if (current >= stockLimit) {
    alert(tr(
      "इस सामान का उपलब्ध स्टॉक पूरा हो गया है।",
      "Available stock limit reached for this item."
    ));
    return;
  }

  cart[key] = current + 1;
  renderCart();

  $("#cartDrawer").classList.add("open");
  $("#drawerBackdrop").classList.add("open");
}

function changeQty(key, d) {
  cart[key] = (cart[key] || 0) + d;
  if (cart[key] <= 0) delete cart[key];
  renderCart();
}

function cartEntries() {
  return Object.entries(cart).map(([key, qty]) => {
    const [id, g] = key.split("|");

    return {
      p: products.find(x => x.id === id),
      qty,
      grams: Number(g) || 0,
      key
    };
  }).filter(x => x.p);
}

function calc() {
  const rows = cartEntries();

  const known = rows.every(x =>
    isWeightProduct(x.p)
      ? getPackPrice(x.p, x.grams) > 0
      : Number(x.p.price) > 0
  );

  const subtotal = rows.reduce((s, x) =>
    s + (
      isWeightProduct(x.p)
        ? (getPackPrice(x.p, x.grams) || 0)
        : (Number(x.p.price) || 0)
    ) * x.qty, 0
  );

  const service = known
    ? (subtotal <= 250 ? 30 : subtotal <= 499 ? 15 : 0)
    : null;

  const now = new Date();
  const minutes = now.getHours() * 60 + now.getMinutes();
  const night = (minutes >= 1380 || minutes < 360) ? 30 : 0;

  return {
    rows,
    known,
    subtotal,
    service,
    night,
    total: known ? subtotal + service + night : null
  };
}

function renderCart() {
  const c = calc();
  const count = c.rows.reduce((s, x) => s + x.qty, 0);

  $("#cartCount").textContent = count;
  $("#cartSubtitle").textContent = count + " " + tr("सामान", "items");

  $("#cartItems").innerHTML = c.rows.length
    ? c.rows.map(({p, qty, grams, key}) => {
        const unitPrice = isWeightProduct(p)
          ? getPackPrice(p, grams)
          : Number(p.price);

        return `
          <div class="cart-row">
            <img src="${p.image || ""}" alt="">
            <div class="item-name">
              ${currentLang === "hi" ? p.nameHi : p.name}
              <small>
                ${grams ? packLabel(grams) : "1 PC"} ·
                ${unitPrice ? money(unitPrice) : "Price to be confirmed"}
              </small>
            </div>
            <div class="qty">
              <button onclick="changeQty('${key}',-1)">−</button>
              <b>${qty}</b>
              <button onclick="changeQty('${key}',1)">+</button>
            </div>
          </div>
        `;
      }).join("")
    : `
      <div class="empty-cart">
        🛒
        <h3>${tr("आपका Cart खाली है", "Your cart is empty")}</h3>
        <p>${tr("अपनी पसंद का सामान जोड़ें।", "Add items you like to your cart.")}</p>
      </div>
    `;

  $("#subtotal").textContent =
    c.known ? money(c.subtotal) : tr("बाद में तय होगा", "To be confirmed");

  $("#serviceFee").textContent =
    c.known ? money(c.service) : tr("कीमत के बाद", "After prices are added");

  $("#nightFee").textContent = money(c.night);

  $("#grandTotal").textContent =
    c.known ? money(c.total) : tr("कीमत की पुष्टि बाकी", "Price confirmation pending");
}

function closeCart() {
  $("#cartDrawer").classList.remove("open");
  $("#drawerBackdrop").classList.remove("open");
}

/* WHATSAPP ORDER */
function placeOrder() {
  const c = calc();

  if (!c.rows.length) {
    alert(tr("पहले Cart में सामान जोड़ें।", "Please add items to your cart first."));
    return;
  }

  const name = $("#customerName").value.trim();
  const phone = $("#customerPhone").value.trim();
  const address = $("#customerAddress").value.trim();

  if (!name || !phone || !address) {
    alert(tr(
      "कृपया नाम, मोबाइल नंबर और डिलीवरी पता भरें।",
      "Please enter your name, mobile number and delivery address."
    ));
    return;
  }

  if (!/^[6-9]\d{9}$/.test(phone)) {
    alert(tr("सही 10 अंकों का मोबाइल नंबर लिखें।", "Please enter a valid 10-digit mobile number."));
    return;
  }

  const pay = document.querySelector('input[name="payment"]:checked').value;

  const lines = c.rows.map(x => {
    const unitPrice = isWeightProduct(x.p)
      ? getPackPrice(x.p, x.grams)
      : Number(x.p.price);

    const unit = x.grams ? packLabel(x.grams) : "1 PC";

    return `• ${currentLang === "hi" ? x.p.nameHi : x.p.name} (${unit}) × ${x.qty} — ${unitPrice ? money(unitPrice * x.qty) : "Price pending"}`;
  }).join("\n");

  const msg =
`*NEW ORDER - INDRA PROVISION STORE*

Customer: ${name}
Mobile: ${phone}
Address: ${address}

*Items:*
${lines}

Items Subtotal: ${c.known ? money(c.subtotal) : "Price confirmation pending"}
Service Charge: ${c.known ? money(c.service) : "To be calculated after prices are confirmed"}
Late Night Fee: ${money(c.night)}
*Total: ${c.known ? money(c.total) : "Shop to confirm"}*
Payment: ${pay}${pay === "UPI" ? " (Payment verification pending)" : ""}

Please confirm item availability and final bill.
— Website order`;

  window.open(
    `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(msg)}`,
    "_blank"
  );
}

/* EVENT LISTENERS */
$("#searchInput").addEventListener("input", renderProducts);

$("#cartOpen").onclick = () => {
  $("#cartDrawer").classList.add("open");
  $("#drawerBackdrop").classList.add("open");
};

$("#cartClose").onclick = closeCart;
$("#drawerBackdrop").onclick = closeCart;
$("#placeOrder").onclick = placeOrder;

document.querySelectorAll('input[name="payment"]').forEach(r => {
  r.addEventListener("change", () => {
    $("#upiBox").hidden = r.value !== "UPI" || !r.checked;
  });
});

$("#copyUpi").onclick = () => {
  navigator.clipboard?.writeText(upiId)
    .then(() => alert("UPI ID copied"))
    .catch(() => alert(upiId));
};

$("#welcomeClose").onclick =
$("#welcomeContinue").onclick = () => {
  $("#welcomeOverlay").classList.add("hidden");
};

$("#langToggle").onclick = () => {
  currentLang = currentLang === "hi" ? "en" : "hi";
  localStorage.setItem("indraLang", currentLang);
  applyLanguage();
};

$("#year").textContent = new Date().getFullYear();

/* START STORE */
applyLanguage();
loadProducts();
 
