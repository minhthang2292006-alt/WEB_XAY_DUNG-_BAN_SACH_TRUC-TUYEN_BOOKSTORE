
<?php
header("Content-Type: application/json; charset=utf-8");

require_once "config.php";

try {
    $sql = "SELECT id, title, author, category,
                   price, originalPrice, stock,
                   rating, image, description
            FROM books
            ORDER BY id ASC";

    $stmt = $conn->prepare($sql);
    $stmt->execute();

    $books = $stmt->fetchAll(PDO::FETCH_ASSOC);

    foreach ($books as &$book) {
        $book["id"] = (int)$book["id"];
        $book["price"] = (float)$book["price"];
        $book["originalPrice"] = (float)$book["originalPrice"];
        $book["stock"] = (int)$book["stock"];
        $book["rating"] = (float)$book["rating"];
    }
    unset($book);

    echo json_encode(
        $books,
        JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT
    );

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        "error" => "Không thể lấy dữ liệu sách"
    ], JSON_UNESCAPED_UNICODE);
}
?>
