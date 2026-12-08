<?php require __DIR__ . '/../db.php'; need_admin();
$q = fn($s) => $pdo->query($s)->fetchColumn();
ok(['sales' => (float)$q("SELECT COALESCE(SUM(total),0) FROM orders WHERE status<>'Cancelled'"),
  'orders' => (int)$q('SELECT COUNT(*) FROM orders'), 'pending' => (int)$q("SELECT COUNT(*) FROM orders WHERE status='Pending'"),
  'products' => (int)$q('SELECT COUNT(*) FROM products'), 'users' => (int)$q("SELECT COUNT(*) FROM users WHERE role='customer'"),
  'low_stock' => array_map('prod', $pdo->query(PSQL . ' WHERE p.stock<=5 ORDER BY p.stock')->fetchAll()),
  'latest' => array_slice(load_orders(), 0, 5)]);
