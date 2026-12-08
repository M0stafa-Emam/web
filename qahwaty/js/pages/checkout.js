// Checkout page: shipping form -> create order
(() => {
  if (!Auth.requireLogin()) return;
  renderLayout("");

  const content = document.getElementById("checkout-content");
  const items = Cart.items();
  if (!items.length) {
    content.innerHTML = `<h1 class="page-title">Checkout</h1>` +
      emptyHTML("☕", "Your cart is empty", "Add something to your cart before checking out.", "products.html", "Browse coffee");
    return;
  }

  const form = document.getElementById("checkout-form");
  const errBox = document.getElementById("form-error");
  const btn = document.getElementById("place-order");
  const val = (id) => document.getElementById(id).value.trim();

  // summary
  const subtotal = Cart.total();
  const fee = shippingFor(subtotal);
  document.getElementById("summary-items").innerHTML =
    items.map((i) => `<div class="mini-item"><span>${esc(i.name)} × ${i.quantity}</span><span>${money(i.price * i.quantity)}</span></div>`).join("") +
    `<div class="summary-row"><span>Subtotal</span><span>${money(subtotal)}</span></div>
     <div class="summary-row"><span>Delivery</span><span>${fee ? money(fee) : "Free"}</span></div>`;
  document.getElementById("summary-total").textContent = money(subtotal + fee);

  const user = Auth.getUser();
  if (user) document.getElementById("name").value = user.name;

  function validate() {
    const e = {};
    if (val("name").length < 3) e.name = "Enter your full name";
    if (!/^01[0125][0-9]{8}$/.test(val("phone").replace(/[\s-]/g, ""))) e.phone = "Enter a valid phone number, e.g. 01012345678";
    if (val("city").length < 2) e.city = "Enter your city";
    if (val("address").length < 10) e.address = "Enter your full address (street, building, floor)";
    return e;
  }

  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    errBox.innerHTML = "";
    const errors = validate();
    showFieldErrors(form, errors);
    if (Object.keys(errors).length) return;

    btn.disabled = true;
    btn.textContent = "Placing order…";
    try {
      const res = await API.createOrder({
        items: Cart.items().map((i) => ({ product_id: i.id, quantity: i.quantity })),
        shipping: { name: val("name"), phone: val("phone").replace(/[\s-]/g, ""), city: val("city"), address: val("address") },
      });
      Cart.clear();
      content.innerHTML = `
        <div class="success-box">
        <div class="big">✅</div> 
          <h1>Order placed</h1>
          <p class="muted">Order #${esc(res.order_id)} · Total ${money(res.total)}<br>Pay in cash when it arrives.</p>
          <a class="btn btn-primary" href="profile.html">View my orders</a>
          <a class="btn btn-outline" href="products.html">Keep shopping</a>
        </div>`;
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      errBox.innerHTML = errorHTML(err.message);
      btn.disabled = false;
      btn.textContent = "Place order";
    }
  });
})();
