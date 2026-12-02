
<?php
session_start();
header("Content-Type: application/json; charset=utf-8");

require_once "config.php";

if (
    empty($_SESSION["user_id"]) ||
    ($_SESSION["role"] ?? "") !== "admin"
) {
    http_response_code(403);

    echo json_encode([
        "success" => false,
        "message" => "Bạn không có quyền quản trị!"
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

try {
    $stmt = $conn->prepare(
        "SELECT id, user_id, customer, phone,
                address, total, status, created_at
         FROM orders
         ORDER BY id DESC"
    );

    $stmt->execute();

    $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);

    foreach ($orders as &$order) {
        $order["id"] = (int)$order["id"];
        $order["total"] = (float)$order["total"];
        $order["date"] = $order["created_at"];
    }

    unset($order);

    echo json_encode([
        "success" => true,
        "data" => $orders
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Không thể lấy dữ liệu đơn hàng!"
    ], JSON_UNESCAPED_UNICODE);
}
?>
