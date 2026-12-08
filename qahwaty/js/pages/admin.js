// Admin dashboard: overview, products & stock, orders
(() => {
  if (!Auth.requireLogin()) return;
  renderLayout("admin");

  const $ = (s) => document.querySelector(s);
  const BASE = CONFIG.API_URL + "/";
  const api = async (path, opts = {}) => {
    const res = await fetch(BASE + path, { credentials: "include", ...opts });
    let json;
    try { json = await res.json(); } catch { throw new Error("Invalid server response"); }
    if (!json.success) throw new Error(json.message || "Something went wrong");
    return json.data;
  };
  const postJSON = (path, body) => api(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const postForm = (fd) => api("admin/products.php", { method: "POST", body: fd });
  const run = async (fn) => { try { await fn(); } catch (e) { toast(e.message, "error"); } };

  const STATUSES = ["Pending", "Delivered", "Cancelled"];
  const TABS = { overview: "Overview", products: "Products & stock", orders: "Orders" };
  let cats = [], prods = [], allOrders = [], filter = "", tab = "overview";

  const when = (iso) => new Date(iso).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });

  function showTab(t) {
    tab = t;
    $("#tabs").innerHTML = Object.entries(TABS).map(([k, v]) =>
      `<button class="btn btn-outline btn-sm ${k === t ? "on" : ""}" data-tab="${k}">${v}</button>`).join("");
    $("#view").innerHTML = loaderHTML();
    run({ overview, products, orders }[t]);
  }
  $("#tabs").addEventListener("click", (e) => { const b = e.target.closest("[data-tab]"); if (b) showTab(b.dataset.tab); });

  // ---------- orders ----------
  const orderHTML = (o) => `
    <article class="order-card admin-order">
      <div class="order-head">
        <div><strong>Order #${o.id}</strong> · ${esc(o.customer.name)}<div class="muted">${esc(o.customer.email)} · ${when(o.created_at)}</div></div>
        <span class="status ${o.status.toLowerCase()}">${o.status}</span>
      </div>
      ${o.items.map((i) => `<div class="mini-item"><span>${esc(i.name)} × ${i.quantity}</span><span>${money(i.price * i.quantity)}</span></div>`).join("")}
      <div class="mini-item muted"><span>Delivery</span><span>${o.shipping_fee ? money(o.shipping_fee) : "Free"}</span></div>
      <div class="order-foot">
        <span class="muted">📞 ${esc(o.shipping.phone)} · ${esc(o.shipping.city)}, ${esc(o.shipping.address)}</span>
        <span><strong>${money(o.total)}</strong>
          <select data-order="${o.id}">${STATUSES.map((s) => `<option ${s === o.status ? "selected" : ""}>${s}</option>`).join("")}</select></span>
      </div>
    </article>`;

  $("#view").addEventListener("change", (e) => {
    if (e.target.dataset.order) run(async () => {
      await postJSON("admin/orders.php", { id: Number(e.target.dataset.order), status: e.target.value });
      toast("Order updated"); showTab(tab);
    });
    if (e.target.id === "order-filter") { filter = e.target.value; drawOrders(); }
  });

  function drawOrders() {
    const list = filter ? allOrders.filter((o) => o.status === filter) : allOrders;
    $("#order-list").innerHTML = list.map(orderHTML).join("") || emptyHTML("📦", "No orders", "Nothing here yet.");
  }
  async function orders() {
    allOrders = await api("admin/orders.php");
    $("#view").innerHTML = `<p style="margin-bottom:14px">Filter: <select id="order-filter" class="btn btn-outline btn-sm"><option value="">All</option>${STATUSES.map((s) => `<option ${s === filter ? "selected" : ""}>${s}</option>`).join("")}</select></p><div id="order-list"></div>`;
    drawOrders();
  }

  // ---------- overview ----------
  async function overview() {
    const s = await api("admin/stats.php");
    $("#view").innerHTML = `
      <div class="admin-stats">${[["Sales", money(s.sales)], ["Orders", s.orders], ["Pending", s.pending], ["Products", s.products], ["Customers", s.users]]
        .map(([a, b]) => `<div class="admin-stat"><span>${a}</span><b>${b}</b></div>`).join("")}</div>
      <h2 style="margin-bottom:12px">Low stock (5 or less)</h2>
      ${s.low_stock.length ? `<div class="admin-table-wrap"><table class="admin-table"><tr><th>Product</th><th>In stock</th></tr>${s.low_stock.map((p) => `<tr><td>${esc(p.name)}</td><td>${p.stock}</td></tr>`).join("")}</table></div>` : `<p class="muted" style="margin-bottom:24px">All products are well stocked ✅</p>`}
      <h2 style="margin-bottom:12px">Latest orders</h2>
      ${s.latest.map(orderHTML).join("") || '<p class="muted">No orders yet.</p>'}`;
  }

  // ---------- products ----------
  async function products() {
    prods = await api("admin/products.php");
    $("#view").innerHTML = `
      <p style="margin-bottom:14px"><button class="btn btn-primary" data-edit="0">+ Add product</button></p>
      <div class="admin-table-wrap"><table class="admin-table">
        <tr><th></th><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th></th></tr>
        ${prods.map((p) => `<tr>
          <td>${p.image ? `<img src="${esc(p.image)}" alt="">` : ""}</td>
          <td>${esc(p.name)}</td><td>${esc(p.category)}</td><td>${money(p.price)}</td>
          <td><div class="admin-actions"><input type="number" min="0" value="${p.stock}" id="stock-${p.id}">
            <button class="btn btn-outline btn-sm" data-stock="${p.id}">Save</button></div></td>
          <td><div class="admin-actions"><button class="btn btn-outline btn-sm" data-edit="${p.id}">Edit</button>
            <button class="btn btn-danger btn-sm" data-del="${p.id}">Delete</button></div></td></tr>`).join("")}
      </table></div>`;
  }

  $("#view").addEventListener("click", (e) => {
    const t = e.target.closest("button"); if (!t) return;
    if (t.dataset.edit !== undefined) editForm(Number(t.dataset.edit));
    if (t.dataset.stock) run(async () => {
      const fd = new FormData(); fd.append("action", "stock"); fd.append("id", t.dataset.stock); fd.append("stock", $("#stock-" + t.dataset.stock).value);
      await postForm(fd); toast("Stock updated");
    });
    if (t.dataset.del && confirm("Delete this product?")) run(async () => {
      const fd = new FormData(); fd.append("action", "delete"); fd.append("id", t.dataset.del);
      await postForm(fd); toast("Product deleted"); products();
    });
  });

  function editForm(id) {
    const p = prods.find((x) => x.id === id) || { name: "", description: "", price: "", old_price: null, stock: 0, featured: false, image: "", category_id: cats[0]?.id };
    $("#modal").hidden = false;
    $("#box").innerHTML = `<h2 style="margin-bottom:14px">${id ? "Edit" : "Add"} product</h2>
      <form id="prod-form">
        <div class="form-group"><label>Name</label><input name="name" required value="${esc(p.name)}"></div>
        <div class="form-group"><label>Category</label><select name="category_id">${cats.map((c) => `<option value="${c.id}" ${c.id === p.category_id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></div>
        <div class="form-group"><label>Price (${CONFIG.CURRENCY})</label><input name="price" type="number" step="0.01" min="0" required value="${p.price}"></div>
        <div class="form-group"><label>Old price (optional, for discounts)</label><input name="old_price" type="number" step="0.01" min="0" value="${p.old_price ?? ""}"></div>
        <div class="form-group"><label>Stock</label><input name="stock" type="number" min="0" required value="${p.stock}"></div>
        <div class="form-group"><label>Description</label><textarea name="description" rows="3">${esc(p.description)}</textarea></div>
        <div class="form-group"><label>Upload image</label><input name="file" type="file" accept="image/*"></div>
        <div class="form-group"><label>Or existing image file name</label><input name="image" value="${esc(p.image)}"></div>
        <div class="form-group"><label><input name="featured" type="checkbox" value="1" ${p.featured ? "checked" : ""}> Featured product</label></div>
        <button class="btn btn-primary">Save</button>
        <button type="button" class="btn btn-outline" id="cancel">Cancel</button>
      </form>`;
    $("#cancel").onclick = () => ($("#modal").hidden = true);
    $("#prod-form").onsubmit = (e) => {
      e.preventDefault();
      run(async () => {
        const fd = new FormData(e.target); fd.append("id", id); fd.append("action", "save");
        await postForm(fd); $("#modal").hidden = true; toast("Product saved"); products();
      });
    };
  }

  // ---------- start (admins only) ----------
  api("me.php").then(async (u) => {
    if (u.role !== "admin") { $("#view").innerHTML = errorHTML("This account is not an admin."); $("#tabs").innerHTML = ""; return; }
    cats = await api("categories.php");
    showTab("overview");
  }).catch((e) => { $("#view").innerHTML = errorHTML(e.message); });
})();
