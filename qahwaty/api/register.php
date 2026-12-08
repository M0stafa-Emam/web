<?php require __DIR__ . '/db.php';
$b = body(); $name = trim($b['name'] ?? ''); $email = trim($b['email'] ?? ''); $pw = $b['password'] ?? '';
if (strlen($name) < 2 || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($pw) < 6) fail('Please check your name, email and password (min 6 characters)');
$c = $pdo->prepare('SELECT id FROM users WHERE LOWER(email)=LOWER(?)'); $c->execute([$email]);
if ($c->fetch()) fail('This email is already registered', 409);
$pdo->prepare('INSERT INTO users (name,email,password) VALUES (?,?,?)')->execute([$name, $email, $pw]);
$_SESSION['uid'] = $pdo->lastInsertId();
ok(me(), 201);
