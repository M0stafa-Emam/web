// My account: profile card + order history
(() => {
  if (!Auth.requireLogin()) return;
  renderLayout("profile");

  const user = Auth.getUser();
  document.getElementById("profile-card").innerHTML = `
    <div class="avatar">${esc((user.name || "?").trim().charAt(0).toUpperCase())}</div>
    <h2>${esc(user.name)}</h2>
    <p class="muted" style="margin-bottom:18px;">${esc(user.email)}</p>
    <button class="btn btn-outline btn-block" id="profile-logout">Logout</button>`;
  document.getElementById("profile-logout").addEventListener("click", () => Auth.logout());

  const box = document.getElementById("orders");
  API.getOrders()
    .then((orders) => {
      if (!orders.length) {
        box.innerHTML = emptyHTML("📦", "No orders yet", "Your orders will show up here.", "products.html", "Start shopping");
        return;
      }
      box.innerHTML = orders.map((o) => `
        <article class="order-card">
          <div class="order-head">
            <div><strong>Order #${esc(o.id)}</strong><div class="muted">${formatDate(o.created_at)}</div></div>
            <span class="status ${esc(String(o.status).toLowerCase())}">${esc(o.status)}</span>
          </div>
          ${o.items.map((it) => `<div class="mini-item"><span>${esc(it.name)} × ${esc(it.quantity)}</span><span>${money(it.price * it.quantity)}</span></div>`).join("")}
          ${o.shipping_fee != null ? `<div class="mini-item muted"><span>Delivery</span><span>${o.shipping_fee ? money(o.shipping_fee) : "Free"}</span></div>` : ""}
          <div class="order-foot">
            <span class="muted">${o.shipping ? esc(o.shipping.city) + ", " + esc(o.shipping.address) : ""}</span>
            <strong>${money(o.total)}</strong>
          </div>
        </article>`).join("");
    })
    .catch((e) => { box.innerHTML = errorHTML(e.message); });
})();
