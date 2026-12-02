
(() => {
    "use strict";

    const {
        $,
        api,
        element,
        money,
        message,
        start
    } = window.LaptopAdmin;

    let products = [];

    // ============================================
    // 1. CHUẨN HÓA TỪ KHÓA
    // ============================================

    function normalize(value) {
        return String(value ?? "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/đ/g, "d")
            .trim();
    }

    // ============================================
    // 2. TẠO Ô CHỌN CHẾ ĐỘ
    // ============================================

    function createModeSelect(product, section) {
        const select = document.createElement("select");
        select.className = "showcase-select";

        const isFeatured = section === "featured";

        const modes = isFeatured
            ? [
                ["auto", "Tự động theo tim"],
                ["pin", "⭐ Ghim nổi bật"],
                ["hide", "Ẩn khỏi nổi bật"]
            ]
            : [
                ["auto", "Hiển thị tự động"],
                ["hide", "Ẩn khỏi bán chạy"]
            ];

        for (const [value, label] of modes) {
            const option = element("option", label);
            option.value = value;
            select.appendChild(option);
        }

        const currentMode = isFeatured
            ? product.featured_mode
            : product.bestseller_mode;

        select.value = currentMode || "auto";

        // Chưa có đơn mua thành công thì không
        // được đưa vào danh sách bán chạy.
        if (
            !isFeatured &&
            Number(product.sold_quantity) === 0
        ) {
            select.disabled = true;
            select.title =
                "Chưa có đơn giao và thanh toán thành công";
        }

        select.addEventListener("change", async () => {
            const previousMode = currentMode;
            const newMode = select.value;

            if (newMode === "hide") {
                const confirmed = confirm(
                    `Ẩn sản phẩm "${product.name}" ` +
                    `khỏi khu vực ${
                        isFeatured ? "nổi bật" : "bán chạy"
                    }?`
                );

                if (!confirmed) {
                    select.value = previousMode;
                    return;
                }
            }

            select.disabled = true;

            try {
                await api(
                    `/admin/showcase/${product.id}`,
                    {
                        method: "PATCH",
                        body: JSON.stringify({
                            section,
                            mode: newMode
                        })
                    }
                );

                message(
                    "showcaseMessage",
                    `Đã cập nhật "${product.name}" thành công.`
                );

                await load();

            } catch (error) {
                select.value = previousMode;

                message(
                    "showcaseMessage",
                    error.message,
                    true
                );

            } finally {
                select.disabled = false;
            }
        });

        return select;
    }

    // ============================================
    // 3. HIỂN THỊ MỘT BẢNG
    // ============================================

    function renderTable(section) {
        const isFeatured = section === "featured";

        const tbody = $(
            isFeatured
                ? "featuredAdminTable"
                : "bestSellerAdminTable"
        );

        const query = normalize(
            $("showcaseSearch").value
        );

        const visibleProducts = products.filter(product => {
            const searchText = normalize([
                product.id,
                product.name,
                product.brand
            ].filter(Boolean).join(" "));

            return searchText.includes(query);
        });

        tbody.replaceChildren();

        for (const product of visibleProducts) {
            const row = element("tr");

            // ID
            row.appendChild(
                element("td", product.id)
            );

            // Tên, hãng
            const productCell = element("td");

            productCell.appendChild(
                element(
                    "div",
                    product.name,
                    "showcase-product-name"
                )
            );

            productCell.appendChild(
                element(
                    "div",
                    product.brand || "Chưa có hãng",
                    "showcase-product-brand"
                )
            );

            row.appendChild(productCell);

            // Giá bán
            row.appendChild(
                element("td", money(product.price))
            );

            // Thống kê từ MariaDB
            const count = isFeatured
                ? Number(product.likes_count)
                : Number(product.sold_quantity);

            const countCell = element(
                "td",
                String(count),
                "showcase-number"
            );

            if (!isFeatured && count === 0) {
                countCell.appendChild(
                    element(
                        "div",
                        "Chưa đủ điều kiện bán chạy",
                        "showcase-warning"
                    )
                );
            }

            row.appendChild(countCell);

            // Chọn trạng thái
            const modeCell = element("td");

            modeCell.appendChild(
                createModeSelect(product, section)
            );

            row.appendChild(modeCell);

            tbody.appendChild(row);
        }

        if (!visibleProducts.length) {
            const row = element("tr");

            const cell = element(
                "td",
                "Không tìm thấy laptop phù hợp."
            );

            cell.colSpan = 5;

            row.appendChild(cell);
            tbody.appendChild(row);
        }
    }

    // ============================================
    // 4. THỐNG KÊ
    // ============================================

    function renderStats() {
        $("featuredPinned").textContent =
            products.filter(
                product => product.featured_mode === "pin"
            ).length;

        $("featuredHidden").textContent =
            products.filter(
                product => product.featured_mode === "hide"
            ).length;

        $("bestEligible").textContent =
            products.filter(
                product => Number(product.sold_quantity) > 0
            ).length;

        $("bestHidden").textContent =
            products.filter(
                product =>
                    Number(product.sold_quantity) > 0 &&
                    product.bestseller_mode === "hide"
            ).length;
    }

    // ============================================
    // 5. HIỂN THỊ DỮ LIỆU
    // ============================================

    function render() {
        renderStats();
        renderTable("featured");
        renderTable("best_sellers");
    }

    // ============================================
    // 6. TẢI DỮ LIỆU TỪ BACKEND
    // ============================================

    async function load() {
        const result = await api("/admin/showcase");

        if (!Array.isArray(result)) {
            throw new Error(
                "Dữ liệu quản lý sản phẩm không hợp lệ"
            );
        }

        products = result;

        render();
    }

    // ============================================
    // 7. TÌM KIẾM
    // ============================================

    $("showcaseSearch").addEventListener(
        "input",
        render
    );

    $("showcaseReload").addEventListener(
        "click",
        async () => {
            try {
                await load();

                message(
                    "showcaseMessage",
                    "Đã làm mới dữ liệu."
                );

            } catch (error) {
                message(
                    "showcaseMessage",
                    error.message,
                    true
                );
            }
        }
    );

    // ============================================
    // 8. KHỞI TẠO
    // ============================================

    start(load);

})();
