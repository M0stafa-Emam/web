# قهوتي (Qahwaty) — PHP API contract

The front end is finished and already talks to this API (see `js/api.js`).
Build the PHP endpoints exactly as described here and the site works without touching the front end.

To switch on the real backend, open `js/config.js` and set:

```js
USE_MOCK: false,
API_URL: "api",   // relative path, see "Folder layout" below
```

You can test every response against the mock: `js/mock-api.js` and `js/mock-data.js` behave exactly like this API.

---

## 1. General rules

- **Folder layout (recommended):** put the site and the API on the same origin, so no CORS is needed.

  ```
  htdocs/qahwaty/            <- index.html, css/, js/ ...
  htdocs/qahwaty/api/        <- categories.php, products.php, ...
  ```

- **Every response is JSON** with `Content-Type: application/json; charset=utf-8`:

  ```json
  { "success": true,  "data": ... }
  { "success": false, "message": "Human readable error" }
  ```

  Errors must also use the matching HTTP status (see section 4). The front end shows `message` to the user as is, so write it in plain English.

- **Request bodies** are JSON (`php://input`), not form-encoded.
- **Sessions:** PHP session cookie (`session_start()`). The front end sends `credentials: "include"` on every call.
- **Numbers must be numbers.** `price`, `stock`, `id`… should be JSON numbers (the front end converts strings defensively, but don't rely on it). Use `PDO::ATTR_EMULATE_PREPARES => false` or cast with `(float)` / `(int)`.
- **Prices are in EGP**, plain numbers (`1299` or `1299.5`), no currency symbol.
- **Security:** `password_hash()` / `password_verify()`, prepared statements for every query, never trust prices sent by the browser.

---

## 2. Endpoints

| Method | Path | Login needed | Purpose |
|---|---|---|---|
| GET | `categories.php` | no | list categories |
| GET | `products.php` | no | list / filter / search products |
| GET | `product.php?id=` | no | one product |
| POST | `register.php` | no | create account and log in |
| POST | `login.php` | no | log in |
| POST | `logout.php` | no | log out |
| GET | `me.php` | yes | current user |
| POST | `orders.php` | yes | place an order |
| GET | `orders.php` | yes | order history of the current user |

### GET `categories.php`

```json
{ "success": true, "data": [
  { "id": 1, "name": "Coffee beans", "icon": "🫘" }
] }
```

`icon` is a single emoji, shown on the home page chips.

### GET `products.php`

Query parameters (all optional, empty values are ignored):

| Param | Meaning |
|---|---|
| `category` | category id |
| `search` | case-insensitive match on `name` OR `description` |
| `featured` | `1` = only featured products |

Returns an array of product objects (no pagination needed, the catalog is small).

### GET `product.php?id=5`

Returns one product object. If it doesn't exist: HTTP 404 and `{ "success": false, "message": "Product not found" }`.

### Product object (used by both endpoints above)

```json
{
  "id": 5,
  "name": "Turkish Coffee with Cardamom 250g",
  "description": "Finely ground dark roast blended with fresh cardamom.",
  "price": 120,
  "old_price": 140,
  "category_id": 2,
  "category": "Turkish & ground",
  "image": "uploads/products/turkish-cardamom.jpg",
  "stock": 80,
  "featured": true
}
```

- `old_price`: `null` when there is no discount. When set it must be **higher** than `price` (the site shows `-14%` from it).
- `category`: the category **name** (join with the categories table).
- `image`: a full URL, or a path relative to `IMAGE_BASE` in `js/config.js`.
- `featured`: boolean.

### POST `register.php`

Request:

```json
{ "name": "Ahmed Ali", "email": "ahmed@example.com", "password": "secret1" }
```

Rules: name ≥ 2 chars, valid email, password ≥ 6 chars, email unique (case-insensitive).
On success: create the user, **log them in** (session) and return:

```json
{ "success": true, "data": { "id": 7, "name": "Ahmed Ali", "email": "ahmed@example.com" } }
```

Duplicate email: HTTP 409, message `"This email is already registered"`. Invalid input: HTTP 422.

### POST `login.php`

Request: `{ "email": "...", "password": "..." }`
Success returns the same user object as register. Wrong credentials: HTTP 401, message `"Wrong email or password"` (same message whether the email exists or not). Call `session_regenerate_id(true)` after login.

### POST `logout.php`

Destroys the session. Returns `{ "success": true, "data": true }`.

### GET `me.php`

Returns the user object, or HTTP 401 `"Not logged in"`.

### POST `orders.php` — place an order

Request:

```json
{
  "items": [ { "product_id": 5, "quantity": 2 }, { "product_id": 9, "quantity": 1 } ],
  "shipping": { "name": "Ahmed Ali", "phone": "01012345678", "city": "Cairo", "address": "12 Tahrir St, floor 3" }
}
```

**The server calculates everything. Never accept prices or totals from the browser.** Steps:

1. Require login (401 otherwise).
2. `items` must be non-empty; each `quantity` an integer ≥ 1; merge duplicate `product_id`s.
3. Load each product from the DB. Missing product → 422 `"A product in your cart no longer exists"`. `stock < quantity` → 422 `Not enough stock for "<product name>"`.
4. `subtotal = Σ price × quantity` (current DB price).
5. **Delivery fee:** `shipping_fee = subtotal >= 500 ? 0 : 40`. (These are `FREE_SHIPPING` and `SHIPPING_FEE` in `js/config.js`; keep them equal. The cart page shows this exact rule.)
6. `total = subtotal + shipping_fee`.
7. Validate shipping: name ≥ 3 chars, phone matches `^01[0125][0-9]{8}$`, city ≥ 2, address ≥ 10.
8. In **one DB transaction**: insert the order, insert the order items **with the name and price at that moment** (so history never changes if the product changes later), decrease `stock`. Use `SELECT ... FOR UPDATE` on the products so two buyers can't take the last item.
9. Status starts as `"Pending"`. Payment is cash on delivery only.

Response (HTTP 201):

```json
{ "success": true, "data": { "order_id": 1001, "total": 280 } }
```

### GET `orders.php` — order history

Only the **current user's** orders, newest first:

```json
{ "success": true, "data": [
  {
    "id": 1001,
    "created_at": "2026-12-01T14:30:00+02:00",
    "status": "Pending",
    "subtotal": 240,
    "shipping_fee": 40,
    "total": 280,
    "items": [ { "product_id": 5, "name": "Turkish Coffee with Cardamom 250g", "price": 120, "quantity": 2 } ],
    "shipping": { "name": "Ahmed Ali", "phone": "01012345678", "city": "Cairo", "address": "12 Tahrir St, floor 3" }
  }
] }
```

- `created_at`: ISO 8601 string.
- `status`: one of `Pending`, `Delivered`, `Cancelled` (the badge colour depends on it).

---

## 3. Suggested MySQL schema

```sql
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  icon VARCHAR(16) NOT NULL DEFAULT ''
);

CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category_id INT NOT NULL,
  name VARCHAR(190) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  old_price DECIMAL(10,2) NULL,
  image VARCHAR(255) NOT NULL DEFAULT '',
  stock INT NOT NULL DEFAULT 0,
  featured TINYINT(1) NOT NULL DEFAULT 0,
  FOREIGN KEY (category_id) REFERENCES categories(id)
);

CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  status ENUM('Pending','Delivered','Cancelled') NOT NULL DEFAULT 'Pending',
  subtotal DECIMAL(10,2) NOT NULL,
  shipping_fee DECIMAL(10,2) NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  ship_name VARCHAR(100) NOT NULL,
  ship_phone VARCHAR(20) NOT NULL,
  ship_city VARCHAR(100) NOT NULL,
  ship_address TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  name VARCHAR(190) NOT NULL,      -- copied at order time
  price DECIMAL(10,2) NOT NULL,    -- copied at order time
  quantity INT NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id),
  FOREIGN KEY (product_id) REFERENCES products(id)
);
```

The sample catalog (24 products, 4 categories) is in `js/mock-data.js`. Copy it into the tables for the first data.

---

## 4. Status codes

| Code | When |
|---|---|
| 200 / 201 | success (201 for a new account or order) |
| 401 | not logged in, or wrong credentials. The front end clears its saved user on any 401 |
| 404 | product not found |
| 409 | email already registered |
| 422 | validation failed (stock, empty cart, bad phone...) |
| 405 | wrong HTTP method |
| 500 | unexpected error (log it, don't leak details; message: `"Something went wrong. Please try again."`) |

Also: always return JSON, even for PHP errors. Turn off `display_errors` and wrap each endpoint in try/catch.

---

## 5. Only if the site and API are on different origins

Skip this if you use the recommended folder layout. Otherwise, at the top of every endpoint:

```php
$origin = 'http://localhost:5500';          // the exact site origin, NOT "*"
header("Access-Control-Allow-Origin: $origin");
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }
```

Session cookie on different origins also needs `SameSite=None; Secure` (HTTPS), which is why the same-origin layout is much easier.

---

## 6. Quick checklist before connecting

- [ ] All 9 endpoints return `{success, data}` / `{success:false, message}`.
- [ ] `products.php` returns `category` (name) and `category_id`.
- [ ] Order total and delivery fee are calculated on the server (500 / 40).
- [ ] Order items store name + price at order time; stock is decreased in the same transaction.
- [ ] Passwords use `password_hash`; all queries are prepared statements.
- [ ] `js/config.js`: `USE_MOCK: false`.
