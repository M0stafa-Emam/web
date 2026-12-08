<?php require __DIR__ . '/db.php';
$s = $pdo->prepare(PSQL . ' WHERE p.id=?'); $s->execute([$_GET['id'] ?? 0]);
$p = $s->fetch();
if (!$p) fail('Product not found', 404);
ok(prod($p));
