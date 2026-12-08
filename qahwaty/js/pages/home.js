// Home page: categories + featured products
(() => {
  renderLayout("home");
  const featBox = document.getElementById("featured");
  featBox.innerHTML = skeletonCards(4);
  bindAddToCart(featBox);

  API.getProducts({ featured: 1 })
    .then((list) => {
      featBox.innerHTML = list.length
        ? list.slice(0, 8).map((p) => productCard(p)).join("")
        : emptyHTML("☕", "No featured products yet", "Check back soon.", "products.html", "Browse all products");
    })
    .catch((e) => { featBox.innerHTML = errorHTML(e.message); });
})();
