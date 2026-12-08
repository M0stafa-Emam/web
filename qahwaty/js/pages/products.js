// Products page: search + category (server side), sorting (browser side)
(() => {
  renderLayout("products");
  const params = new URLSearchParams(location.search);
  const grid = document.getElementById("products");
  const countEl = document.getElementById("result-count");
  const searchEl = document.getElementById("search");
  const catEl = document.getElementById("category");
  const sortEl = document.getElementById("sort");
  const titleEl = document.querySelector(".page-title");

  let categories = [];
  let results = [];
  let token = 0; // ignore answers of old requests

  searchEl.value = params.get("search") || "";
  bindAddToCart(grid);

  function sorted(list) {
    const l = [...list];
    switch (sortEl.value) {
      case "price-asc": return l.sort((a, b) => a.price - b.price);
      case "price-desc": return l.sort((a, b) => b.price - a.price);
      case "name": return l.sort((a, b) => a.name.localeCompare(b.name));
      default: return l;
    }
  }

  function updateTitle() {
    const q = searchEl.value.trim();
    const cat = categories.find((c) => String(c.id) === String(catEl.value));
    titleEl.textContent = q ? `Results for "${q}"` : cat ? cat.name : "All products";
  }

  function draw() {
    const list = sorted(results);
    countEl.textContent = `${list.length} product${list.length === 1 ? "" : "s"}`;
    grid.innerHTML = list.length
      ? list.map((p) => productCard(p)).join("")
      : emptyHTML("🔍", "No products found", "Try a different search or category.", "products.html", "Clear filters");
  }

  async function load() {
    const mine = ++token;
    updateTitle();
    const qs = new URLSearchParams();
    if (catEl.value) qs.set("category", catEl.value);
    if (searchEl.value.trim()) qs.set("search", searchEl.value.trim());
    history.replaceState(null, "", "products.html" + (qs.toString() ? "?" + qs : ""));

    grid.innerHTML = skeletonCards(8);
    try {
      const data = await API.getProducts({ category: catEl.value, search: searchEl.value.trim() });
      if (mine !== token) return;
      results = data;
      draw();
    } catch (e) {
      if (mine !== token) return;
      countEl.textContent = "";
      grid.innerHTML = errorHTML(e.message);
    }
  }

  let timer;
  searchEl.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(load, 300); });
  catEl.addEventListener("change", load);
  sortEl.addEventListener("change", draw);

  (async () => {
    try {
      categories = await API.getCategories();
      catEl.insertAdjacentHTML("beforeend",
        categories.map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join(""));
      catEl.value = params.get("category") || "";
    } catch { /* filters just stay on "All" */ }
    load();
  })();
})();
