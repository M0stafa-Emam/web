<?php require __DIR__ . '/../db.php'; need_admin();
if ($_SERVER['REQUEST_METHOD'] === 'GET') ok(load_orders());
$b = body(); $id = (int)($b['id'] ?? 0); $st = $b['status'] ?? '';
if (!in_array($st, ['Pending', 'Delivered', 'Cancelled'])) fail('Bad status');
$pdo->beginTransaction();
$s = $pdo->prepare('SELECT status FROM orders WHERE id=? FOR UPDATE'); $s->execute([$id]); $old = $s->fetchColumn();
if ($old === false) { $pdo->rollBack(); fail('Order not found', 404); }
$sign = ($old !== 'Cancelled' && $st === 'Cancelled') ? 1 : (($old === 'Cancelled' && $st !== 'Cancelled') ? -1 : 0);
if ($sign) $pdo->prepare('UPDATE products p JOIN order_items i ON i.product_id=p.id SET p.stock=GREATEST(0,p.stock+?*i.quantity) WHERE i.order_id=?')->execute([$sign, $id]);
$pdo->prepare('UPDATE orders SET status=? WHERE id=?')->execute([$st, $id]);
$pdo->commit(); ok(true);
