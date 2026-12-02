<?php
session_start();
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, private');

function reply($success, $message, $code = 200, $extra = []) {
    http_response_code($code);
    echo json_encode(array_merge(['success' => $success, 'message' => $message], $extra), JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    reply(false, 'Phương thức không hợp lệ', 405);
}
$userId = (int)($_SESSION['user_id'] ?? 0);
if ($userId <= 0) {
    reply(false, 'Vui lòng đăng nhập lại!', 401);
}
if (($_SESSION['role'] ?? '') !== 'user') {
    reply(false, 'Chỉ khách hàng được sử dụng chức năng này!', 403);
}
session_write_close();
require_once 'config.php';

try {
    $stmt = $conn->prepare(
        'SELECT o.id AS order_id, o.total, o.status, o.created_at,
                i.id AS item_id, i.book_id, i.quantity, i.price, b.title
         FROM orders o
         LEFT JOIN order_items i ON i.order_id = o.id
         LEFT JOIN books b ON b.id = i.book_id
         WHERE o.user_id = ?
         ORDER BY o.id DESC, i.id ASC'
    );
    $stmt->execute([$userId]);
    $orders = [];
    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        $id = (int)$row['order_id'];
        if (!isset($orders[$id])) {
            $orders[$id] = [
                'id' => $id,
                'total' => (float)$row['total'],
                'status' => $row['status'],
                'date' => $row['created_at'],
                'items' => []
            ];
        }
        if ($row['item_id'] !== null) {
            $orders[$id]['items'][] = [
                'id' => (int)$row['book_id'],
                'title' => $row['title'] ?? 'Sách không còn tồn tại',
                'quantity' => (int)$row['quantity'],
                'price' => (float)$row['price']
            ];
        }
    }
    reply(true, 'Đã tải đơn hàng', 200, ['user_id' => $userId, 'data' => array_values($orders)]);
} catch (Throwable $e) {
    error_log($e->getMessage());
    reply(false, 'Không thể tải lịch sử đơn hàng!', 500);
}
