
<?php
session_start();
header("Content-Type: application/json; charset=utf-8");
require_once "config.php";

function respond($success, $message, $data = null, $status = 200) {
    http_response_code($status);
    echo json_encode([
        "success" => $success,
        "message" => $message,
        "data" => $data
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    respond(false, "Phương thức không hợp lệ", null, 405);
}

if (empty($_SESSION["user_id"])) {
    respond(false, "Vui lòng đăng nhập!", null, 401);
}

if (($_SESSION["role"] ?? "") === "admin") {
    respond(false, "Admin không thể đặt hàng!", null, 403);
}

$data = json_decode(file_get_contents("php://input"), true);

if (!is_array($data)) {
    respond(false, "Dữ liệu không hợp lệ", null, 400);
}

$name = trim($data["customer"] ?? "");
$phone = trim($data["phone"] ?? "");
$address = trim($data["address"] ?? "");
$items = $data["items"] ?? [];

if (
    mb_strlen($name) < 2 ||
    !preg_match('/^0[0-9]{9}$/', $phone) ||
    mb_strlen($address) < 10 ||
    !is_array($items) ||
    count($items) === 0
) {
    respond(false, "Thông tin đặt hàng không hợp lệ", null, 400);
}

try {
    $conn->beginTransaction();

    $total = 0;
    $orderItems = [];
    $seen = [];

    foreach ($items as $item) {
        $bookId = filter_var(
            $item["id"] ?? null,
            FILTER_VALIDATE_INT
        );

        $quantity = filter_var(
            $item["quantity"] ?? null,
            FILTER_VALIDATE_INT
        );

        if (
            !$bookId ||
            !$quantity ||
            $bookId < 1 ||
            $quantity < 1 ||
            isset($seen[$bookId])
        ) {
            throw new Exception("Sản phẩm hoặc số lượng không hợp lệ");
        }

        $seen[$bookId] = true;

        $stmt = $conn->prepare(
            "SELECT id, title, price, stock
             FROM books WHERE id = ? FOR UPDATE"
        );
        $stmt->execute([$bookId]);
        $book = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$book || $quantity > (int)$book["stock"]) {
            throw new Exception("Sách đã hết hoặc không đủ tồn kho");
        }

        $price = (float)$book["price"];
        $total += $price * $quantity;

        $orderItems[] = [
            "book_id" => $bookId,
            "quantity" => $quantity,
            "price" => $price
        ];
    }

    $stmt = $conn->prepare(
        "INSERT INTO orders
         (user_id, customer, phone, address, total, status)
         VALUES (?, ?, ?, ?, ?, 'Chờ xác nhận')"
    );

    $stmt->execute([
        $_SESSION["user_id"],
        $name,
        $phone,
        $address,
        $total
    ]);

    $orderId = (int)$conn->lastInsertId();

    $insertItem = $conn->prepare(
        "INSERT INTO order_items
         (order_id, book_id, quantity, price)
         VALUES (?, ?, ?, ?)"
    );

    $updateStock = $conn->prepare(
        "UPDATE books SET stock = stock - ? WHERE id = ?"
    );

    foreach ($orderItems as $item) {
        $insertItem->execute([
            $orderId,
            $item["book_id"],
            $item["quantity"],
            $item["price"]
        ]);

        $updateStock->execute([
            $item["quantity"],
            $item["book_id"]
        ]);
    }

    $conn->commit();

    respond(true, "Đặt hàng thành công!", [
        "order_id" => $orderId,
        "total" => $total
    ]);

} catch (Throwable $e) {
    if ($conn->inTransaction()) {
        $conn->rollBack();
    }

    if ($e instanceof PDOException) {
        respond(false, "Không thể lưu đơn hàng vào MySQL", null, 500);
    }

    respond(false, $e->getMessage(), null, 400);
}
?>
