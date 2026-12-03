
(() => {
    "use strict";

    const {
        $,
        api,
        element,
        message,
        start
    } = window.LaptopAdmin;

    let requests = [];

    // ==========================================
    // ĐỊNH DẠNG NGÀY
    // ==========================================

    function formatDate(value) {
        const date = new Date(value);

        return Number.isNaN(date.getTime())
            ? "—"
            : date.toLocaleString("vi-VN", {
                timeZone: "Asia/Ho_Chi_Minh"
            });
    }

    // ==========================================
    // HIỂN THỊ DANH SÁCH YÊU CẦU
    // ==========================================

    function render() {
        const tbody = $("sourcingTable");

        tbody.replaceChildren();

        for (const item of requests) {
            const row = element("tr");

            row.appendChild(
                element("td", item.id)
            );

            row.appendChild(
                element(
                    "td",
                    `${item.full_name}\n${item.email}`
                )
            );

            row.appendChild(
                element("td", item.model_name)
            );

            row.appendChild(
                element(
                    "td",
                    item.customer_note || "—"
                )
            );

            // Nguồn do khách gửi
            const sourceCell = document.createElement("td");

            if (item.source_url) {
                try {
                    const url = new URL(item.source_url);

                    if (url.protocol === "https:") {
                        const link = element(
                            "a",
                            "Xem nguồn tham khảo"
                        );

                        link.href = url.href;
                        link.target = "_blank";
                        link.rel = "noopener noreferrer";

                        sourceCell.appendChild(link);
                    }
                } catch {
                    // Bỏ qua link không hợp lệ
                }
            }

            if (!sourceCell.childNodes.length) {
                sourceCell.textContent = "—";
            }

            row.appendChild(sourceCell);

            row.appendChild(
                element(
                    "td",
                    formatDate(item.created_at)
                )
            );

            // Chọn trạng thái
            const statusCell = document.createElement("td");
            const select = document.createElement("select");

            const states = [
                ["pending", "Chờ xử lý"],
                ["reviewing", "Đang xem xét"],
                ["approved", "Đồng ý xem xét nhập"],
                ["rejected", "Từ chối"],
                ["completed", "Đã hoàn thành"]
            ];

            for (const [value, label] of states) {
                const option = element("option", label);
                option.value = value;
                select.appendChild(option);
            }

            select.value = item.status;
            statusCell.appendChild(select);

            row.appendChild(statusCell);

            // Ghi chú của Admin
            const noteCell = document.createElement("td");
            const textarea = document.createElement("textarea");

            textarea.maxLength = 1000;
            textarea.placeholder = "Ghi chú xử lý...";
            textarea.value = item.admin_note || "";

            noteCell.appendChild(textarea);
            row.appendChild(noteCell);

            // Nút lưu
            const actionCell = document.createElement("td");
            const saveButton = document.createElement("button");

            saveButton.type = "button";
            saveButton.textContent = "Lưu";

            saveButton.addEventListener("click", async () => {
                saveButton.disabled = true;

                try {
                    await api(
                        `/sourcing-requests/admin/${item.id}`,
                        {
                            method: "PATCH",
                            body: JSON.stringify({
                                status: select.value,
                                admin_note: textarea.value
                            })
                        }
                    );

                    message(
                        "sourcingMessage",
                        `Đã cập nhật yêu cầu #${item.id}.`
                    );

                    await load();

                } catch (error) {
                    message(
                        "sourcingMessage",
                        error.message,
                        true
                    );

                    saveButton.disabled = false;
                }
            });

            actionCell.appendChild(saveButton);
            row.appendChild(actionCell);

            tbody.appendChild(row);
        }

        if (requests.length === 0) {
            const row = element("tr");

            const cell = element(
                "td",
                "Chưa có yêu cầu nhập laptop."
            );

            cell.colSpan = 9;

            row.appendChild(cell);
            tbody.appendChild(row);
        }
    }

    // ==========================================
    // LẤY DỮ LIỆU TỪ BACKEND
    // ==========================================

    async function load() {
        const data = await api(
            "/sourcing-requests/admin"
        );

        if (!Array.isArray(data)) {
            throw new Error(
                "Danh sách yêu cầu không hợp lệ"
            );
        }

        requests = data;
        render();
    }

    $("sourcingReload").addEventListener(
        "click",
        () => {
            load().catch(error => {
                message(
                    "sourcingMessage",
                    error.message,
                    true
                );
            });
        }
    );

    start(load);

})();