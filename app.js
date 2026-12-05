
const $ = s => document.querySelector(s);

let cart = {};
let activeCategory = "All";
let currentLang = localStorage.getItem("indraLang") || "en";
let products = [];
let acceptingOrders = true;
let acceptingCOD = true;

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


/* STORE ORDER STATUS */
async function loadStoreStatus() {
  if (!connectSupabase()) return;
  const { data, error } = await supabaseClient
    .from("store_controls")
    .select("accepting_orders, accepting_cod")
    .eq("id", 1)
    .maybeSingle();
  if (error) { console.warn("Store status unavailable:", error.message); return; }
  applyStoreStatus(data?.accepting_orders !== false, data?.accepting_cod !== false);
  supabaseClient
    .channel("store-order-status")
    .on("postgres_changes", { event: "UPDATE", schema: "public", table: "store_controls", filter: "id=eq.1" }, payload => {
      applyStoreStatus(payload.new?.accepting_orders !== false, payload.new?.accepting_cod !== false);
    })
    .subscribe();
}

function applyStoreStatus(isOpen, codEnabled = true) {
  acceptingOrders = isOpen;
  acceptingCOD = codEnabled;
  const notice = $("#storeNotice");
  if (notice) notice.hidden = acceptingOrders;
  const orderButton = $("#placeOrder");
  if (orderButton) {
    orderButton.disabled = !acceptingOrders;
    orderButton.textContent = acceptingOrders
      ? tr("WhatsApp पर Order भेजें ↗", "Send Order on WhatsApp ↗")
      : tr("अभी Orders बंद हैं", "Orders Temporarily Closed");
  }

  const codOption = $("#codPaymentOption");
  const codRadio = document.querySelector('input[name="payment"][value="Cash on Delivery"]');
  const upiRadio = document.querySelector('input[name="payment"][value="UPI"]');
  if (codOption) codOption.hidden = !acceptingCOD;
  if (codRadio) {
    codRadio.disabled = !acceptingCOD;
    if (!acceptingCOD && codRadio.checked && upiRadio) {
      upiRadio.checked = true;
      $("#upiBox").hidden = false;
    }
  }
  if (acceptingCOD && codRadio && !upiRadio?.checked) codRadio.checked = true;
}

/* LOAD PRODUCTS FROM SUPABASE */
async function loadProducts() {
  $("#productGrid").innerHTML = "<p>Loading products... सामान लोड हो रहा है...</p>";

  const localProducts = Array.isArray(window.INDRA_PRODUCTS) ? window.INDRA_PRODUCTS : [];
  const norm = value => String(value || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const localMap = new Map(localProducts.map(p => [norm(p.name), p]));

  if (!connectSupabase()) {
    products = localProducts.filter(p => !String(p.category || "").startsWith("Electrical") && !String(p.category || "").startsWith("Mobile Accessories") && !["Small Electronics", "Basic OTC & First Aid"].includes(p.category)).map(p => ({
      ...p,
      id: String(p.id),
      originalCategory: p.category || "Other",
      category: canonicalCategory(p.category || "Other")
    }));
  } else {
    const { data, error } = await supabaseClient
      .from("products")
      .select("*")
      .eq("is_active", true)
      .order("name_en");

    if (error) {
      console.error("Supabase products error:", error);
      products = localProducts.map(p => ({
        ...p,
        id: String(p.id),
        originalCategory: p.category || "Other",
        category: canonicalCategory(p.category || "Other")
      }));
    } else {
      const hiddenCategories = new Set(["Electrical", "Small Electronics", "Basic OTC & First Aid"]);
      const dbProducts = (data || []).filter(p => !String(p.category || "").startsWith("Electrical") && !hiddenCategories.has(p.category) && !String(p.category || "").startsWith("Mobile Accessories")).map(p => {
        const name = p.name_en || p.name_hi || "Product";
        const local = localMap.get(norm(name)) || {};
        const originalCategory = p.category || local.category || "Other";
        return {
          ...local,
          id: String(p.id),
          name,
          nameHi: p.name_hi || local.nameHi || name,
          originalCategory,
          category: canonicalCategory(originalCategory),
          price: p.price === null || p.price === undefined ? (local.price ?? null) : Number(p.price),
          stock: Number(p.stock ?? local.stock ?? 0),
          image: p.image_url || local.image || "",
          sellingType: p.selling_type || local.sellingType || "piece",
          baseUnitGrams: Number(p.base_unit_grams ?? local.baseUnitGrams ?? 0),
          baseUnitMl: Number(p.base_unit_ml ?? local.baseUnitMl ?? 0),
          unit: p.unit || local.unit || "PC",
          description: local.description || "",
          descriptionEn: p.description_en || local.descriptionEn || "",
          brand: p.brand || local.brand || "",
          packSize: p.pack_size || local.packSize || "",
          productDetails: p.description || local.productDetails || ""
        };
      });

      const dbNames = new Set(dbProducts.map(p => norm(p.name)));
      const missingLocal = localProducts
        .filter(p => !dbNames.has(norm(p.name)) && !String(p.category || "").startsWith("Electrical") && !String(p.category || "").startsWith("Mobile Accessories") && !["Small Electronics", "Basic OTC & First Aid"].includes(p.category))
        .map(p => ({
          ...p,
          id: String(p.id),
          originalCategory: p.category || "Other",
          category: canonicalCategory(p.category || "Other")
        }));

      products = [...dbProducts, ...missingLocal];
    }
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
  "Dry Fruits": "ड्राई फ्रूट्स",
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

/* MAIN CATEGORY GROUPING: related subcategories are shown together */
const categoryGroups = [
  {key:"Vegetables", label:"Vegetables", hi:"सब्ज़ियाँ", icon:"🥬", source:["Vegetables","Flower Vegetables & Beans"]},
  {key:"Fruits", label:"Fruits", hi:"फल", icon:"🍎", source:["Fruits","Tropical & Regional Fruits","Berries & Dry Fruits"]},
  {key:"Dry Fruits", label:"Dry Fruits", hi:"ड्राई फ्रूट्स", icon:"🥜", source:["Dry Fruits"]},
  {key:"Dairy & Bakery", label:"Dairy & Bakery", hi:"डेयरी और बेकरी", icon:"🥛", source:["Dairy & Bakery"]},
  {key:"Grocery", label:"Grocery", hi:"किराना", icon:"🛒", source:["Grocery","Grocery Items","Daily Essentials & Grocery"]},
  {key:"Personal Care", label:"Personal Care", hi:"पर्सनल केयर", icon:"🧴", source:["Personal Care"]},
  {key:"Snacks & Beverages", label:"Snacks & Beverages", hi:"स्नैक्स और बेवरेज", icon:"🍪", source:["Snacks & Beverages"]},
  {key:"Home Care & Cleaning", label:"Home Care & Cleaning", hi:"होम केयर और क्लीनिंग", icon:"🧹", source:["Home Care & Cleaning"]},
  {key:"Puja & Stationery", label:"Puja & Stationery", hi:"पूजा और स्टेशनरी", icon:"📚", source:["Puja & Stationery"]}
];

function canonicalCategory(raw) {
  const found = categoryGroups.find(group => group.source.includes(raw));
  return found ? found.key : (raw || "Other");
}
function categoryGroupFor(key) {
  return categoryGroups.find(group => group.key === key);
}
function categoryImage(group) {
  const p = products.find(item => group.source.includes(item.originalCategory || item.category) && item.image);
  return p ? p.image : "https://placehold.co/500x360/292932/ffffff?text=" + encodeURIComponent(group.label);
}

function categoryLabel(cat) {
  const group = categoryGroupFor(cat);
  if (group) return currentLang === "hi" ? group.hi : group.label;
  return currentLang === "hi" ? (categoryHindi[cat] || cat) : cat;
}

function buildCategoryTiles() {
  const host = $("#categoryGrid");
  const groups = categoryGroups;
  host.innerHTML = `
    <button class="category-tile category-all ${activeCategory === "All" ? "active" : ""}" data-category="All">
      <span>🛍️</span><b>${tr("सभी सामान","All")}</b>
    </button>
  ` + groups.map(group => `
    <button class="category-tile category-photo-tile ${activeCategory === group.key ? "active" : ""}"
      data-category="${group.key}">
      <img loading="lazy" src="${categoryImage(group)}" alt="${group.label}"
        onerror="this.onerror=null;this.src='https://placehold.co/500x360/292932/ffffff?text=Category'">
      <b>${currentLang === "hi" ? group.hi : group.label}</b>
    </button>
  `).join("");

  host.querySelectorAll(".category-tile").forEach(button => {
    button.addEventListener("click", () => {
      activeCategory = button.dataset.category;
      buildCategoryTiles();
      renderProducts();
      document.querySelector(".products-section")?.scrollIntoView({behavior:"smooth"});
    });
  });
}

/* WEIGHT AND PRICE */
function isWeightProduct(p) {
  return p.sellingType === "weight";
}
function isVolumeProduct(p) {
  return p.sellingType === "volume";
}
function isMeasuredProduct(p) {
  return isWeightProduct(p) || isVolumeProduct(p);
}

function packOptions(p) {
  return p.category === "Vegetables"
    ? [500, 1000, 2000, 5000, 10000]
    : [500, 1000, 2000, 5000];
}

function packLabel(g) {
  return g >= 1000 ? (g / 1000) + " kg" : g + " gm";
}
function volumeOptions() {
  return [500, 1000, 2000, 5000];
}
function volumeLabel(ml) {
  return ml >= 1000 ? (ml / 1000) + " L" : ml + " ml";
}
function getVolumePrice(p, ml) {
  const base = Number(p.price);
  if (!Number.isFinite(base) || base <= 0) return null;
  const baseMl = Number(p.baseUnitMl) || 1000;
  return Math.round((base * ml / baseMl + Number.EPSILON) * 100) / 100;
}
function getMeasuredPrice(p, amount) {
  return isVolumeProduct(p) ? getVolumePrice(p, amount) : getPackPrice(p, amount);
}
function measuredOptions(p) {
  return isVolumeProduct(p) ? volumeOptions() : packOptions(p);
}
function measuredLabel(p, amount) {
  return isVolumeProduct(p) ? volumeLabel(amount) : packLabel(amount);
}

function getPackPrice(p, grams) {
  const base = Number(p.price);

  if (!Number.isFinite(base) || base <= 0) return null;

  const baseGrams = Number(p.baseUnitGrams) || 250;

  let value = base * grams / baseGrams;

  if (
    p.category === "Vegetables" &&
    grams === 10000
  ) {
    value *= 0.90;
  }

  if (
    p.category === "Fruits" &&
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

  const list = products.filter(p =>
    (activeCategory === "All" || p.category === activeCategory) &&
    (
      !q ||
      (
        p.name + " " +
        p.nameHi + " " +
        p.category + " " +
        p.originalCategory + " " +
        p.description + " " +
        p.descriptionEn
      ).toLowerCase().includes(q)
    )
  );

  $("#productHeading").textContent =
    activeCategory === "All"
      ? tr("All Products", "All Products")
      : categoryLabel(activeCategory);

  $("#resultCount").textContent =
    list.length + " " + tr("सामान", "items");

  $("#productGrid").innerHTML = list.map(p => {
    const packSku = Boolean(p.packSize);
    const measured = isMeasuredProduct(p) && !packSku;
    const defaultPack = measured
      ? (isVolumeProduct(p) ? Number(p.baseUnitMl || 1000) : Number(p.baseUnitGrams))
      : 0;

    const price = measured
      ? getMeasuredPrice(p, defaultPack)
      : Number(p.price) > 0 ? Number(p.price) : null;

    const image = p.image || "https://placehold.co/600x400/fff2e7/f06a0b?text=Indra+Store";

    return `
      <article class="product-card">
        <div class="product-image">
          <img loading="lazy"
            src="${image}"
            alt="${p.name}"
            onerror="this.onerror=null;this.src='https://placehold.co/600x400/fff2e7/f06a0b?text=Indra+Store'">
        </div>

        <div class="product-info">
          <div class="product-category">${categoryLabel(p.category)}</div>
          ${p.brand ? `<div class="brand-name">${p.brand}</div>` : ""}

          <h3>${currentLang === "hi" ? p.nameHi : p.name}</h3>

          <p>${p.productDetails || (currentLang === "hi" ? p.description : p.descriptionEn)}</p>

          ${
            packSku
              ? `<div class="pack-size-badge">${p.packSize}</div>`
              : measured
              ? `<label class="pack-label">
                  ${isVolumeProduct(p) ? tr("मात्रा चुनें", "Choose volume") : tr("वजन चुनें", "Choose weight")}
                  <select class="pack-select" id="pack-${p.id}">
                    ${measuredOptions(p).map(g => `
                      <option value="${g}" ${g === defaultPack ? "selected" : ""}>
                        ${measuredLabel(p, g)}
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

  list.filter(isMeasuredProduct).forEach(p => {
    const el = $("#pack-" + p.id);

    if (el) {
      el.addEventListener("change", () => {
        const price = getMeasuredPrice(p, Number(el.value));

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

  const amount = isMeasuredProduct(p)
    ? Number($("#pack-" + id)?.value || (isVolumeProduct(p) ? p.baseUnitMl : p.baseUnitGrams))
    : 0;

  const key = id + (amount ? "|" + amount : "");
  const current = cart[key] || 0;

  const stockLimit = isMeasuredProduct(p)
    ? Math.floor((p.stock * 1000) / amount)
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
    isMeasuredProduct(x.p)
      ? getMeasuredPrice(x.p, x.grams) > 0
      : Number(x.p.price) > 0
  );

  const subtotal = rows.reduce((s, x) =>
    s + (
      isMeasuredProduct(x.p)
        ? (getMeasuredPrice(x.p, x.grams) || 0)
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
        const unitPrice = isMeasuredProduct(p)
          ? getMeasuredPrice(p, grams)
          : Number(p.price);

        return `
          <div class="cart-row">
            <img src="${p.image || ""}" alt="">
            <div class="item-name">
              ${currentLang === "hi" ? p.nameHi : p.name}
              <small>
                ${grams ? measuredLabel(p, grams) : "1 PC"} ·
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
  if (!acceptingOrders) {
    alert("Temporarily Not Accepting Orders. Please try again after some time.");
    return;
  }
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

  const selectedPayment = document.querySelector('input[name="payment"]:checked');
  if (!selectedPayment) {
    alert("Please select a payment method.");
    return;
  }
  const pay = selectedPayment.value;
  if (pay === "Cash on Delivery" && !acceptingCOD) {
    alert("Cash on Delivery is currently unavailable. Please choose UPI.");
    return;
  }

  const lines = c.rows.map(x => {
    const unitPrice = isMeasuredProduct(x.p)
      ? getMeasuredPrice(x.p, x.grams)
      : Number(x.p.price);

    const unit = x.grams ? measuredLabel(x.p, x.grams) : "1 PC";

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
loadStoreStatus();
loadProducts();
 
