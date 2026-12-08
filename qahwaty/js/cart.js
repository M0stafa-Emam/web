// ==========================================================
// cart.js  -  the shopping cart, saved in localStorage.
// Stored as: [{ id, name, price, image, quantity }]
// The price here is only for DISPLAY. At checkout we send just
// product ids + quantities and the server recalculates the total.
// ==========================================================

const Cart = {
  KEY: "store_cart",

  items() {
    try { return JSON.parse(localStorage.getItem(this.KEY)) || []; }
    catch { return []; }
  },

  save(items) {
    localStorage.setItem(this.KEY, JSON.stringify(items));
    window.dispatchEvent(new Event("cart:changed")); // navbar badge listens to this
  },

  add(product, qty = 1) {
    const items = this.items();
    const found = items.find((i) => i.id === product.id);
    const max = product.stock ?? 99;
    if (max <= 0) return; // out of stock: never put it in the cart
    if (found) {
      found.quantity = Math.min(found.quantity + qty, max);
    } else {
      items.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        stock: max,
        quantity: Math.min(qty, max),
      });
    }
    this.save(items);
  },

  setQty(id, qty) {
    let items = this.items();
    const item = items.find((i) => i.id === id);
    if (!item) return;
    if (qty <= 0) items = items.filter((i) => i.id !== id);
    else item.quantity = Math.min(qty, item.stock ?? 99);
    this.save(items);
  },

  remove(id) {
    this.save(this.items().filter((i) => i.id !== id));
  },

  clear() {
    this.save([]);
  },

  count() {
    return this.items().reduce((sum, i) => sum + i.quantity, 0);
  },

  total() {
    return this.items().reduce((sum, i) => sum + i.price * i.quantity, 0);
  },
};
