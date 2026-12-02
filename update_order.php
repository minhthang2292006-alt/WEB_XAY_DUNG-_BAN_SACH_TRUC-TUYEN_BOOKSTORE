<?php
session_start();
header('Content-Type: application/json; charset=utf-8');
require_once 'config.php';

function respond($success, $message, $code = 200) {
    http_response_code($code);
    echo json_encode(['success' => $success, 'message' => $message], JSON_UNESCAPED_UNICODE);
    exit;
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(false, 'Phương thức không hợp lệ', 405);
}
if (empty($_SESSION['user_id']) || ($_SESSION['role'] ?? '') !== 'admin') {
    respond(false, 'Bạn cần đăng nhập bằng tài khoản Admin', 403);
}
$data = json_decode(file_get_contents('php://input'), true);
if (!is_array($data)) respond(false, 'Dữ liệu không hợp lệ', 400);
$id = filter_var($data['id'] ?? null, FILTER_VALIDATE_INT);
$status = $data['status'] ?? '';
$allowed = ['Chờ xác nhận', 'Đang giao', 'Hoàn thành', 'Đã hủy'];
if (!$id || $id < 1 || !in_array($status, $allowed, true)) {
    respond(false, 'Mã đơn hoặc trạng thái không hợp lệ', 400);
}
try {
    $conn->beginTransaction();
    $stmt = $conn->prepare('SELECT status FROM orders WHERE id = ? FOR UPDATE');
    $stmt->execute([$id]);
    $old = $stmt->fetchColumn();
    if ($old === false) {
        $conn->rollBack();
        respond(false, 'Không tìm thấy đơn hàng', 404);
    }
    if ($old === $status) {
        $conn->commit();
        respond(true, 'Trạng thái không thay đổi');
    }
    if (in_array($old, ['Hoàn thành', 'Đã hủy'], true)) {
        $conn->rollBack();
        respond(false, 'Đơn hàng đã kết thúc, không thể thay đổi', 409);
    }
    if ($status === 'Đã hủy') {
        $stmt = $conn->prepare('SELECT book_id, SUM(quantity) AS quantity FROM order_items WHERE order_id = ? GROUP BY book_id ORDER BY book_id');
        $stmt->execute([$id]);
        $items = $stmt->fetchAll(PDO::FETCH_ASSOC);
        if (!$items) throw new RuntimeException('Missing items');
        $restore = $conn->prepare('UPDATE books SET stock = stock + ? WHERE id = ? AND stock IS NOT NULL');
        foreach ($items as $item) {
            if ((int)$item['quantity'] < 1) throw new RuntimeException('Invalid quantity');
            $restore->execute([(int)$item['quantity'], (int)$item['book_id']]);
            if ($restore->rowCount() !== 1) throw new RuntimeException('Stock update failed');
        }
    }
    $stmt = $conn->prepare('UPDATE orders SET status = ? WHERE id = ?');
    $stmt->execute([$status, $id]);
    $conn->commit();
    respond(true, $status === 'Đã hủy' ? 'Đã hủy đơn và hoàn lại tồn kho!' : 'Đã cập nhật trạng thái đơn hàng!');
} catch (Throwable $e) {
    if ($conn->inTransaction()) $conn->rollBack();
    error_log($e->getMessage());
    respond(false, 'Không thể cập nhật đơn hàng', 500);
}
