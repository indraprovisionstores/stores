
(() => {
  const $ = (id) => document.getElementById(id);

  const url = window.INDRA_SUPABASE_URL;
  const key = window.INDRA_SUPABASE_ANON_KEY;

  const db = (url && key && window.supabase)
    ? window.supabase.createClient(url, key)
    : null;

  let products = [];
  let user = null;

  const escapeHtml = (s) =>
    String(s ?? "").replace(/[&<>"']/g, c => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[c]));

  const money = (n) =>
    n == null || n === "" ? "" : Number(n).toFixed(2);

  // LOGIN: Event हमेशा attach होगा
  $("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!db) {
      $("loginMsg").textContent =
        "Supabase connection नहीं मिला। config.js या Supabase CDN जाँचें।";
      return;
    }

    const email = $("email").value.trim();
    const password = $("password").value;

    $("loginMsg").textContent = "Logging in...";

    try {
      const { data, error } = await db.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        $("loginMsg").textContent = "Login Error: " + error.message;
        return;
      }

      user = data.user;

      const { data: profile, error: profileError } = await db
        .from("profiles")
        .select("role, full_name")
        .eq("id", user.id)
        .maybeSingle();

      if (profileError) {
        $("loginMsg").textContent =
          "Profile Error: " + profileError.message;
        return;
      }

      const role = String(profile?.role || "")
        .trim()
        .toLowerCase();

      if (!profile || role !== "admin") {
        $("loginMsg").textContent =
          "Admin permission नहीं मिली। Role: " +
          (profile?.role || "No Profile");
        return;
      }

      $("loginBox").hidden = true;
      $("dashboard").hidden = false;

      $("welcome").textContent =
        "Welcome, " + (profile.full_name || user.email);

      $("loginMsg").textContent = "";

      await loadProducts();
      await loadOrders();

    } catch (err) {
      $("loginMsg").textContent = "Error: " + err.message;
    }
  });

  // LOGOUT
  $("logoutBtn").addEventListener("click", async () => {
    if (db) await db.auth.signOut();
    location.reload();
  });

  // TABS
  document.querySelectorAll(".tab").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach(b =>
        b.classList.toggle("active", b === btn)
      );

      $("productsTab").hidden =
        btn.dataset.tab !== "products";

      $("ordersTab").hidden =
        btn.dataset.tab !== "orders";
    });
  });

  // LOAD PRODUCTS
  async function loadProducts() {
    const { data, error } = await db
      .from("products")
      .select("*")
      .order("category")
      .order("name");

    if (error) {
      $("productList").textContent =
        "Products Error: " + error.message;
      return;
    }

    products = data || [];

    const cats = [
      ...new Set(products.map(p => p.category).filter(Boolean))
    ];

    $("categoryFilter").innerHTML =
      '<option value="">All categories</option>' +
      cats.map(c =>
        `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`
      ).join("");

    renderProducts();
  }

  // DISPLAY PRODUCTS
  function renderProducts() {
    const q = $("search").value.toLowerCase();
    const cat = $("categoryFilter").value;

    const rows = products.filter(p =>
      (!cat || p.category === cat) &&
      `${p.name} ${p.category}`.toLowerCase().includes(q)
    );

    $("productList").innerHTML = rows.length
      ? rows.map(p => `
        <div class="product" data-id="${escapeHtml(p.id)}">
          <img src="${escapeHtml(
            p.image_url || p.image ||
            "https://placehold.co/100x100?text=Product"
          )}" alt="">

          <div>
            <h3>${escapeHtml(p.name)}</h3>
            <small>${escapeHtml(p.category)}</small>
            <br>
            <label>Photo</label>
            <input class="photo" type="file" accept="image/*">
          </div>

          <div class="price">
            <label>Base Price (₹)</label>
            <input class="rate" type="number"
              min="0" step="0.01"
              value="${p.price ?? ""}" placeholder="Rate">
          </div>

          <div class="stock">
            <label>Stock</label>
            <input class="qty" type="number"
              min="0" value="${p.stock ?? 0}">
          </div>

          <button type="button" class="save">Save</button>
        </div>
      `).join("")
      : '<div class="empty">No products found.</div>';

    document.querySelectorAll(".product .save")
      .forEach(b => b.addEventListener("click", saveProduct));

    document.querySelectorAll(".product .photo")
      .forEach(i => i.addEventListener("change", uploadPhoto));
  }

  // SAVE PRICE AND STOCK
  async function saveProduct(e) {
    const card = e.target.closest(".product");
    const id = card.dataset.id;

    const price = card.querySelector(".rate").value;
    const stock = card.querySelector(".qty").value;

    const patch = {
      price: price === "" ? null : Number(price),
      stock: Number(stock)
    };

    const { error } = await db
      .from("products")
      .update(patch)
      .eq("id", id);

    if (error) {
      alert("Save Error: " + error.message);
      return;
    }

    const p = products.find(x => String(x.id) === String(id));
    if (p) Object.assign(p, patch);

    alert("Rate और Stock Save हो गया!");
  }

  // UPLOAD PRODUCT PHOTO
  async function uploadPhoto(e) {
    const card = e.target.closest(".product");
    const id = card.dataset.id;
    const file = e.target.files?.[0];

    if (!file) return;

    const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
    const path = `${id}/${Date.now()}.${ext}`;

    const { error: uploadError } = await db.storage
      .from("product-images")
      .upload(path, file, {
        upsert: true,
        contentType: file.type
      });

    if (uploadError) {
      alert("Photo Upload Error: " + uploadError.message);
      return;
    }

    const { data } = db.storage
      .from("product-images")
      .getPublicUrl(path);

    const { error } = await db
      .from("products")
      .update({ image_url: data.publicUrl })
      .eq("id", id);

    if (error) {
      alert("Image Update Error: " + error.message);
      return;
    }

    const p = products.find(x => String(x.id) === String(id));
    if (p) p.image_url = data.publicUrl;

    card.querySelector("img").src = data.publicUrl;
    alert("Product Photo Update हो गई!");
  }

  // LOAD ORDERS
  async function loadOrders() {
    const { data, error } = await db
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) {
      $("ordersList").textContent =
        "Orders Error: " + error.message;
      return;
    }

    $("ordersList").innerHTML = (data || []).length
      ? data.map(o => `
        <article class="order">
          <div class="order-head">
            <strong>Order #${escapeHtml(String(o.id).slice(0, 8))}</strong>
            <span>₹${money(o.total_amount ?? o.total ?? 0)}</span>
          </div>

          <p>
            ${escapeHtml(o.customer_name || o.name || "Customer")}
            · ${escapeHtml(o.phone || "")}
          </p>

          <small>${escapeHtml(o.created_at || "")}</small>
          <p>${escapeHtml(o.address || o.delivery_address || "")}</p>

          <label>Status</label>
          <select class="order-status" data-id="${escapeHtml(o.id)}">
            ${["pending", "confirmed", "preparing",
              "out_for_delivery", "delivered", "cancelled"]
              .map(s => `
                <option value="${s}"
                  ${(o.status || "pending") === s ? "selected" : ""}>
                  ${s.replaceAll("_", " ")}
                </option>
              `).join("")}
          </select>
        </article>
      `).join("")
      : '<div class="empty">अभी कोई Order नहीं है।</div>';

    document.querySelectorAll(".order-status").forEach(s => {
      s.addEventListener("change", async e => {
        const { error } = await db
          .from("orders")
          .update({ status: e.target.value })
          .eq("id", e.target.dataset.id);

        if (error) {
          alert("Order Error: " + error.message);
          return;
        }

        alert("Order Status Updated!");
      });
    });
  }

  // SEARCH
  $("search").addEventListener("input", renderProducts);

  $("categoryFilter").addEventListener(
    "change", renderProducts
  );

})();
