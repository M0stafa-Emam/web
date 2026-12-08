// ==========================================================
// api.js  -  talks to the PHP backend with fetch() + JSON.
//
// Every endpoint answers with:
//   { "success": true,  "data": ... }
//   { "success": false, "message": "what went wrong" }
//
// Pages only ever use the `API` object at the bottom.
// ==========================================================

// One helper that every call goes through
async function request(path, { method = "GET", body = null } = {}) {
  let res;
  try {
    res = await fetch(`${CONFIG.API_URL}/${path}`, {
      method,
      credentials: "include", // send the PHP session cookie
      headers: body ? { "Content-Type": "application/json" } : {}, // no header on GET = no CORS preflight
      body: body ? JSON.stringify(body) : null,
    });
  } catch {
    // network down / server not running / CORS blocked
    throw new Error("Cannot reach the server. Please try again.");
  }

  let json;
  try {
    json = await res.json();
  } catch {
    throw new Error("The server sent an invalid response.");
  }

  if (res.status === 401 && typeof Auth !== "undefined") Auth.clear(); // session expired
  if (!res.ok || !json.success) throw new Error(json.message || "Something went wrong.");
  return json.data;
}

// Turns {a: 1, b: ""} into "?a=1" (skips empty values)
function toQuery(params = {}) {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== "" && v !== null && v !== undefined) q.set(k, v);
  });
  const s = q.toString();
  return s ? "?" + s : "";
}

// PHP/MySQL often returns numbers as strings ("1299.00") and booleans as "1".
// These helpers make sure the pages always get real numbers.
function normProduct(p) {
  const img = p.image || "";
  const absolute = /^(https?:|data:|\/)/.test(img);
  return {
    ...p,
    id: Number(p.id),
    category_id: Number(p.category_id),
    price: Number(p.price),
    old_price: p.old_price == null || p.old_price === "" ? null : Number(p.old_price),
    stock: Number(p.stock),
    featured: p.featured === true || p.featured === 1 || p.featured === "1",
    image: absolute || !CONFIG.IMAGE_BASE ? img : CONFIG.IMAGE_BASE.replace(/\/$/, "") + "/" + img,
  };
}

function normOrder(o) {
  return {
    ...o,
    id: Number(o.id),
    total: Number(o.total),
    shipping_fee: o.shipping_fee == null ? null : Number(o.shipping_fee),
    items: (o.items || []).map((i) => ({ ...i, price: Number(i.price), quantity: Number(i.quantity) })),
  };
}

const RealAPI = {
  getCategories: async () => (await request("categories.php")).map((c) => ({ ...c, id: Number(c.id) })),
  getProducts: async (params) => (await request("products.php" + toQuery(params))).map(normProduct),
  getProduct: async (id) => normProduct(await request("product.php" + toQuery({ id }))),
  register: (data) => request("register.php", { method: "POST", body: data }),
  login: (data) => request("login.php", { method: "POST", body: data }),
  logout: () => request("logout.php", { method: "POST" }),
  me: () => request("me.php"),
  createOrder: (order) => request("orders.php", { method: "POST", body: order }),
  getOrders: async () => (await request("orders.php")).map(normOrder),
};

// The switch: mock data while developing, real backend later.
const API = CONFIG.USE_MOCK ? MockAPI : RealAPI;
