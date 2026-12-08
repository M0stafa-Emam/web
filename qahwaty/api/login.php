<?php require __DIR__ . '/db.php';
$b = body();
$s = $pdo->prepare('SELECT id FROM users WHERE LOWER(email)=LOWER(?) AND password=?'); $s->execute([$b['email'] ?? '', $b['password'] ?? '']);
$u = $s->fetch();
if (!$u) fail('Wrong email or password', 401);
$_SESSION['uid'] = $u['id'];
ok(me());
