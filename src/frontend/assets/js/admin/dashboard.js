
/* Tổng quan kinh doanh và thống kê sản phẩm */
(() => {
    const { $, api, element, message, start } = window.LaptopAdmin;

    function renderOverview(data) {
        const overview = data.overview || {};

        $("totalOrders").textContent =
            Number(overview.total_orders || 0).toLocaleString("vi-VN");

        $("pendingOrders").textContent =
            Number(overview.pending_orders || 0).toLocaleString("vi-VN");

        $("preorderOrders").textContent =
            Number(overview.preorder_orders || 0).toLocaleString("vi-VN");
    }

    function renderProductTable(tbodyId, products, countKey, emptyMessage) {
        const tbody = $(tbodyId);
        tbody.replaceChildren();

        if (!products || products.length === 0) {
            const row = element("tr");
            const cell = element("td", emptyMessage);
            cell.colSpan = 4;
            row.append(cell);
            tbody.append(row);
            return;
        }

        products.forEach((product, index) => {
            const row = element("tr");

            row.append(
                element("td", index + 1),
                element("td", product.name || "Sản phẩm không tên"),
                element("td", product.brand || "Chưa phân loại"),
                element(
                    "td",
                    Number(product[countKey] || 0).toLocaleString("vi-VN")
                )
            );

            tbody.append(row);
        });
    }

    async function loadDashboard() {
    const refreshButton = $("refreshDashboard");

    if (refreshButton) {
        refreshButton.disabled = true;
        refreshButton.textContent = "⏳ Đang cập nhật...";
    }

    message("dashboardMessage", "Đang tải dữ liệu tổng quan...");

    try {
        const data = await api("/admin/dashboard");

        renderOverview(data);

        renderProductTable(
            "bestSellingBody",
            data.best_selling_products,
            "sold_quantity",
            "Chưa có dữ liệu sản phẩm bán chạy."
        );

        renderProductTable(
            "favoriteProductsBody",
            data.favorite_products,
            "favorite_count",
            "Chưa có sản phẩm được yêu thích."
        );

        message("dashboardMessage", "Đã cập nhật dữ liệu tổng quan.");
    } catch (error) {
        message(
            "dashboardMessage",
            "Không thể tải dữ liệu Dashboard: " + error.message,
            true
        );
    } finally {
        if (refreshButton) {
            refreshButton.disabled = false;
            refreshButton.textContent = "🔄 Cập nhật dữ liệu";
        }
    }
}
$("refreshDashboard").addEventListener("click", loadDashboard);
    start(loadDashboard);
})();