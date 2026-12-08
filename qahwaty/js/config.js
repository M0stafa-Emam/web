// ==========================================================
// config.js  -  the ONLY file you edit to connect to the backend
// ==========================================================
const CONFIG = {
  // true  = use fake data stored in the browser (mock-api.js)
  // false = call the real PHP backend at API_URL
  USE_MOCK: false,

  // Base URL of the PHP API (no trailing slash).
  // Best: put the site and the API on the SAME origin so there is no CORS, e.g.
  //   site: http://localhost/qahwaty/        api: http://localhost/qahwaty/api/   ->  "api"
  // Different origin (e.g. http://localhost/qahwaty-api/api) needs the CORS setup in API_CONTRACT.md
  API_URL: "api",

  // Prefix for product image paths returned by the API (e.g. "uploads/products/x.jpg").
  // Leave "" if the API already returns full URLs.
  IMAGE_BASE: "",

  CURRENCY: "EGP",
  STORE_NAME: "قهوتي",
  FREE_SHIPPING: 500, // free delivery above this subtotal
  SHIPPING_FEE: 40,   // delivery fee below that (the server must apply the same rule)
};
