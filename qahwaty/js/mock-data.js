// ==========================================================
// mock-data.js  -  Products with .jpg extensions
// ==========================================================

const MOCK_CATEGORIES = [
  { id: 1, name: "Coffee beans"  },
  { id: 2, name: "Turkish & ground" },
  { id: 3, name: "Brewing gear" },
  { id: 4, name: "Cups & gifts"  },
];

const MOCK_PRODUCTS = [
  // --- Coffee Beans (حبوب القهوة) ---
  { id: 1, name: "Ethiopian Yirgacheffe 250g", price: 285, old_price: 330, category_id: 1, category: "Coffee beans", image: "ethiopian-yirgacheffe.jpg", stock: 40, featured: true,
    description: "Light roast single origin with floral aroma and bright citrus notes. Best for pour-over and filter." },

  { id: 2, name: "Brazil Santos Espresso 500g", price: 340, old_price: null, category_id: 1, category: "Coffee beans",
    image: "brazil-santos.jpg",
    stock: 35, featured: true,
    description: "Medium-dark roast with chocolate and roasted nut notes. Built for espresso machines and moka pots." },

  { id: 3, name: "Colombian Supremo 250g", price: 295, old_price: null, category_id: 1, category: "Coffee beans",
    image: "colombian-supremo.jpg",
    stock: 28, featured: false,
    description: "Balanced medium roast with caramel sweetness and a clean finish. A good everyday bean." },

  { id: 4, name: "Swiss Water Decaf 250g", price: 310, old_price: null, category_id: 1, category: "Coffee beans",
    image: "swiss-decaf.jpg",
    stock: 0, featured: false,
    description: "Chemical-free decaffeinated beans that keep the full flavour. Smooth and mellow." },

  { id: 13, name: "Kenya AA 250g", price: 360, old_price: null, category_id: 1, category: "Coffee beans",
    image: "kenya-aa.jpg",
    stock: 18, featured: false,
    description: "Bright, juicy light-medium roast with blackcurrant notes and a winey finish." },

  { id: 14, name: "House Blend 1kg", price: 620, old_price: 700, category_id: 1, category: "Coffee beans",
    image: "house-blend.jpg",
    stock: 55, featured: true,
    description: "Our everyday blend in a family-size bag. Smooth, nutty and low in acidity." },

  // --- Turkish & Ground (تركي ومطحون) ---
  { id: 6, name: "Classic Turkish Dark Roast 500g", price: 210, old_price: null, category_id: 2, category: "Turkish & ground",
    image: "turkish-dark-roast.jpg",
    stock: 60, featured: true,
    description: "Bold, smooth dark roast ground extra fine for a thick foam and rich body." },

  { id: 7, name: "Hazelnut Ground Coffee 250g", price: 135, old_price: null, category_id: 2, category: "Turkish & ground",
    image: "hazelnut-ground.jpg",
    stock: 45, featured: false,
    description: "Medium ground coffee with a sweet hazelnut aroma. Great for drip machines and French press." },

  { id: 15, name: "Arabic Coffee with Saffron 250g", price: 150, old_price: null, category_id: 2, category: "Turkish & ground",
    image: "arabic-saffron.jpg",
    stock: 40, featured: true,
    description: "Lightly roasted, ground with cardamom and a pinch of saffron for a golden cup." },

  { id: 16, name: "Brazilian Turkish Blend 250g", price: 115, old_price: null, category_id: 2, category: "Turkish & ground",
    image: "brazilian-turkish-blend.jpg",
    stock: 70, featured: false,
    description: "Medium-dark Turkish grind with a sweet, low-bitterness profile." },

  { id: 17, name: "Chocolate Ground Coffee 250g", price: 140, old_price: null, category_id: 2, category: "Turkish & ground",
    image: "chocolate-ground.jpg",
    stock: 33, featured: false,
    description: "Medium ground coffee with a rich cocoa aroma. Works in drip machines and French press." },

  // --- Brewing Gear (أدوات التحضير) ---
  { id: 8, name: "Aluminium Moka Pot (6 cups)", price: 520, old_price: 620, category_id: 3, category: "Brewing gear",
    image: "moka-pot.jpg",
    stock: 15, featured: true,
    description: "Classic stovetop espresso maker. Makes six small cups of strong, rich coffee in minutes." },

  { id: 9, name: "Manual Burr Grinder", price: 890, old_price: null, category_id: 3, category: "Brewing gear",
    image: "manual-grinder.jpg",
    stock: 12, featured: true,
    description: "Stainless steel conical burrs with adjustable grind size, from Turkish fine to French press coarse." },

  { id: 18, name: "French Press 600ml", price: 380, old_price: null, category_id: 3, category: "Brewing gear",
    image: "coffee-maker.jpg",
    stock: 22, featured: false,
    description: "Borosilicate glass with a stainless steel filter. Brews a full-bodied cup in four minutes." },

  { id: 10, name: "Copper Ibrik (Cezve)", price: 190, old_price: null, category_id: 3, category: "Brewing gear",
    image: "copper-ibrik.jpg",
    stock: 30, featured: false,
    description: "Hand-finished copper pot with a long handle for traditional Turkish coffee." },

 

  { id: 19, name: "Digital Coffee Scale", price: 420, old_price: null, category_id: 3, category: "Brewing gear",
    image: "coffee-scale.jpg",
    stock: 16, featured: false,
    description: "0.1 g precision with a built-in timer. Brew consistently, cup after cup." },

  // --- Cups & Gifts (مجات وهدايا) ---
  { id: 11, name: "Ceramic Mug Set (2 pcs)", price: 260, old_price: null, category_id: 4, category: "Cups & gifts",
    image: "ceramic-mug-set.jpg",
    stock: 50, featured: false,
    description: "Matte ceramic mugs, 300 ml each. Dishwasher and microwave safe." },

  { id: 22, name: "Espresso Cups Set (4 pcs)", price: 310, old_price: null, category_id: 4, category: "Cups & gifts",
    image: "espresso-cups.jpg",
    stock: 19, featured: false,
    description: "Thick-walled ceramic cups that hold the heat. 80 ml each." },

  { id: 23, name: "Premium Gift Box", price: 780, old_price: 900, category_id: 4, category: "Cups & gifts",
    image: "premium-gift-box.jpg",
    stock: 10, featured: true,
    description: "Single-origin beans, a moka pot, two espresso cups and a handwritten card." },

  { id: 21, name: "Insulated Travel Tumbler 350ml", price: 390, old_price: 450, category_id: 4, category: "Cups & gifts",
    image: "travel-tumbler.jpg",
    stock: 44, featured: false,
    description: "Double-wall stainless steel that keeps drinks hot for 6 hours. Leak-proof lid." },

  { id: 12, name: "Coffee Lover Gift Box", price: 450, old_price: 520, category_id: 4, category: "Cups & gifts", image: "coffee-gift-box.jpg", stock: 20, featured: true,
    description: "Turkish coffee with cardamom, an ibrik, and two cups in a ready-to-gift box." },
];
