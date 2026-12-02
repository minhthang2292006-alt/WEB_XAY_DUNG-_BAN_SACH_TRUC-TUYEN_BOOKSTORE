
async function register(event) {
    event.preventDefault();

    const name = $("#name").val().trim();
    const email = $("#email").val().trim().toLowerCase();
    const password = $("#password").val();
    const confirmPassword = $("#confirm-password").val();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d).{6,}$/;

    if (name.length < 2) {
        BookStore.notify(
            "Họ tên phải có ít nhất 2 ký tự!",
            "error"
        );
        return;
    }

    if (!emailRegex.test(email)) {
        BookStore.notify(
            "Email không hợp lệ!",
            "error"
        );
        return;
    }

    if (!passwordRegex.test(password)) {
        BookStore.notify(
            "Mật khẩu cần ít nhất 6 ký tự, gồm chữ và số!",
            "error"
        );
        return;
    }

    if (password !== confirmPassword) {
        BookStore.notify(
            "Mật khẩu xác nhận không khớp!",
            "error"
        );
        return;
    }

    if (email === "admin@bookstore.com") {
        BookStore.notify(
            "Email này không thể đăng ký!",
            "error"
        );
        return;
    }

    try {
        const response = await fetch(
            BookStore.url("register.php"),
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name,
                    email,
                    password
                })
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            BookStore.notify(
                result.message || "Đăng ký thất bại!",
                "error"
            );
            return;
        }

        alert("Đăng ký thành công!");

        location.href = BookStore.url("pages/login.html");

    } catch (error) {
        console.error("Lỗi đăng ký:", error);

        BookStore.notify(
            "Không thể kết nối đến máy chủ!",
            "error"
        );
    }
}


// ĐĂNG NHẬP BẰNG PHP + MYSQL
async function login(event) {
    event.preventDefault();

    const email = $("#email").val().trim().toLowerCase();
    const password = $("#password").val();

    if (!email || !password) {
        BookStore.notify(
            "Vui lòng nhập email và mật khẩu!",
            "error"
        );
        return;
    }

    try {
        const response = await fetch(
            BookStore.url("login.php"),
            {
                method: "POST",
                credentials: "same-origin",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email,
                    password
                })
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            BookStore.notify(
                result.message || "Đăng nhập thất bại!",
                "error"
            );
            return;
        }

        // Lưu thông tin hiển thị của người dùng
        // Quyền truy cập API vẫn do PHP session xác thực
        BookStore.save("currentUser", result.user);

        alert("Đăng nhập thành công!");

        if (result.user.role === "admin") {
            location.href = BookStore.url(
                "admin/dashboard.html"
            );
        } else {
            location.href = BookStore.url(
                "index.html"
            );
        }

    } catch (error) {
        console.error("Lỗi đăng nhập:", error);

        BookStore.notify(
            "Không thể kết nối đến máy chủ!",
            "error"
        );
    }
}


// GẮN SỰ KIỆN CHO FORM
$(function () {
    $("#register-form").on("submit", register);
    $("#login-form").on("submit", login);
});
