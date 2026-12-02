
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

    let products = [];
    let busy = false;

    // ==============================================
    // 1. TIỆN ÍCH
    // ==============================================

    function normalize(text) {
        return String(text ?? "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/đ/g, "d");
    }

    function number(value) {
        return new Intl.NumberFormat("vi-VN")
            .format(Number(value));
    }

    function formatDate(value) {
        const date = new Date(value);

        return Number.isNaN(date.getTime())
            ? "—"
            : date.toLocaleString("vi-VN", {
                timeZone: "Asia/Ho_Chi_Minh"
            });
    }

    function stockState(product) {
        if (Number(product.is_active) !== 1) {
            return [
                "Ngừng bán",
                "stock-empty",
                "inactive"
            ];
        }

        const stock = Number(product.stock);

        if (stock === 0) {
            return [
                "Hết hàng",
                "stock-empty",
                "empty"
            ];
        }

        if (stock <= 5) {
            return [
                "Sắp hết",
                "stock-low",
                "low"
            ];
        }

        return [
            "Còn hàng",
            "stock-ok",
            "ok"
        ];
    }

    // ==============================================
    // 2. CẬP NHẬT FORM
    // ==============================================

    function updateMode() {
        const restock =
            $("inventoryMode").value === "restock";

        $("inventoryQuantityLabel").textContent =
            restock
                ? "Số lượng nhập thêm"
                : "Tồn kho thực tế sau kiểm kê";

        $("inventoryQuantity").min =
            restock ? "1" : "0";

        $("inventoryQuantity").max =
            restock ? "1000000" : "4294967295";
    }

    function selectProduct(product, mode) {
        $("inventoryProduct").value =
            String(product.id);

        $("inventoryMode").value = mode;

        updateMode();

        $("inventoryQuantity").value = "";
        $("inventoryNote").value = "";

        $("inventoryForm").scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

        $("inventoryQuantity").focus({
            preventScroll: true
        });
    }

    // ==============================================
    // 3. DANH SÁCH CHỌN SẢN PHẨM
    // ==============================================

    function populateSelects() {
        const select = $("inventoryProduct");
        const history = $("inventoryHistoryFilter");

        const current = select.value;
        const historyValue = history.value;

        const first = element(
            "option",
            "Chọn laptop..."
        );
        first.value = "";

        const all = element(
            "option",
            "Tất cả sản phẩm"
        );
        all.value = "";

        select.replaceChildren(first);
        history.replaceChildren(all);

        for (const product of products) {
            const option = element(
                "option",
                `#${product.id} - ${product.name}` +
                (
                    Number(product.is_active) === 1
                        ? ""
                        : " (ngừng bán)"
                )
            );

            option.value = String(product.id);
            select.appendChild(option);

            const historyOption = element(
                "option",
                `#${product.id} - ${product.name}`
            );

            historyOption.value = String(product.id);
            history.appendChild(historyOption);
        }

        if (
            products.some(p =>
                String(p.id) === current
            )
        ) {
            select.value = current;
        }

        if (
            products.some(p =>
                String(p.id) === historyValue
            )
        ) {
            history.value = historyValue;
        }
    }

    // ==============================================
    // 4. HIỂN THỊ TỒN KHO
    // ==============================================

    function renderProducts() {
        const query = normalize(
            $("inventorySearch").value.trim()
        );

        const status =
            $("inventoryStatus").value;

        const body = $("inventoryTable");

        body.replaceChildren();

        const visible = products.filter(product => {
            const matchesText = [
                product.name,
                product.brand,
                product.category_name,
                product.id
            ].some(value =>
                normalize(value).includes(query)
            );

            const matchesStatus =
                status === "all" ||
                stockState(product)[2] === status;

            return matchesText && matchesStatus;
        });

        for (const product of visible) {
            const row = element("tr");

            row.appendChild(
                element("td", product.id)
            );

            row.appendChild(
                element("td", product.name)
            );

            row.appendChild(
                element(
                    "td",
                    [
                        product.brand,
                        product.category_name
                    ].filter(Boolean).join(" / ")
                )
            );

            row.appendChild(
                element("td", number(product.stock))
            );

            const statusCell = element("td");

            const [statusName, badgeClass] =
                stockState(product);

            statusCell.appendChild(
                element(
                    "span",
                    statusName,
                    `stock-badge ${badgeClass}`
                )
            );

            row.appendChild(statusCell);

            const actionCell = element("td");
            const actions = element(
                "div",
                "",
                "admin-actions"
            );

            const restockButton = button(
                "Nhập hàng",
                "admin-action-edit",
                () => selectProduct(product, "restock")
            );

            const countButton = button(
                "Kiểm kê",
                "admin-orders-btn",
                () => selectProduct(product, "set")
            );

            restockButton.disabled = busy;
            countButton.disabled = busy;

            actions.append(
                restockButton,
                countButton
            );

            actionCell.appendChild(actions);
            row.appendChild(actionCell);

            body.appendChild(row);
        }

        if (visible.length === 0) {
            const row = element("tr");
            const cell = element(
                "td",
                "Không có laptop phù hợp."
            );

            cell.colSpan = 6;

            row.appendChild(cell);
            body.appendChild(row);
        }
    }

    // ==============================================
    // 5. HIỂN THỊ LỊCH SỬ
    // ==============================================

    async function loadHistory() {
        const id = $("inventoryHistoryFilter").value;

        const path =
            "/admin/inventory/history" +
            (
                id
                    ? `?product_id=${encodeURIComponent(id)}`
                    : ""
            );

        const rows = await api(path);
        const body = $("inventoryHistoryTable");

        body.replaceChildren();

        for (const item of rows) {
            const row = element("tr");

            row.appendChild(
                element(
                    "td",
                    formatDate(item.created_at)
                )
            );

            row.appendChild(
                element(
                    "td",
                    `#${item.product_id} - ${item.product_name}`
                )
            );

            row.appendChild(
                element(
                    "td",
                    item.movement_type === "restock"
                        ? "Nhập thêm"
                        : "Kiểm kê"
                )
            );

            const delta = Number(
                item.quantity_change
            );

            row.appendChild(
                element(
                    "td",
                    `${delta > 0 ? "+" : ""}${number(delta)}`,
                    delta >= 0
                        ? "stock-positive"
                        : "stock-negative"
                )
            );

            row.appendChild(
                element(
                    "td",
                    `${number(item.stock_before)} → ` +
                    number(item.stock_after)
                )
            );

            row.appendChild(
                element(
                    "td",
                    item.admin_name || "—"
                )
            );

            row.appendChild(
                element("td", item.note)
            );

            body.appendChild(row);
        }

        if (rows.length === 0) {
            const row = element("tr");

            const cell = element(
                "td",
                "Chưa có lịch sử nhập hoặc kiểm kê."
            );

            cell.colSpan = 7;

            row.appendChild(cell);
            body.appendChild(row);
        }
    }

    // ==============================================
    // 6. TẢI DỮ LIỆU TỒN KHO
    // ==============================================

    async function load() {
        const data = await api("/admin/inventory");

        products = data.products;

        $("statActive").textContent =
            number(data.summary.active_products);

        $("statUnits").textContent =
            number(data.summary.total_units);

        $("statLow").textContent =
            number(data.summary.low_stock);

        $("statEmpty").textContent =
            number(data.summary.out_of_stock);

        populateSelects();

        renderProducts();

        await loadHistory();
    }

    // ==============================================
    // 7. SỰ KIỆN TÌM KIẾM, LỌC
    // ==============================================

    $("inventorySearch").addEventListener(
        "input",
        renderProducts
    );

    $("inventoryStatus").addEventListener(
        "change",
        renderProducts
    );

    $("inventoryMode").addEventListener(
        "change",
        updateMode
    );

    $("inventoryHistoryFilter").addEventListener(
        "change",
        () => {
            loadHistory().catch(error => {
                message(
                    "inventoryMessage",
                    error.message,
                    true
                );
            });
        }
    );

    $("inventoryReload").addEventListener(
        "click",
        async () => {
            try {
                await load();

                message(
                    "inventoryMessage",
                    "Đã tải lại dữ liệu."
                );

            } catch (error) {
                message(
                    "inventoryMessage",
                    error.message,
                    true
                );
            }
        }
    );

    // ==============================================
    // 8. LƯU THAY ĐỔI TỒN KHO
    // ==============================================

    $("inventoryForm").addEventListener(
        "submit",
        async event => {
            event.preventDefault();

            if (
                busy ||
                !$("inventoryForm").reportValidity()
            ) {
                return;
            }

            const id = Number(
                $("inventoryProduct").value
            );

            const mode =
                $("inventoryMode").value;

            const quantity = Number(
                $("inventoryQuantity").value
            );

            const note =
                $("inventoryNote").value.trim();

            if (
                !Number.isSafeInteger(id) ||
                id <= 0 ||
                !Number.isSafeInteger(quantity) ||
                quantity < (mode === "restock" ? 1 : 0) ||
                note.length < 3
            ) {
                message(
                    "inventoryMessage",
                    "Thông tin nhập kho không hợp lệ.",
                    true
                );

                return;
            }

            busy = true;
            $("inventorySubmit").disabled = true;

            try {
                const data = await api(
                    `/admin/inventory/${id}/adjust`,
                    {
                        method: "POST",
                        body: JSON.stringify({
                            mode,
                            quantity,
                            note
                        })
                    }
                );

                message(
                    "inventoryMessage",
                    `Đã cập nhật #${id}: ` +
                    `${number(data.stock_before)} → ` +
                    `${number(data.stock_after)} máy.`
                );

                $("inventoryQuantity").value = "";
                $("inventoryNote").value = "";

                await load();

            } catch (error) {
                message(
                    "inventoryMessage",
                    error.message,
                    true
                );

            } finally {
                busy = false;
                $("inventorySubmit").disabled = false;
            }
        }
    );

    // ==============================================
    // 9. KHỞI TẠO
    // ==============================================

    updateMode();
    start(load);

})();
