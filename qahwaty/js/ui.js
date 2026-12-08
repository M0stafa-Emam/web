// ==========================================================
// ui.js  -  shared UI helpers used by every page
// ==========================================================

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

function money(n) {
  return Number(n).toLocaleString("en-US", { maximumFractionDigits: 2 }) + " " + CONFIG.CURRENCY;
}

function formatDate(iso) {
  const d = new Date(iso);
  return isNaN(d) ? "" : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function loaderHTML() { return '<div class="loader" aria-label="Loading"></div>'; }
function errorHTML(message) { return `<div class="alert alert-error">${esc(message)}</div>`; }

function skeletonCards(n = 4) {
  const one = `<div class="product-card"><div class="thumb sk"></div><div class="body">
    <span class="sk sk-line short"></span><span class="sk sk-line"></span><span class="sk sk-line short"></span></div></div>`;
  return one.repeat(n);
}

function shippingFor(subtotal) {
  return subtotal <= 0 || subtotal >= CONFIG.FREE_SHIPPING ? 0 : CONFIG.SHIPPING_FEE;
}

function emptyHTML(icon, title, text, linkHref, linkText) {
  return `<div class="empty">
    <div class="big">${icon}</div>
    <h2>${esc(title)}</h2>
    <p>${esc(text)}</p>
    ${linkHref ? `<a class="btn btn-primary" href="${linkHref}">${esc(linkText)}</a>` : ""}
  </div>`;
}

function showFieldErrors(form, errors) {
  form.querySelectorAll(".field-error").forEach((el) => {
    el.textContent = errors[el.dataset.for] || "";
  });
}

function toast(message, type = "success") {
  let box = document.getElementById("toast-box");
  if (!box) {
    box = document.createElement("div");
    box.id = "toast-box";
    document.body.appendChild(box);
  }
  const el = document.createElement("div");
  el.className = "toast " + (type === "error" ? "error" : "");
  el.textContent = message;
  box.appendChild(el);
  setTimeout(() => el.remove(), 2800);
}

const ProductCache = {};

function productCard(p) {
  ProductCache[p.id] = p;
  const out = p.stock <= 0;
  const off = p.old_price > p.price ? Math.round((1 - p.price / p.old_price) * 100) : 0;
  return `
    <article class="product-card">
      <a class="thumb" href="product.html?id=${encodeURIComponent(p.id)}">
        <img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" decoding="async" width="400" height="300">
        ${off ? `<span class="tag-sale">-${off}%</span>` : ""}
        ${out ? `<span class="tag-out">Sold out</span>` : ""}
      </a>
      <div class="body">
        <span class="cat">${esc(p.category)}</span>
        <h3><a href="product.html?id=${encodeURIComponent(p.id)}">${esc(p.name)}</a></h3>
        <div class="price-row">
          <span class="price">${money(p.price)}</span>
          ${p.old_price ? `<span class="old-price">${money(p.old_price)}</span>` : ""}
        </div>
        <button class="btn btn-primary btn-block" data-add="${esc(p.id)}" ${out ? "disabled" : ""}>
          ${out ? "Out of stock" : "Add to cart"}
        </button>
      </div>
    </article>`;
}

function bindAddToCart(container) {
  container.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-add]");
    if (!btn) return;
    const product = ProductCache[btn.dataset.add];
    if (!product) return;
    Cart.add(product, 1);
    showMiniCart(product);
  });
}

// دالة عرض القائمة المنسدلة (Mini Cart)
function showMiniCart(product) {
  document.querySelectorAll('.mini-cart-popup').forEach(el => el.remove());

  const popup = document.createElement("div");
  popup.className = "mini-cart-popup";
  popup.innerHTML = `
    <h4><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg> تمت الإضافة بنجاح</h4>
    <div class="mini-cart-item">
      <img src="${esc(product.image)}" alt="${esc(product.name)}">
      <div class="details">
        <div class="name">${esc(product.name)}</div>
        <div class="price">${money(product.price)}</div>
      </div>
    </div>
    <div class="mini-cart-actions">
      <a href="cart.html" class="btn btn-outline">عرض السلة</a>
      <button class="btn btn-primary" id="continue-shopping">متابعة التسوق</button>
    </div>
  `;
  document.body.appendChild(popup);

  requestAnimationFrame(() => popup.classList.add("show"));

  const timer = setTimeout(() => {
    popup.classList.remove("show");
    setTimeout(() => popup.remove(), 300);
  }, 4000);

  popup.querySelector("#continue-shopping").addEventListener("click", () => {
    clearTimeout(timer);
    popup.classList.remove("show");
    setTimeout(() => popup.remove(), 300);
  });
}

// أيقونة حبة البن (SVG)
const BEAN_SVG = `<svg class="logo-mark" viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(35 12 12)"><ellipse cx="12" cy="12" rx="6.6" ry="10.4" fill="currentColor"/><path d="M12 2.6c-3.2 3.6 3.2 6.2 0 9.4s3.2 5.8 0 9.4" fill="none" stroke="var(--logo-cut, #fff)" stroke-width="1.7" stroke-linecap="round"/></g></svg>`;

// أيقونة الشنطة (SVG)
const BAG_SVG = `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>`;

function renderLayout(active) {
  const user = Auth.getUser();
  const link = (page, href, label) =>
    `<a href="${href}" class="${active === page ? "active" : ""}">${label}</a>`;

  const userArea = user
    ? `${user.role === "admin" ? '<a href="admin.html" class="btn btn-primary btn-sm">Dashboard</a>' : ""}
       <a href="profile.html" class="user-name">👤 ${esc(user.name)}</a>
       <button class="btn btn-outline btn-sm" id="logout-btn">Logout</button>`
    : `<a class="btn btn-outline btn-sm" href="login.html">Login</a>
       <a class="btn btn-primary btn-sm" href="register.html">Sign up</a>`;

  document.getElementById("navbar").innerHTML = `
    <div class="top-marquee">
      <div class="top-marquee-track">
                <span>Qahwaty · Where extraordinary moments begin</span>
        <span>✦</span>
        <span>Handpicked beans. Roasted with passion.</span>
        <span>✦</span>
        <span>Your daily ritual deserves the best</span>
        <span>✦</span>
        <span>Qahwaty · Where extraordinary moments begin</span>
        <span>✦</span>
        <span>Handpicked beans. Roasted with passion.</span>
        <span>✦</span>
        <span>Your daily ritual deserves the best</span>
        <span>✦</span>h waking up for</span>
        <span>✦</span>
      </div>
    </div>

    <header class="navbar" id="navbar-el">
      <div class="nav-inner">
        <!-- روابط الشمال -->
        <div class="nav-links">
          ${link("home", "index.html", "Home")}
          ${link("products", "products.html", "Products")}
        </div>

        <!-- اللوجو في النص (أيقونة + كلمة) -->
        <a class="logo" href="index.html" aria-label="Qahwaty home">
          ${BEAN_SVG}
          <span class="logo-ar">قهوتي</span>
        </a>

        <!-- أيقونات اليمين (بحث + سلة) -->
        <div class="nav-actions">
          <!-- أيقونة البحث -->
          <button class="search-toggle" id="search-toggle" aria-label="Search">
            <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          </button>
          
          <!-- أيقونة السلة (شنطة) -->
          <a class="cart-link" href="cart.html" aria-label="Shopping Cart">
            ${BAG_SVG}
            <span class="badge hidden" id="cart-count">0</span>
          </a>
          
          ${userArea}
        </div>
        <button class="menu-toggle" id="menu-toggle" aria-label="Menu">☰</button>
      </div>
      
      <!-- نموذج البحث (يظهر ويختفي) -->
      <div class="nav-search-wrapper" id="nav-search-wrapper">
        <form class="nav-search" action="products.html" method="get">
          <input type="search" name="search" placeholder="Search coffee..." aria-label="Search" autofocus>
          <button type="submit" class="btn btn-primary btn-sm">Search</button>
        </form>
      </div>
    </header>`;

  document.getElementById("footer").innerHTML = `
    <footer class="footer">
      <div class="container footer-grid">
        <div class="footer-brand">
          <a class="logo" href="index.html" aria-label="Qahwaty home">
            ${BEAN_SVG}
            <span class="logo-ar">قهوتي</span>
          </a>
          <p>Fresh-roasted coffee and brewing gear, delivered across Egypt.</p>
        </div>
        
        <div>
          <h4>Shop</h4>
          <a href="products.html">All products</a>
          <a href="products.html?category=1">Coffee beans</a>
          <a href="products.html?category=2">Turkish &amp; ground</a>
          <a href="products.html?category=3">Brewing gear</a>
          <a href="products.html?category=4">Cups &amp; gifts</a>
        </div>

        <div>
          <h4>Help</h4>
          <a href="#" class="soon">Shipping &amp; delivery</a>
          <a href="#" class="soon">Returns</a>
          <a href="#" class="soon">Contact us</a>
          <a href="#" class="soon">FAQ</a>
        </div>
      </div>
      
      <div class="container footer-bottom">
        <span>&copy; ${new Date().getFullYear()} قهوتي. All rights reserved.</span>
      </div>
    </footer>
    <button class="to-top" id="to-top" aria-label="Back to top">↑</button>`;

  // Events
  document.getElementById("menu-toggle").addEventListener("click", () => {
    document.getElementById("navbar-el").classList.toggle("open");
  });
  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) logoutBtn.addEventListener("click", () => Auth.logout());

  document.querySelectorAll(".soon").forEach((a) =>
    a.addEventListener("click", (e) => { e.preventDefault(); toast("Coming soon"); }));
  
  // زرار البحث
  const searchToggle = document.getElementById("search-toggle");
  const searchWrapper = document.getElementById("nav-search-wrapper");
  if (searchToggle && searchWrapper) {
    searchToggle.addEventListener("click", () => {
      searchWrapper.classList.toggle("show");
      if (searchWrapper.classList.contains("show")) {
        searchWrapper.querySelector("input").focus();
      }
    });
  }

  const topBtn = document.getElementById("to-top");
  topBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  window.addEventListener("scroll", () => topBtn.classList.toggle("show", window.scrollY > 600), { passive: true });

  updateCartBadge();
  window.addEventListener("cart:changed", updateCartBadge);
}

function updateCartBadge() {
  const badge = document.getElementById("cart-count");
  if (!badge) return;
  const n = Cart.count();
  badge.textContent = n;
  badge.classList.toggle("hidden", n === 0);
}

// Image fallback
document.addEventListener("error", (e) => {
    const img = e.target;
    if (!img || img.tagName !== "IMG" || img.dataset.fallbackDone) return;
    img.dataset.fallbackDone = "1";
    const label = String(img.alt || "قهوتي").replace(/[<>]/g, "");
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
        `<svg xmlns='http://www.w3.org/2000/svg' width='800' height='600'>
           <rect width='100%' height='100%' fill='#ece2d5'/>
           <text x='50%' y='50%' font-size='30' fill='#8b6b4a'
                 text-anchor='middle' dominant-baseline='middle'
                 font-family='Georgia,serif'>${label}</text>
         </svg>`
      );
  }, true
);