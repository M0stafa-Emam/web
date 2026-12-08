// Cart page: change quantities, remove items, see delivery progress
(() => {
  renderLayout("");
  const box = document.getElementById("cart-content");

  function render() {
    const items = Cart.items();
    if (!items.length) {
           // عرض أيقونة حبة البن لما السلة تكون فاضية (بنفس لون اللوجو)
      const beanEmptyIcon = `
        <svg viewBox="0 0 24 24" style="width: 80px; height: 80px; color: var(--primary); opacity: 1; margin-bottom: 10px;" aria-hidden="true">
          <g transform="rotate(35 12 12)">
            <ellipse cx="12" cy="12" rx="6.6" ry="10.4" fill="currentColor"/>
            <path d="M12 2.6c-3.2 3.6 3.2 6.2 0 9.4s3.2 5.8 0 9.4" fill="none" stroke="#f7f5f1" stroke-width="1.7" stroke-linecap="round"/>
          </g>
        </svg>`;
      
      box.innerHTML = `
        <div class="empty">
          <div class="big" style="font-size: 0;">${beanEmptyIcon}</div>
          <h2>Your cart is empty</h2>
          <p>Add some coffee and it will show up here.</p>
          <a class="btn btn-primary" href="products.html">Browse coffee</a>
        </div>`;
      return;
    }
    const subtotal = Cart.total();
    const fee = shippingFor(subtotal);
    const missing = CONFIG.FREE_SHIPPING - subtotal;
    const pct = Math.min(100, Math.round((subtotal / CONFIG.FREE_SHIPPING) * 100));

    box.innerHTML = `
      <div class="cart-layout">
        <div class="cart-list">
          ${items.map((i) => `
            <div class="cart-item">
              <a href="product.html?id=${encodeURIComponent(i.id)}"><img src="${esc(i.image)}" alt="${esc(i.name)}"></a>
              <div>
                <a class="name" href="product.html?id=${encodeURIComponent(i.id)}">${esc(i.name)}</a>
                <div class="unit">${money(i.price)} each</div>
                <button class="link-btn" data-remove="${esc(i.id)}">Remove</button>
              </div>
              <div class="qty">
                <button data-dec="${esc(i.id)}" aria-label="Decrease quantity">−</button>
                <span>${i.quantity}</span>
                <button data-inc="${esc(i.id)}" aria-label="Increase quantity">+</button>
              </div>
              <div class="line-total">${money(i.price * i.quantity)}</div>
            </div>`).join("")}
        </div>
        <aside class="summary">
          <h2>Order summary</h2>
          <div class="ship-bar">
            <p>${missing > 0 ? `Add <strong>${money(missing)}</strong> more for free delivery` : "<strong>You get free delivery</strong>"}</p>
            <div class="ship-track"><div class="ship-fill" style="width:${pct}%"></div></div>
          </div>
          <div class="summary-row"><span>Subtotal</span><span>${money(subtotal)}</span></div>
          <div class="summary-row"><span>Delivery</span><span>${fee ? money(fee) : "Free"}</span></div>
          <div class="summary-row total"><span>Total</span><span>${money(subtotal + fee)}</span></div>
          <p class="note">Pay with cash when your order arrives.</p>
          <a class="btn btn-primary btn-lg btn-block" href="checkout.html">Checkout</a>
          <button class="btn btn-outline btn-block" id="clear-cart">Clear cart</button>
        </aside>
      </div>`;
  }

  const find = (id) => Cart.items().find((i) => String(i.id) === String(id));

  box.addEventListener("click", (e) => {
    const inc = e.target.closest("[data-inc]");
    const dec = e.target.closest("[data-dec]");
    const rem = e.target.closest("[data-remove]");
    if (e.target.closest("#clear-cart")) { Cart.clear(); return render(); }
    if (inc) {
      const item = find(inc.dataset.inc);
      if (item.quantity >= (item.stock ?? 99)) return toast(`Only ${item.stock} available`, "error");
      Cart.setQty(item.id, item.quantity + 1);
    } else if (dec) {
      const item = find(dec.dataset.dec);
      Cart.setQty(item.id, item.quantity - 1); // 0 removes the item
       } else if (rem) {
      if (confirm("هل أنت متأكد أنك تريد إزالة هذا المنتج من السلة؟")) {
        Cart.remove(find(rem.dataset.remove).id);
      } else {
        return; // لو المستخدم ضغط إلغاء، منعملش حاجة
      }
    } else return;
    render();
  });

  render();
})();
