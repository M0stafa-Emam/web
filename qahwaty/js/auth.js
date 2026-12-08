// ==========================================================
// auth.js  -  remembers who is logged in (for the navbar etc.)
// The REAL login check always happens on the server (PHP session).
// We only keep a copy of the user's name/email to update the UI.
// ==========================================================

const Auth = {
  KEY: "store_user",

  getUser() {
    try { return JSON.parse(localStorage.getItem(this.KEY)); }
    catch { return null; }
  },

  isLoggedIn() {
    return this.getUser() !== null;
  },

  setUser(user) {
    localStorage.setItem(this.KEY, JSON.stringify(user));
  },

  clear() {
    localStorage.removeItem(this.KEY);
  },

  async login(email, password) {
    const user = await API.login({ email, password });
    this.setUser(user);
    return user;
  },

  async register(name, email, password) {
    const user = await API.register({ name, email, password });
    this.setUser(user);
    return user;
  },

  async logout() {
    try { await API.logout(); } catch { /* ignore, we log out locally anyway */ }
    this.clear();
    location.href = "index.html";
  },

  // Call at the top of protected pages. Returns true if allowed to stay.
  requireLogin() {
    if (this.isLoggedIn()) return true;
    const page = location.pathname.split("/").pop() || "index.html";
    location.href = "login.html?next=" + encodeURIComponent(page);
    return false;
  },

  // Only allow redirects to our own pages like "checkout.html"
  safeNext(value) {
    return /^[a-z-]+\.html$/.test(value || "") ? value : "index.html";
  },
};
