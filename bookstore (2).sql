-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Máy chủ: 127.0.0.1
-- Thời gian đã tạo: Th12 01, 2026 lúc 05:00 PM
-- Phiên bản máy phục vụ: 10.11.16-MariaDB
-- Phiên bản PHP: 8.4.27

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Cơ sở dữ liệu: `bookstore`
--

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `books`
--

CREATE TABLE `books` (
  `id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL,
  `author` varchar(150) NOT NULL,
  `category` varchar(100) DEFAULT NULL,
  `price` decimal(12,2) NOT NULL,
  `originalPrice` decimal(12,2) DEFAULT NULL,
  `stock` int(11) DEFAULT 0,
  `rating` decimal(2,1) DEFAULT NULL,
  `image` varchar(255) DEFAULT NULL,
  `description` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `books`
--

INSERT INTO `books` (`id`, `title`, `author`, `category`, `price`, `originalPrice`, `stock`, `rating`, `image`, `description`) VALUES
(1, 'Đắc Nhân Tâm', 'Dale Carnegie', 'Kỹ năng sống', 86000.00, 120000.00, 30, 4.9, 'dac-nhan-tam.jpg', 'Cuốn sách kinh điển về nghệ thuật giao tiếp.'),
(2, 'Nhà Giả Kim', 'Paulo Coelho', 'Tiểu thuyết', 79000.00, 110000.00, 25, 4.8, 'nha-gia-kim.jpg', 'Hành trình theo đuổi ước mơ và khám phá bản thân.'),
(3, 'Tôi Thấy Hoa Vàng Trên Cỏ Xanh', 'Nguyễn Nhật Ánh', 'Văn học', 110000.00, 145000.00, 18, 4.9, 'hoa-vang.jpg', 'Câu chuyện tuổi thơ trong trẻo và cảm động.'),
(4, 'Atomic Habits', 'James Clear', 'Kỹ năng sống', 155000.00, 198000.00, 22, 4.9, 'atomic-habits.jpg', 'Phương pháp xây dựng thói quen tốt mỗi ngày.'),
(5, 'Mắt Biếc', 'Nguyễn Nhật Ánh', 'Văn học', 105000.00, 135000.00, 19, 4.8, 'mat-biec.jpg', 'Một câu chuyện tình yêu đầy cảm xúc.'),
(6, 'Tuổi Trẻ Đáng Giá Bao Nhiêu', 'Rosie Nguyễn', 'Kỹ năng sống', 95000.00, 125000.00, 35, 4.7, 'tuoi-tre.jpg', 'Những chia sẻ về học tập, trải nghiệm và phát triển bản thân.'),
(7, 'Tư Duy Nhanh Và Chậm', 'Daniel Kahneman', 'Tâm lý học', 189000.00, 249000.00, 13, 4.8, 'tu-duy.jpg', 'Khám phá cách con người suy nghĩ và đưa ra quyết định.'),
(8, 'Dế Mèn Phiêu Lưu Ký', 'Tô Hoài', 'Thiếu nhi', 68000.00, 90000.00, 40, 4.9, 'de-men.jpg', 'Những chuyến phiêu lưu thú vị của Dế Mèn.'),
(9, 'Không Gia Đình', 'Hector Malot', 'Tiểu thuyết', 145000.00, 185000.00, 16, 4.8, 'khong-gia-dinh.jpg', 'Hành trình trưởng thành đầy thử thách của Rémi.'),
(10, 'Sapiens: Lược Sử Loài Người', 'Yuval Noah Harari', 'Khoa học', 215000.00, 299000.00, 12, 4.8, 'sapiens.jpg', 'Lịch sử phát triển của loài người.'),
(11, 'Đi Tìm Lẽ Sống', 'Viktor E. Frankl', 'Tâm lý học', 89000.00, 119000.00, 23, 4.9, 'di-tim-le-song.jpg', 'Những suy ngẫm sâu sắc về ý nghĩa cuộc sống.'),
(13, 'Cây Cam Ngọt Của Tôi', 'José Mauro de Vasconcelos', 'Văn học', 95000.00, 135000.00, 30, 4.9, 'https://placehold.co/300x450/png?text=Cay+Cam+Ngot', 'Câu chuyện cảm động về tuổi thơ của cậu bé Zezé, tình yêu thương gia đình và hành trình trưởng thành.');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `orders`
--

CREATE TABLE `orders` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `customer` varchar(100) NOT NULL,
  `phone` varchar(20) NOT NULL,
  `address` text NOT NULL,
  `total` decimal(12,2) NOT NULL,
  `status` varchar(30) NOT NULL DEFAULT 'Chờ xác nhận',
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `orders`
--

INSERT INTO `orders` (`id`, `user_id`, `customer`, `phone`, `address`, `total`, `status`, `created_at`) VALUES
(3, 2, 'Nguyễn Minh Thắng', '0385581728', '02 võ oanh phường thạnh mỹ tây', 86000.00, 'Đã hủy', '2026-12-01 15:10:40');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `order_items`
--

CREATE TABLE `order_items` (
  `id` int(11) NOT NULL,
  `order_id` int(11) NOT NULL,
  `book_id` int(11) NOT NULL,
  `quantity` int(11) NOT NULL,
  `price` decimal(12,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `order_items`
--

INSERT INTO `order_items` (`id`, `order_id`, `book_id`, `quantity`, `price`) VALUES
(4, 3, 1, 1, 86000.00);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `fullname` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password` varchar(255) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `role` varchar(20) NOT NULL DEFAULT 'user',
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `users`
--

INSERT INTO `users` (`id`, `fullname`, `email`, `password`, `phone`, `role`, `created_at`) VALUES
(1, 'Nguyễn Minh Thắng', 'minhthang2292006@gmail.com', '$2y$12$ZsOTgKIEH15M2JMkQiS2Z.CP1c/G6aCmBcmdrZDJKe7QB8H6aSDhi', NULL, 'admin', '2026-11-18 12:39:18'),
(2, 'Nguyễn Minh Thắng', 'minhthang22092006@gmail.com', '$2y$12$Y8yCjkxejH7MoMLM2D.qpeRW9X.RhMUuptsT/i7DW2QOkroy4zd8G', NULL, 'user', '2026-11-18 13:05:52'),
(3, 'Administrator 2', 'admin@bookstore.com', '$2y$12$lHf1FTtC5RcFqPQ/w4VjMuGQ3uFqlxXVTaOvZJOnbfOq90WqZIzW6', NULL, 'admin', '2026-12-01 11:50:04');

--
-- Chỉ mục cho các bảng đã đổ
--

--
-- Chỉ mục cho bảng `books`
--
ALTER TABLE `books`
  ADD PRIMARY KEY (`id`);

--
-- Chỉ mục cho bảng `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);

--
-- Chỉ mục cho bảng `order_items`
--
ALTER TABLE `order_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `order_id` (`order_id`),
  ADD KEY `book_id` (`book_id`);

--
-- Chỉ mục cho bảng `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT cho các bảng đã đổ
--

--
-- AUTO_INCREMENT cho bảng `books`
--
ALTER TABLE `books`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- AUTO_INCREMENT cho bảng `orders`
--
ALTER TABLE `orders`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT cho bảng `order_items`
--
ALTER TABLE `order_items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT cho bảng `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- Ràng buộc đối với các bảng kết xuất
--

--
-- Ràng buộc cho bảng `orders`
--
ALTER TABLE `orders`
  ADD CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Ràng buộc cho bảng `order_items`
--
ALTER TABLE `order_items`
  ADD CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `order_items_ibfk_2` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
