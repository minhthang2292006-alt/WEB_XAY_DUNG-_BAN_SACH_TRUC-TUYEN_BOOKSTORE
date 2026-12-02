
const Admin = {
    statuses: [
        "Chờ xác nhận",
        "Đang giao",
        "Hoàn thành",
        "Đã hủy"
    ],

    sidebar(active) {
        const link = (path, icon, label, page) => `
            <a href="${BookStore.url(path)}"
               class="${active === page ? "active" : ""}">
                <i class="bi bi-${icon}"></i>
                ${label}
            </a>
        `;

        return `
            <aside class="admin-sidebar">
                <div>
                    <h6>QUẢN LÝ CỬA HÀNG</h6>

                    ${link(
                        "admin/dashboard.html",
                        "grid",
                        "Tổng quan",
                        "dashboard"
                    )}

                    ${link(
                        "admin/products.html",
                        "book",
                        "Quản lý sách",
                        "products"
                    )}

                    ${link(
                        "admin/orders.html",
                        "receipt",
                        "Đơn hàng",
                        "orders"
                    )}

                    ${link(
                        "admin/buyback.html",
                        "arrow-left-right",
                        "Quản lý thu mua",
                        "buyback"
                    )}

                    ${link(
                        "index.html",
                        "house",
                        "Về trang chủ",
                        "home"
                    )}
                </div>
            </aside>
        `;
    },

    init() {
        if (!BookStore.requireAdmin()) return;

        const page = $("main").data("page");

        $("#admin-sidebar").html(this.sidebar(page));

        if (page === "dashboard") this.dashboard();
        if (page === "products") this.products();
        if (page === "orders") this.renderOrders();
    },

    async dashboard() {
        let orders;
        try {
            await this.refreshBooks();
            orders = await this.fetchOrders();
        } catch (error) {
            BookStore.notify(error.message, "error");
            return;
        }
        const books = BookStore.books;

        const revenue = orders
            .filter(o => o.status === "Hoàn thành")
            .reduce((sum, o) => sum + Number(o.total), 0);

        $("#stat-books").text(books.length);
        $("#stat-orders").text(orders.length);
        $("#stat-customers").text(
            "—"
        );
        $("#stat-revenue").text(BookStore.money(revenue));

        const recent = orders.slice(0, 5);

        $("#recent-orders").html(recent.map(order => `
            <tr>
                <td>#${order.id}</td>
                <td>${BookStore.escape(order.customer)}</td>
                <td>${BookStore.money(order.total)}</td>
                <td>${BookStore.escape(order.status)}</td>
            </tr>
        `).join("") || `
            <tr>
                <td colspan="4" class="text-center">
                    Chưa có đơn hàng
                </td>
            </tr>
        `);

        const counts = this.statuses.map(status =>
            orders.filter(o => o.status === status).length
        );

        if (
            typeof Chart !== "undefined" &&
            document.getElementById("orders-chart")
        ) {
            new Chart(
                document.getElementById("orders-chart"),
                {
                    type: "doughnut",
                    data: {
                        labels: this.statuses,
                        datasets: [{
                            data: counts,
                            backgroundColor: [
                                "#f59e0b",
                                "#2563eb",
                                "#16a34a",
                                "#ef4444"
                            ]
                        }]
                    },
                    options: {
                        responsive: true,
                        plugins: {
                            legend: {
                                position: "bottom"
                            }
                        }
                    }
                }
            );
        }
    },

    async products() {
        try {
            await this.refreshBooks();
            this.renderProducts();
        } catch (error) {
            BookStore.notify(error.message, "error");
        }

        $("#product-form").on("submit", event => {
            event.preventDefault();
            this.saveProduct();
        });

        $("#reset-product").on("click", () => {
            $("#product-form")[0].reset();
            $("#product-id").val("");
            $("#product-modal-title").text("Thêm sách mới");
        });
    },

    renderProducts() {
        const keyword = ($("#admin-search").val() || "")
            .toLocaleLowerCase("vi-VN");

        const books = BookStore.books.filter(book =>
            book.title.toLocaleLowerCase("vi-VN")
                .includes(keyword)
        );

        $("#admin-products").html(books.map(book => `
            <tr>
                <td>#${book.id}</td>

                <td>
                    <div class="d-flex align-items-center gap-3">
                        <img src="${BookStore.escape(BookStore.image(book))}"
                             class="table-book-image"
                             alt="${BookStore.escape(book.title)}">

                        <div>
                            <strong>
                                ${BookStore.escape(book.title)}
                            </strong>

                            <div class="text-muted small">
                                ${BookStore.escape(book.author)}
                            </div>
                        </div>
                    </div>
                </td>

                <td>${BookStore.escape(book.category)}</td>
                <td>${BookStore.money(book.price)}</td>
                <td>${book.stock}</td>

                <td>
                    <button class="btn btn-sm btn-outline-primary"
                        onclick="Admin.editProduct(${book.id})">
                        <i class="bi bi-pencil"></i>
                    </button>

                    <button class="btn btn-sm btn-outline-danger"
                        onclick="Admin.deleteProduct(${book.id})">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            </tr>
        `).join("") || `
            <tr>
                <td colspan="6" class="text-center">
                    Không có sản phẩm
                </td>
            </tr>
        `);
    },

    editProduct(id) {
        const book = BookStore.books.find(b => Number(b.id) === Number(id));
        if (!book) return;

        $("#product-id").val(book.id);
        $("#product-title").val(book.title);
        $("#product-author").val(book.author);
        $("#product-category").val(book.category);
        $("#product-price").val(book.price);
        $("#product-original-price").val(book.originalPrice);
        $("#product-stock").val(book.stock);
        $("#product-rating").val(book.rating);
        $("#product-image").val(
            String(book.image || "").startsWith("data:image/")
                ? ""
                : book.image
        );
        $("#product-description").val(book.description);

        $("#product-modal-title").text("Chỉnh sửa sách");

        bootstrap.Modal.getOrCreateInstance(
            document.getElementById("productModal")
        ).show();
    },

    
async saveProduct() {
    const id = Number($("#product-id").val());

    const data = {
        title: $("#product-title").val().trim(),
        author: $("#product-author").val().trim(),
        category: $("#product-category").val().trim(),
        price: Number($("#product-price").val()),
        originalPrice: Number($("#product-original-price").val()),
        stock: Number($("#product-stock").val()),
        rating: Number($("#product-rating").val()),
        image: $("#product-image").val().trim(),
        description: $("#product-description").val().trim()
    };

    if (
        !data.title ||
        !data.author ||
        !data.category ||
        !Number.isFinite(data.price) ||
        data.price <= 0 ||
        !Number.isFinite(data.originalPrice) ||
        data.originalPrice < data.price ||
        !Number.isInteger(data.stock) ||
        data.stock < 0 ||
        !Number.isFinite(data.rating) ||
        data.rating < 0 ||
        data.rating > 5
    ) {
        BookStore.notify("Thông tin sách không hợp lệ!", "error");
        return;
    }

    if (id && !data.image) {
        const oldBook = BookStore.books.find(b => Number(b.id) === id);
        if (oldBook) data.image = oldBook.image || "";
    }

    if (!id && !data.image) {
        BookStore.notify("Vui lòng nhập ảnh sách!", "error");
        return;
    }

    try {
        const response = await fetch(BookStore.url("books_api.php"), {
            method: "POST",
            credentials: "same-origin",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                action: id ? "update" : "add",
                id,
                book: data
            })
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            BookStore.notify(result.message || "Lưu sách thất bại!", "error");
            return;
        }

        // Tải lại dữ liệu trực tiếp từ MySQL
        const booksResponse = await fetch(
            BookStore.url("get_books.php"),
            { cache: "no-store" }
        );

        if (!booksResponse.ok) {
            throw new Error("Không thể tải lại danh sách sách");
        }

        BookStore.books = await booksResponse.json();
        BookStore.save("books", BookStore.books);

        this.renderProducts();

        bootstrap.Modal.getInstance(
            document.getElementById("productModal")
        ).hide();

        BookStore.notify(result.message);

    } catch (error) {
        console.error(error);
        BookStore.notify("Có lỗi khi kết nối máy chủ!", "error");
    }
},


async deleteProduct(id) {
    if (!confirm("Bạn chắc chắn muốn xóa sách này?")) {
        return;
    }

    try {
        const response = await fetch(BookStore.url("books_api.php"), {
            method: "POST",
            credentials: "same-origin",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                action: "delete",
                id
            })
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            BookStore.notify(result.message || "Xóa sách thất bại!", "error");
            return;
        }

        const booksResponse = await fetch(
            BookStore.url("get_books.php"),
            { cache: "no-store" }
        );

        if (!booksResponse.ok) {
            throw new Error("Không thể tải lại danh sách sách");
        }

        BookStore.books = await booksResponse.json();
        BookStore.save("books", BookStore.books);

        this.renderProducts();
        BookStore.notify("Đã xóa sách khỏi MySQL!");

    } catch (error) {
        console.error(error);
        BookStore.notify("Có lỗi khi kết nối máy chủ!", "error");
    }
},

    async refreshBooks() {
        const response = await fetch(BookStore.url("get_books.php"), {
            cache: "no-store", credentials: "same-origin"
        });
        const books = await response.json();
        if (!response.ok || !Array.isArray(books)) {
            throw new Error("Không thể tải sách từ MySQL!");
        }
        BookStore.books = books;
        BookStore.save("books", books);
    },

    async fetchOrders() {
        const response = await fetch(BookStore.url("get_orders.php"), {
            cache: "no-store", credentials: "same-origin"
        });
        const result = await response.json();
        if (!response.ok || !result.success || !Array.isArray(result.data)) {
            throw new Error(result.message || "Không thể tải đơn hàng!");
        }
        return result.data;
    },

    orders() {
        return this.renderOrders();
    },

    async renderOrders() {
        const container = $("#admin-orders");
        if (!container.length) {
            console.error("Không tìm thấy #admin-orders trong orders.html");
            BookStore.notify("Thiếu vùng hiển thị #admin-orders", "error");
            return;
        }
        container.html('<tr><td colspan="6" class="text-center">Đang tải đơn hàng...</td></tr>');
        try {
            const orders = await this.fetchOrders();
            container.html(orders.map(order => {
                const statusClass = {
                    "Chờ xác nhận": "status-pending",
                    "Đang giao": "status-shipping",
                    "Hoàn thành": "status-completed",
                    "Đã hủy": "status-cancelled"
                }[order.status] || "status-pending";
                const terminal = ["Hoàn thành", "Đã hủy"].includes(order.status);
                return `
                    <tr>
                        <td><strong>#${Number(order.id)}</strong></td>
                        <td>${BookStore.escape(order.customer)}
                            <div class="text-muted small">${BookStore.escape(order.phone)}</div>
                        </td>
                        <td>${BookStore.escape(order.date || order.created_at)}</td>
                        <td>${BookStore.money(order.total)}</td>
                        <td><span class="status-badge ${statusClass}">${BookStore.escape(order.status)}</span></td>
                        <td><select class="form-select form-select-sm"
                            ${terminal ? "disabled" : ""}
                            onchange="Admin.changeStatus(${Number(order.id)}, this.value)">
                            ${this.statuses.map(status => `<option value="${status}" ${status === order.status ? "selected" : ""}>${status}</option>`).join("")}
                        </select></td>
                    </tr>`;
            }).join("") || '<tr><td colspan="6" class="text-center">Chưa có đơn hàng</td></tr>');
        } catch (error) {
            container.html(`<tr><td colspan="6" class="text-center text-danger">${BookStore.escape(error.message)}</td></tr>`);
        }
    },

    updatingStatus: false,

    async changeStatus(id, status) {
        if (this.updatingStatus || !this.statuses.includes(status)) return;
        if (status === "Đã hủy" && !confirm("Hủy đơn hàng và hoàn lại tồn kho?")) {
            await this.renderOrders();
            return;
        }
        this.updatingStatus = true;
        $("#admin-orders select").prop("disabled", true);
        try {
            const response = await fetch(BookStore.url("update_order.php"), {
                method: "POST",
                credentials: "same-origin",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id, status })
            });
            const result = await response.json();
            if (!response.ok || !result.success) {
                throw new Error(result.message || "Không thể cập nhật đơn hàng!");
            }
            BookStore.notify(result.message);
            try { await this.refreshBooks(); }
            catch (error) { console.warn(error); }
        } catch (error) {
            BookStore.notify(error.message, "error");
        } finally {
            await this.renderOrders();
            this.updatingStatus = false;
        }
    }
};

$(async function () {
    await BookStore.ready;

    console.info("BOOKSTORE Admin fix v3 loaded");
    Admin.init();

    $("#admin-search").on("input", () => {
        Admin.renderProducts();
    });
}); 