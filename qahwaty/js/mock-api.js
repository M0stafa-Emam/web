// ==========================================================
// mock-api.js  -  a FAKE backend that lives in the browser.
// It has exactly the same methods as RealAPI (api.js), so the
// pages never know the difference. Users and orders are kept
// in localStorage. (Never store plain passwords in a real app!
// The PHP backend must use password_hash / password_verify.)
// ==========================================================

const MockAPI = (() => {
  const delay = (ms = 250) => new Promise((r) => setTimeout(r, ms));

  const read = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  };
  const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));

  const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email });

  function currentUser() {
    const id = read("mock_session", null);
    if (!id) return null;
    return read("mock_users", []).find((u) => u.id === id) || null;
  }

  return {
    async getCategories() {
      await delay();
      return MOCK_CATEGORIES;
    },

    // params: { category, search, featured }
    async getProducts(params = {}) {
      await delay();
      let list = [...MOCK_PRODUCTS];
      if (params.category) list = list.filter((p) => String(p.category_id) === String(params.category));
      if (params.featured) list = list.filter((p) => p.featured);
      if (params.search) {
        const q = String(params.search).toLowerCase();
        list = list.filter((p) => (p.name + " " + p.description).toLowerCase().includes(q));
      }
      return list;
    },

    async getProduct(id) {
      await delay();
      const p = MOCK_PRODUCTS.find((x) => String(x.id) === String(id));
      if (!p) throw new Error("Product not found");
      return p;
    },

    async register({ name, email, password }) {
      await delay();
      const users = read("mock_users", []);
      if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
        throw new Error("This email is already registered");
      }
      const user = { id: Date.now(), name, email, password };
      users.push(user);
      write("mock_users", users);
      write("mock_session", user.id);
      return publicUser(user);
    },

    async login({ email, password }) {
      await delay();
      const user = read("mock_users", []).find(
        (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
      );
      if (!user) throw new Error("Wrong email or password");
      write("mock_session", user.id);
      return publicUser(user);
    },

    async logout() {
      await delay(100);
      localStorage.removeItem("mock_session");
      return true;
    },

    async me() {
      await delay(100);
      const u = currentUser();
      if (!u) throw new Error("Not logged in");
      return publicUser(u);
    },

    // order = { items: [{product_id, quantity}], shipping: {name, phone, address, city} }
    // The server (not the browser) works out prices and the total.
    async createOrder(order) {
      await delay(500);
      const user = currentUser();
      if (!user) throw new Error("Please log in first");
      if (!order.items || !order.items.length) throw new Error("Your cart is empty");

      let total = 0;
      const items = order.items.map((it) => {
        const p = MOCK_PRODUCTS.find((x) => x.id === Number(it.product_id));
        const qty = Number(it.quantity);
        if (!p) throw new Error("A product in your cart no longer exists");
        if (!Number.isInteger(qty) || qty < 1) throw new Error("Invalid quantity");
        if (p.stock < qty) throw new Error(`Not enough stock for "${p.name}"`);
        total += p.price * qty;
        return { product_id: p.id, name: p.name, price: p.price, quantity: qty };
      });

      const subtotal = total;
      const shippingFee = subtotal >= CONFIG.FREE_SHIPPING ? 0 : CONFIG.SHIPPING_FEE;
      total = subtotal + shippingFee;

      const orders = read("mock_orders", []);
      const saved = {
        id: 1000 + orders.length + 1,
        user_id: user.id,
        created_at: new Date().toISOString(),
        status: "Pending",
        subtotal,
        shipping_fee: shippingFee,
        total,
        items,
        shipping: order.shipping,
      };
      orders.push(saved);
      write("mock_orders", orders);
      return { order_id: saved.id, total };
    },

    async getOrders() {
      await delay();
      const user = currentUser();
      if (!user) throw new Error("Please log in first");
      return read("mock_orders", [])
        .filter((o) => o.user_id === user.id)
        .sort((a, b) => b.id - a.id);
    },
  };
})();
