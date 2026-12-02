
const CartPage = {
    // Lấy danh sách sách trong giỏ hàng
    items() {
        return BookStore.cart().map(item => {
            const book = BookStore.books.find(
                b => Number(b.id) === Number(item.id)
            );

            if (!book) return null;

            return {
                book,
                quantity: Number(item.quantity)
            };
        }).filter(Boolean);
    },

    // Tính tổng tiền giỏ hàng
    total() {
        return this.items().reduce(
            (sum, item) =>
                sum + Number(item.book.price) * item.quantity,
            0
        );
    },

    // Hiển thị giỏ hàng
    render() {
        const container = $("#cart-items");
        if (!container.length) return;

        const items = this.items();

        if (!items.length) {
            container.html(`
                <div class="empty-state">
                    <i class="bi bi-bag-x"></i>
                    <h4>Giỏ hàng đang trống</h4>
                    <p>Hãy chọn những cuốn sách yêu thích.</p>
                    <a href="${BookStore.url("pages/books.html")}"
                       class="btn btn-primary">
                        Mua sách ngay
                    </a>
                </div>
            `);
        } else {
            container.html(items.map(({ book, quantity }) => `
                <div class="cart-item">
                    <img src="${BookStore.escape(BookStore.image(book))}"
                         alt="${BookStore.escape(book.title)}">

                    <div class="flex-grow-1">
                        <a class="fw-bold text-dark"
                           href="${BookStore.url(
                               "pages/book-detail.html?id=" + book.id
                           )}">
                            ${BookStore.escape(book.title)}
                        </a>

                        <p class="text-muted small mt-1">
                            ${BookStore.escape(book.author)}
                        </p>

                        <strong class="text-danger">
                            ${BookStore.money(book.price)}
                        </strong>

                        <div class="d-flex align-items-center
                                    justify-content-between mt-3 gap-2">

                            <div class="quantity-control">
                                <button type="button"
                                    onclick="CartPage.changeQuantity(${Number(book.id)}, -1)">
                                    <i class="bi bi-dash"></i>
                                </button>

                                <span>${quantity}</span>

                                <button type="button"
                                    onclick="CartPage.changeQuantity(${Number(book.id)}, 1)">
                                    <i class="bi bi-plus"></i>
                                </button>
                            </div>

                            <button type="button"
                                    class="btn btn-sm btn-outline-danger"
                                    onclick="CartPage.remove(${Number(book.id)})">
                                <i class="bi bi-trash"></i>
                                Xóa
                            </button>
                        </div>
                    </div>
                </div>
            `).join(""));
        }

        $("#cart-subtotal, #cart-total")
            .text(BookStore.money(this.total()));

        const checkoutButton = $("#checkout-button");

        if (checkoutButton.length) {
            checkoutButton.toggleClass("disabled", !items.length);
            checkoutButton.attr("aria-disabled", String(!items.length));
        }

        BookStore.updateCartCount();
    },

    // Tăng hoặc giảm số lượng
    changeQuantity(id, delta) {
        const cart = BookStore.cart();

        const item = cart.find(
            x => Number(x.id) === Number(id)
        );

        const book = BookStore.books.find(
            b => Number(b.id) === Number(id)
        );

        if (!item || !book) return;

        const next = Number(item.quantity) + delta;

        if (next < 1) {
            this.remove(id);
            return;
        }

        if (next > Number(book.stock)) {
            BookStore.notify(
                "Không đủ số lượng trong kho!",
                "error"
            );
            return;
        }

        item.quantity = next;

        BookStore.save(BookStore.cartKey(), cart);
        this.render();
    },

    // Xóa sách khỏi giỏ hàng
    remove(id) {
        const cart = BookStore.cart().filter(
            item => Number(item.id) !== Number(id)
        );

        BookStore.save(BookStore.cartKey(), cart);
        this.render();
    },

    // Hiển thị trang thanh toán
    checkoutPage() {
        if (!BookStore.requireLogin()) return;

        const user = BookStore.user();
        const items = this.items();

        if (!items.length) {
            location.replace(BookStore.url("pages/cart.html"));
            return;
        }

        if (user.role === "admin") {
            BookStore.notify(
                "Vui lòng dùng tài khoản khách hàng để đặt sách.",
                "error"
            );
            return;
        }

        $("#customer-name").val(user.name);
        $("#customer-email").val(user.email);

        $("#checkout-items").html(items.map(({ book, quantity }) => `
            <div class="summary-row">
                <span>
                    ${BookStore.escape(book.title)} × ${quantity}
                </span>
                <strong>
                    ${BookStore.money(
                        Number(book.price) * quantity
                    )}
                </strong>
            </div>
        `).join(""));

        $("#checkout-total").text(
            BookStore.money(this.total())
        );
    },

    // ĐẶT HÀNG BẰNG PHP + MYSQL
    async placeOrder(event) {
        event.preventDefault();

        const user = BookStore.user();

        if (!user) {
            location.href = BookStore.url("pages/login.html");
            return;
        }

        if (user.role === "admin") {
            BookStore.notify(
                "Hãy đăng nhập tài khoản khách hàng để đặt sách.",
                "error"
            );
            return;
        }

        const name = $("#customer-name").val().trim();
        const phone = $("#customer-phone").val().trim();
        const address = $("#customer-address").val().trim();

        if (name.length < 2) {
            BookStore.notify("Họ tên không hợp lệ!", "error");
            return;
        }

        if (!/^0\d{9}$/.test(phone)) {
            BookStore.notify(
                "Số điện thoại phải có 10 chữ số, bắt đầu bằng 0.",
                "error"
            );
            return;
        }

        if (address.length < 10) {
            BookStore.notify(
                "Vui lòng nhập địa chỉ giao hàng đầy đủ.",
                "error"
            );
            return;
        }

        const items = this.items();
        const cart = BookStore.cart();

        if (!items.length || items.length !== cart.length) {
            BookStore.notify(
                "Giỏ hàng có sản phẩm không hợp lệ.",
                "error"
            );
            return;
        }

        for (const { book, quantity } of items) {
            if (
                !Number.isInteger(quantity) ||
                quantity < 1 ||
                quantity > Number(book.stock)
            ) {
                BookStore.notify(
                    "Số lượng sách không hợp lệ hoặc hết hàng!",
                    "error"
                );
                return;
            }
        }

        const submitButton = $("#checkout-form button[type='submit']");

        if (submitButton.prop("disabled")) return;

        submitButton.prop("disabled", true);

        let orderCreated = false;

        try {
            // Gửi đơn hàng lên PHP
            const response = await fetch(
                BookStore.url("place_order.php"),
                {
                    method: "POST",
                    credentials: "same-origin",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        customer: name,
                        phone: phone,
                        address: address,
                        items: items.map(({ book, quantity }) => ({
                            id: Number(book.id),
                            quantity: quantity
                        }))
                    })
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                BookStore.notify(
                    result.message || "Đặt hàng thất bại!",
                    "error"
                );
                return;
            }

            // Đơn hàng đã được tạo thành công trong MySQL
            orderCreated = true;

            const orderId = result.data.order_id;
            const total = Number(result.data.total);

            // Xóa giỏ hàng sau khi đặt thành công
            BookStore.save(BookStore.cartKey(), []);
            BookStore.updateCartCount();

            // Tải tồn kho mới từ MySQL
            try {
                const booksResponse = await fetch(
                    BookStore.url("get_books.php"),
                    { cache: "no-store" }
                );

                if (booksResponse.ok) {
                    const books = await booksResponse.json();

                    if (Array.isArray(books)) {
                        BookStore.books = books;
                        BookStore.save("books", books);
                    }
                }
            } catch (refreshError) {
                console.warn(
                    "Chưa cập nhật được danh sách sách:",
                    refreshError
                );
            }

            alert(
                "Đặt hàng thành công!\n" +
                "Mã đơn hàng: #" + orderId + "\n" +
                "Tổng tiền: " + BookStore.money(total)
            );

            // Chuyển đến trang đơn hàng
            location.href = BookStore.url("pages/orders.html");

        } catch (error) {
            console.error("Lỗi đặt hàng:", error);

            BookStore.notify(
                "Không thể kết nối máy chủ hoặc phản hồi không hợp lệ!",
                "error"
            );
        } finally {
            if (!orderCreated) {
                submitButton.prop("disabled", false);
            }
        }
    }
};


// KHỞI TẠO TRANG GIỎ HÀNG VÀ THANH TOÁN
$(async function () {
    await BookStore.ready;

    if ($("#cart-items").length) {
        CartPage.render();
    }

    if ($("#checkout-form").length) {
        CartPage.checkoutPage();

        $("#checkout-form").on("submit", event => {
            CartPage.placeOrder(event);
        });
    }
});
