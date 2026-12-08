<?php require __DIR__ . '/db.php';
$w = []; $a = [];
if (!empty($_GET['category'])) { $w[] = 'p.category_id=?'; $a[] = $_GET['category']; }
if (!empty($_GET['featured'])) { $w[] = 'p.featured=1'; }
if (!empty($_GET['search'])) { $w[] = '(p.name LIKE ? OR p.description LIKE ?)'; $a[] = $a[] = '%' . $_GET['search'] . '%'; }
$s = $pdo->prepare(PSQL . ($w ? ' WHERE ' . implode(' AND ', $w) : '') . ' ORDER BY p.id');
$s->execute($a);
ok(array_map('prod', $s->fetchAll()));
