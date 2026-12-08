<?php require __DIR__ . '/../db.php'; need_admin();
if ($_SERVER['REQUEST_METHOD'] === 'GET') ok(array_map('prod', $pdo->query(PSQL . ' ORDER BY p.id DESC')->fetchAll()));
$a = $_POST['action'] ?? 'save'; $id = (int)($_POST['id'] ?? 0);
if ($a === 'delete') { $pdo->prepare('DELETE FROM products WHERE id=?')->execute([$id]); ok(true); }
if ($a === 'stock') { $pdo->prepare('UPDATE products SET stock=? WHERE id=?')->execute([max(0, (int)$_POST['stock']), $id]); ok(true); }
$name = trim($_POST['name'] ?? ''); if ($name === '') fail('Name is required');
$img = trim($_POST['image'] ?? '');
if (!empty($_FILES['file']['name'])) {
  $dir = __DIR__ . '/../../uploads/'; if (!is_dir($dir)) mkdir($dir);
  $n = time() . '-' . preg_replace('/[^A-Za-z0-9._-]/', '', $_FILES['file']['name']);
  move_uploaded_file($_FILES['file']['tmp_name'], $dir . $n); $img = 'uploads/' . $n;
}
$old = ($_POST['old_price'] ?? '') !== '' ? (float)$_POST['old_price'] : null;
$f = [(int)$_POST['category_id'], $name, $_POST['description'] ?? '', (float)$_POST['price'], $old, $img, (int)$_POST['stock'], empty($_POST['featured']) ? 0 : 1];
if ($id) $pdo->prepare("UPDATE products SET category_id=?,name=?,description=?,price=?,old_price=?,image=COALESCE(NULLIF(?,''),image),stock=?,featured=? WHERE id=?")->execute([...$f, $id]);
else $pdo->prepare('INSERT INTO products (category_id,name,description,price,old_price,image,stock,featured) VALUES (?,?,?,?,?,?,?,?)')->execute($f);
ok(true);
