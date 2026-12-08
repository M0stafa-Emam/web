<?php
session_start();
date_default_timezone_set('Africa/Cairo');
header('Content-Type: application/json; charset=utf-8');
$pdo = new PDO('mysql:host=localhost;dbname=qahwaty;charset=utf8mb4', 'root', '', [
  PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
  PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
]);
function ok($d, $c = 200) { http_response_code($c); echo json_encode(['success' => true, 'data' => $d], JSON_UNESCAPED_UNICODE); exit; }
function fail($m, $c = 422) { http_response_code($c); echo json_encode(['success' => false, 'message' => $m], JSON_UNESCAPED_UNICODE); exit; }
set_exception_handler(function ($e) { fail('Server error: ' . $e->getMessage(), 500); });
function body() { return json_decode(file_get_contents('php://input'), true) ?: []; }
function me() {
  global $pdo;
  if (empty($_SESSION['uid'])) return null;
  $s = $pdo->prepare('SELECT id,name,email,role FROM users WHERE id=?'); $s->execute([$_SESSION['uid']]);
  return $s->fetch() ?: null;
}
function need_login() { $u = me(); if (!$u) fail('Not logged in', 401); return $u; }
function need_admin() { $u = need_login(); if ($u['role'] !== 'admin') fail('Admins only', 403); return $u; }
function prod($p) {
  return ['id' => (int)$p['id'], 'name' => $p['name'], 'description' => $p['description'], 'price' => (float)$p['price'],
    'old_price' => $p['old_price'] === null ? null : (float)$p['old_price'], 'category_id' => (int)$p['category_id'],
    'category' => $p['category'], 'image' => $p['image'], 'stock' => (int)$p['stock'], 'featured' => (bool)$p['featured']];
}
const PSQL = 'SELECT p.*, c.name AS category FROM products p JOIN categories c ON c.id = p.category_id';
function load_orders($w = '1', $a = []) {
  global $pdo;
  $s = $pdo->prepare("SELECT o.*, u.name AS uname, u.email AS uemail FROM orders o JOIN users u ON u.id=o.user_id WHERE $w ORDER BY o.id DESC");
  $s->execute($a); $out = [];
  foreach ($s->fetchAll() as $o) {
    $i = $pdo->prepare('SELECT product_id,name,price,quantity FROM order_items WHERE order_id=?'); $i->execute([$o['id']]);
    $items = array_map(fn($x) => ['product_id' => (int)$x['product_id'], 'name' => $x['name'], 'price' => (float)$x['price'], 'quantity' => (int)$x['quantity']], $i->fetchAll());
    $out[] = ['id' => (int)$o['id'], 'created_at' => date('c', strtotime($o['created_at'])), 'status' => $o['status'],
      'subtotal' => (float)$o['subtotal'], 'shipping_fee' => (float)$o['shipping_fee'], 'total' => (float)$o['total'], 'items' => $items,
      'shipping' => ['name' => $o['ship_name'], 'phone' => $o['ship_phone'], 'city' => $o['ship_city'], 'address' => $o['ship_address']],
      'customer' => ['name' => $o['uname'], 'email' => $o['uemail']]];
  }
  return $out;
}
