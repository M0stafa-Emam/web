<?php require __DIR__ . '/db.php';
ok(array_map(fn($c) => ['id' => (int)$c['id'], 'name' => $c['name'], 'icon' => $c['icon']], $pdo->query('SELECT * FROM categories ORDER BY id')->fetchAll()));
