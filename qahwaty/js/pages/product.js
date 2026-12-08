// Product details page
(() => {
  renderLayout("products");
  const box = document.getElementById("content");
  const id = new URLSearchParams(location.search).get("id");
  bindAddToCart(box); // for the related-products cards

  const notFound = (msg) =>
    emptyHTML("🔎", "Product not found", msg || "This product doesn't exist anymore.", "products.html", "Browse products");

  if (!id) { box.innerHTML = notFound(); return; }

  API.getProduct(id)
    .then((p) => { document.title = `قهوتي | ${p.name}`; render(p); loadRelated(p); })
    .catch((e) => { box.innerHTML = notFound(e.message); });

  function render(p) {
    const out = p.stock <= 0;
    const off = p.old_price > p.price ? Math.round((1 - p.price / p.old_price) * 100) : 0;
    const stockText = out ? "Out of stock" : p.stock <= 5 ? `Only ${p.stock} left` : "In stock";

    box.innerHTML = `
      <nav class="breadcrumb">
        <a href="index.html">Home</a> / <a href="products.html?category=${encodeURIComponent(p.category_id)}">${esc(p.category)}</a> / ${esc(p.name)}
      </nav>
      <div class="product-detail">
        <div class="image"><img src="${esc(p.image)}" alt="${esc(p.name)}"></div>
        <div>
          <span class="cat muted">${esc(p.category)}</span>
          <h1>${esc(p.name)}</h1>
          <div class="price-line">
            <span class="price">${money(p.price)}</span>
            ${p.old_price ? `<span class="old-price">${money(p.old_price)}</span>` : ""}
            ${off ? `<span class="tag-inline">-${off}%</span>` : ""}
          </div>
          <p class="desc">${esc(p.description)}</p>
          <div class="stock ${out ? "out" : "in"}">${stockText}</div>
          ${out ? `<button class="btn btn-primary btn-lg" disabled>Out of stock</button>` : `
          <div class="qty-row">
            <div class="qty">
              <button id="dec" aria-label="Decrease quantity">−</button>
              <span id="qty">1</span>
              <button id="inc" aria-label="Increase quantity">+</button>
            </div>
            <button class="btn btn-primary btn-lg" id="add">Add to cart</button>
          </div>`}
          
        </div>
      </div>
      <h2 class="section-title" id="related-title" hidden>You may also like</h2>
      <div class="grid" id="related"></div>`;

    if (out) return;
    let qty = 1;
    const qtyEl = document.getElementById("qty");
    document.getElementById("dec").addEventListener("click", () => { if (qty > 1) qtyEl.textContent = --qty; });
    document.getElementById("inc").addEventListener("click", () => {
      if (qty < p.stock) qtyEl.textContent = ++qty;
      else toast(`Only ${p.stock} available`, "error");
    });
    document.getElementById("add").addEventListener("click", () => {
      Cart.add(p, qty);
      toast(`${qty} × "${p.name}" added to cart`);
    });
  }

  async function loadRelated(p) {
    try {
      const list = (await API.getProducts({ category: p.category_id })).filter((x) => x.id !== p.id).slice(0, 4);
      if (!list.length) return;
      document.getElementById("related-title").hidden = false;
      document.getElementById("related").innerHTML = list.map((x) => productCard(x)).join("");
    } catch { /* related products are optional */ }
  }
})();
