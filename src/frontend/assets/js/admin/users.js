
(() => {
    "use strict";

    const {
        $,
        api,
        element,
        button,
        message,
        start
    } = window.LaptopAdmin;

    let users = [];
    let busy = false;

    // ==============================================
    // 1. HÀM TIỆN ÍCH
    // ==============================================

    function normalize(text) {
        return String(text ?? "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/đ/g, "d");
    }

    function formatDate(value) {
        const date = new Date(value);

        return Number.isNaN(date.getTime())
            ? "—"
            : date.toLocaleDateString("vi-VN", {
                timeZone: "Asia/Ho_Chi_Minh"
            });
    }

    function matchesFilter(user, filter) {
        const active =
            Number(user.is_active) === 1;

        return (
            filter === "all" ||
            (filter === "active" && active) ||
            (filter === "locked" && !active) ||
            filter === user.role
        );
    }

    // ==============================================
    // 2. HIỂN THỊ DANH SÁCH NGƯỜI DÙNG
    // ==============================================

    function render() {
        const body = $("userTable");

        body.replaceChildren();

        const query = normalize(
            $("userSearch").value.trim()
        );

        const filter =
            $("userFilter").value;

        const visible = users.filter(user => {
            const matchesText = [
                user.id,
                user.full_name,
                user.email,
                user.phone,
                user.address
            ].some(value =>
                normalize(value).includes(query)
            );

            return (
                matchesText &&
                matchesFilter(user, filter)
            );
        });

        for (const user of visible) {
            const active =
                Number(user.is_active) === 1;

            const row = element("tr");

            // ID
            row.appendChild(
                element("td", user.id)
            );

            // Họ tên
            row.appendChild(
                element("td", user.full_name)
            );

            // Email
            row.appendChild(
                element("td", user.email)
            );

            // Điện thoại
            row.appendChild(
                element("td", user.phone || "—")
            );

            // Vai trò
            row.appendChild(
                element(
                    "td",
                    user.role === "admin"
                        ? "Admin"
                        : "Khách hàng"
                )
            );

            // Tổng số đơn
            row.appendChild(
                element("td", user.order_count)
            );

            // Ngày đăng ký
            row.appendChild(
                element(
                    "td",
                    formatDate(user.created_at)
                )
            );

            // Địa chỉ
            const addressCell = element("td");

            const address = element(
                "span",
                user.address || "—",
                "user-address"
            );

            address.title = user.address || "";

            addressCell.appendChild(address);
            row.appendChild(addressCell);

            // Trạng thái tài khoản
            const statusCell = element("td");

            statusCell.appendChild(
                element(
                    "span",
                    active
                        ? "Hoạt động"
                        : "Đã khóa",
                    active
                        ? "stock-badge stock-ok"
                        : "stock-badge stock-empty"
                )
            );

            row.appendChild(statusCell);

            // Nút khóa / mở khóa
            const actionCell = element("td");

            if (user.role === "customer") {
                const action = button(
                    active
                        ? "Khóa tài khoản"
                        : "Mở khóa",

                    active
                        ? "admin-action-delete"
                        : "admin-action-edit",

                    () => toggleStatus(user)
                );

                action.disabled = busy;

                actionCell.appendChild(action);

            } else {
                actionCell.appendChild(
                    element(
                        "span",
                        "Không chỉnh sửa",
                        "stock-muted"
                    )
                );
            }

            row.appendChild(actionCell);
            body.appendChild(row);
        }

        if (visible.length === 0) {
            const row = element("tr");

            const cell = element(
                "td",
                "Không có tài khoản phù hợp."
            );

            cell.colSpan = 10;

            row.appendChild(cell);
            body.appendChild(row);
        }
    }

    // ==============================================
    // 3. TẢI DANH SÁCH NGƯỜI DÙNG
    // ==============================================

    async function load() {
        users = await api("/admin/users");

        const customers = users.filter(
            user => user.role === "customer"
        );

        $("userCount").textContent =
            customers.length;

        $("userActive").textContent =
            customers.filter(
                user => Number(user.is_active) === 1
            ).length;

        $("userLocked").textContent =
            customers.filter(
                user => Number(user.is_active) !== 1
            ).length;

        render();
    }

    // ==============================================
    // 4. KHÓA / MỞ KHÓA TÀI KHOẢN
    // ==============================================

    async function toggleStatus(user) {
        if (
            busy ||
            user.role !== "customer"
        ) {
            return;
        }

        // Trạng thái mới
        const next =
            Number(user.is_active) !== 1;

        const action = next
            ? "MỞ KHÓA"
            : "KHÓA";

        const confirmed = confirm(
            `${action} tài khoản ` +
            `${user.full_name} (${user.email})?`
        );

        if (!confirmed) return;

        busy = true;

        render();

        try {
            await api(
                `/admin/users/${user.id}/status`,
                {
                    method: "PATCH",

                    body: JSON.stringify({
                        is_active: next
                    })
                }
            );

            await load();

            message(
                "userMessage",
                `Đã ${next ? "mở khóa" : "khóa"} ` +
                `tài khoản ${user.email}.`
            );

        } catch (error) {
            message(
                "userMessage",
                error.message,
                true
            );

        } finally {
            busy = false;
            render();
        }
    }

    // ==============================================
    // 5. XỬ LÝ TÌM KIẾM VÀ BỘ LỌC
    // ==============================================

    $("userSearch").addEventListener(
        "input",
        render
    );

    $("userFilter").addEventListener(
        "change",
        render
    );

    $("userReload").addEventListener(
        "click",
        async () => {
            try {
                await load();

                message(
                    "userMessage",
                    "Đã làm mới danh sách tài khoản."
                );

            } catch (error) {
                message(
                    "userMessage",
                    error.message,
                    true
                );
            }
        }
    );

    // ==============================================
    // 6. KHỞI TẠO
    // ==============================================

    start(load);

})();
