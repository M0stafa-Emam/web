<?php require __DIR__ . '/db.php';
$u = need_login();
if ($_SERVER['REQUEST_METHOD'] === 'GET') ok(load_orders('o.user_id=?', [$u['id']]));
$b = body(); $items = [];
foreach ($b['items'] ?? [] as $i) {
  $q = (int)($i['quantity'] ?? 0); if ($q < 1) fail('Invalid quantity');
  $id = (int)$i['product_id']; $items[$id] = ($items[$id] ?? 0) + $q;
}
if (!$items) fail('Your cart is empty');
$sh = $b['shipping'] ?? [];
if (strlen($sh['name'] ?? '') < 3 || !preg_match('/^01[0125][0-9]{8}$/', $sh['phone'] ?? '') || strlen($sh['city'] ?? '') < 2 || strlen($sh['address'] ?? '') < 10)
  fail('Please check your shipping details');
$pdo->beginTransaction(); $rows = []; $sub = 0;
foreach ($items as $id => $q) {
  $s = $pdo->prepare('SELECT * FROM products WHERE id=? FOR UPDATE'); $s->execute([$id]); $p = $s->fetch();
  if (!$p) { $pdo->rollBack(); fail('A product in your cart no longer exists'); }
  if ($p['stock'] < $q) { $pdo->rollBack(); fail('Not enough stock for "' . $p['name'] . '"'); }
  $sub += $p['price'] * $q; $rows[] = [$p, $q];
}
$fee = $sub >= 500 ? 0 : 40;
$pdo->prepare('INSERT INTO orders (user_id,subtotal,shipping_fee,total,ship_name,ship_phone,ship_city,ship_address,created_at) VALUES (?,?,?,?,?,?,?,?,?)')
    ->execute([$u['id'], $sub, $fee, $sub + $fee, $sh['name'], $sh['phone'], $sh['city'], $sh['address'], date('Y-m-d H:i:s')]);
$oid = $pdo->lastInsertId();
foreach ($rows as [$p, $q]) {
  $pdo->prepare('INSERT INTO order_items (order_id,product_id,name,price,quantity) VALUES (?,?,?,?,?)')->execute([$oid, $p['id'], $p['name'], $p['price'], $q]);
  $pdo->prepare('UPDATE products SET stock=stock-? WHERE id=?')->execute([$q, $p['id']]);
}
$pdo->commit();
ok(['order_id' => (int)$oid, 'total' => $sub + $fee], 201);
