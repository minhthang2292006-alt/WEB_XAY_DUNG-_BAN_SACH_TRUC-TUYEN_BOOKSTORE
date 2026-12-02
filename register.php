
<?php
header("Content-Type: application/json; charset=utf-8");

require_once "config.php";

function respond($message, $success = false, $status = 400) {
    http_response_code($status);
    echo json_encode([
        "success" => $success,
        "message" => $message
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    respond("Phương thức không hợp lệ", false, 405);
}

$data = json_decode(file_get_contents("php://input"), true);

if (!is_array($data)) {
    respond("Dữ liệu không hợp lệ");
}

$name = trim($data["name"] ?? "");
$email = strtolower(trim($data["email"] ?? ""));
$password = $data["password"] ?? "";

if (mb_strlen($name) < 2) {
    respond("Họ tên phải có ít nhất 2 ký tự!");
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond("Email không hợp lệ!");
}

if (
    strlen($password) < 6 ||
    !preg_match("/[A-Za-z]/", $password) ||
    !preg_match("/[0-9]/", $password)
) {
    respond("Mật khẩu cần ít nhất 6 ký tự, gồm chữ và số!");
}

if ($email === "admin@bookstore.com") {
    respond("Email này không thể đăng ký!");
}

try {
    $stmt = $conn->prepare(
        "SELECT id FROM users WHERE email = ?"
    );
    $stmt->execute([$email]);

    if ($stmt->fetch()) {
        respond("Email đã được đăng ký!");
    }

    $hashedPassword = password_hash(
        $password,
        PASSWORD_DEFAULT
    );

    $stmt = $conn->prepare(
        "INSERT INTO users (fullname, email, password, role)
         VALUES (?, ?, ?, 'user')"
    );

    $stmt->execute([
        $name,
        $email,
        $hashedPassword
    ]);

    respond("Đăng ký thành công!", true, 201);

} catch (PDOException $e) {
    respond("Không thể đăng ký tài khoản.", false, 500);
}
?>
