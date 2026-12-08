CREATE DATABASE IF NOT EXISTS qahwaty CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE qahwaty;
DROP TABLE IF EXISTS order_items, orders, products, categories, users;
CREATE TABLE users (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL, email VARCHAR(190) NOT NULL UNIQUE, password VARCHAR(100) NOT NULL, role ENUM('customer','admin') NOT NULL DEFAULT 'customer', created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE categories (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL, icon VARCHAR(16) NOT NULL DEFAULT '');
CREATE TABLE products (id INT AUTO_INCREMENT PRIMARY KEY, category_id INT NOT NULL, name VARCHAR(190) NOT NULL, description TEXT, price DECIMAL(10,2) NOT NULL, old_price DECIMAL(10,2) NULL, image VARCHAR(255) NOT NULL DEFAULT '', stock INT NOT NULL DEFAULT 0, featured TINYINT(1) NOT NULL DEFAULT 0, FOREIGN KEY (category_id) REFERENCES categories(id));
CREATE TABLE orders (id INT AUTO_INCREMENT PRIMARY KEY, user_id INT NOT NULL, status ENUM('Pending','Delivered','Cancelled') NOT NULL DEFAULT 'Pending', subtotal DECIMAL(10,2) NOT NULL, shipping_fee DECIMAL(10,2) NOT NULL, total DECIMAL(10,2) NOT NULL, ship_name VARCHAR(100), ship_phone VARCHAR(20), ship_city VARCHAR(100), ship_address TEXT, created_at DATETIME, FOREIGN KEY (user_id) REFERENCES users(id)) AUTO_INCREMENT=1001;
CREATE TABLE order_items (id INT AUTO_INCREMENT PRIMARY KEY, order_id INT NOT NULL, product_id INT, name VARCHAR(190) NOT NULL, price DECIMAL(10,2) NOT NULL, quantity INT NOT NULL, FOREIGN KEY (order_id) REFERENCES orders(id));
INSERT INTO users (name,email,password,role) VALUES ('Admin','admin@qahwaty.com','admin123','admin'),('Test User','test@test.com','123456','customer');
INSERT INTO categories (id,name,icon) VALUES (1,'Coffee beans','🫘'),(2,'Turkish & ground','☕'),(3,'Brewing gear','🫖'),(4,'Cups & gifts','🎁');
INSERT INTO products (id,category_id,name,description,price,old_price,image,stock,featured) VALUES
(1,1,'Ethiopian Yirgacheffe 250g','Light roast single origin with floral aroma and bright citrus notes. Best for pour-over and filter.',285,330,'ethiopian-yirgacheffe.jpg',40,1),
(2,1,'Brazil Santos Espresso 500g','Medium-dark roast with chocolate and roasted nut notes. Built for espresso machines and moka pots.',340,NULL,'brazil-santos.jpg',35,1),
(3,1,'Colombian Supremo 250g','Balanced medium roast with caramel sweetness and a clean finish. A good everyday bean.',295,NULL,'colombian-supremo.jpg',28,0),
(4,1,'Swiss Water Decaf 250g','Chemical-free decaffeinated beans that keep the full flavour. Smooth and mellow.',310,NULL,'swiss-decaf.jpg',0,0),
(13,1,'Kenya AA 250g','Bright, juicy light-medium roast with blackcurrant notes and a winey finish.',360,NULL,'kenya-aa.jpg',18,0),
(14,1,'House Blend 1kg','Our everyday blend in a family-size bag. Smooth, nutty and low in acidity.',620,700,'house-blend.jpg',55,1),
(6,2,'Classic Turkish Dark Roast 500g','Bold, smooth dark roast ground extra fine for a thick foam and rich body.',210,NULL,'turkish-dark-roast.jpg',60,1),
(7,2,'Hazelnut Ground Coffee 250g','Medium ground coffee with a sweet hazelnut aroma. Great for drip machines and French press.',135,NULL,'hazelnut-ground.jpg',45,0),
(15,2,'Arabic Coffee with Saffron 250g','Lightly roasted, ground with cardamom and a pinch of saffron for a golden cup.',150,NULL,'arabic-saffron.jpg',40,1),
(16,2,'Brazilian Turkish Blend 250g','Medium-dark Turkish grind with a sweet, low-bitterness profile.',115,NULL,'brazilian-turkish-blend.jpg',70,0),
(17,2,'Chocolate Ground Coffee 250g','Medium ground coffee with a rich cocoa aroma. Works in drip machines and French press.',140,NULL,'chocolate-ground.jpg',33,0),
(8,3,'Aluminium Moka Pot (6 cups)','Classic stovetop espresso maker. Makes six small cups of strong, rich coffee in minutes.',520,620,'moka-pot.jpg',15,1),
(9,3,'Manual Burr Grinder','Stainless steel conical burrs with adjustable grind size, from Turkish fine to French press coarse.',890,NULL,'manual-grinder.jpg',12,1),
(18,3,'French Press 600ml','Borosilicate glass with a stainless steel filter. Brews a full-bodied cup in four minutes.',380,NULL,'coffee-maker.jpg',22,0),
(10,3,'Copper Ibrik (Cezve)','Hand-finished copper pot with a long handle for traditional Turkish coffee.',190,NULL,'copper-ibrik.jpg',30,0),
(19,3,'Digital Coffee Scale','0.1 g precision with a built-in timer. Brew consistently, cup after cup.',420,NULL,'coffee-scale.jpg',16,0),
(11,4,'Ceramic Mug Set (2 pcs)','Matte ceramic mugs, 300 ml each. Dishwasher and microwave safe.',260,NULL,'ceramic-mug-set.jpg',50,0),
(22,4,'Espresso Cups Set (4 pcs)','Thick-walled ceramic cups that hold the heat. 80 ml each.',310,NULL,'espresso-cups.jpg',19,0),
(23,4,'Premium Gift Box','Single-origin beans, a moka pot, two espresso cups and a handwritten card.',780,900,'premium-gift-box.jpg',10,1),
(21,4,'Insulated Travel Tumbler 350ml','Double-wall stainless steel that keeps drinks hot for 6 hours. Leak-proof lid.',390,450,'travel-tumbler.jpg',44,0),
(12,4,'Coffee Lover Gift Box','Turkish coffee with cardamom, an ibrik, and two cups in a ready-to-gift box.',450,520,'coffee-gift-box.jpg',20,1);
