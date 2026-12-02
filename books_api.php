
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

// Chỉ tài khoản admin đã xác thực trên server được phép thay đổi sách
if (
    empty($_SESSION["user_id"]) ||
    ($_SESSION["role"] ?? "") !== "admin"
) {
    respond(false, "Bạn cần đăng nhập bằng tài khoản Admin", null, 403);
}

$input = json_decode(file_get_contents("php://input"), true);

if (!is_array($input)) {
    respond(false, "Dữ liệu không hợp lệ", null, 400);
}

$action = $input["action"] ?? "";

try {
    if ($action === "delete") {
        $id = filter_var(
            $input["id"] ?? null,
            FILTER_VALIDATE_INT
        );

        if (!$id || $id < 1) {
            respond(false, "ID sách không hợp lệ", null, 400);
        }

        $stmt = $conn->prepare("DELETE FROM books WHERE id = ?");
        $stmt->execute([$id]);

        if ($stmt->rowCount() === 0) {
            respond(false, "Không tìm thấy sách", null, 404);
        }

        respond(true, "Đã xóa sách khỏi MySQL");
    }

    if (!in_array($action, ["add", "update"], true)) {
        respond(false, "Thao tác không hợp lệ", null, 400);
    }

    $book = $input["book"] ?? [];

    $title = trim($book["title"] ?? "");
    $author = trim($book["author"] ?? "");
    $category = trim($book["category"] ?? "");
    $image = trim($book["image"] ?? "");
    $description = trim($book["description"] ?? "");

    $price = filter_var(
        $book["price"] ?? null,
        FILTER_VALIDATE_FLOAT
    );
    $originalPrice = filter_var(
        $book["originalPrice"] ?? null,
        FILTER_VALIDATE_FLOAT
    );
    $stock = filter_var(
        $book["stock"] ?? null,
        FILTER_VALIDATE_INT
    );
    $rating = filter_var(
        $book["rating"] ?? null,
        FILTER_VALIDATE_FLOAT
    );

    if (
        $title === "" ||
        $author === "" ||
        $category === "" ||
        $price === false ||
        $price <= 0 ||
        $originalPrice === false ||
        $originalPrice < $price ||
        $stock === false ||
        $stock < 0 ||
        $rating === false ||
        $rating < 0 ||
        $rating > 5
    ) {
        respond(false, "Thông tin sách không hợp lệ", null, 400);
    }

    if ($action === "add") {
        if ($image === "") {
            respond(false, "Vui lòng nhập ảnh sách", null, 400);
        }

        $stmt = $conn->prepare(
            "INSERT INTO books
             (title, author, category, price, originalPrice,
              stock, rating, image, description)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
        );

        $stmt->execute([
            $title, $author, $category, $price,
            $originalPrice, $stock, $rating,
            $image, $description
        ]);

        respond(true, "Thêm sách thành công", [
            "id" => (int)$conn->lastInsertId()
        ]);
    }

    $id = filter_var(
        $input["id"] ?? null,
        FILTER_VALIDATE_INT
    );

    if (!$id || $id < 1) {
        respond(false, "ID sách không hợp lệ", null, 400);
    }

    $stmt = $conn->prepare(
        "UPDATE books SET
            title = ?,
            author = ?,
            category = ?,
            price = ?,
            originalPrice = ?,
            stock = ?,
            rating = ?,
            image = ?,
            description = ?
         WHERE id = ?"
    );

    $stmt->execute([
        $title, $author, $category, $price,
        $originalPrice, $stock, $rating,
        $image, $description, $id
    ]);

    respond(true, "Cập nhật sách thành công");

} catch (PDOException $e) {
    respond(false, "Lỗi xử lý dữ liệu MySQL", null, 500);
}
?>
