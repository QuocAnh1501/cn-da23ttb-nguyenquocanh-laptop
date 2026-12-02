
/* ==================================================
   LAPTOP STORE - SẢN PHẨM YÊU THÍCH CỦA TÔI

   1. Kiểm tra đăng nhập
   2. Lấy danh sách ID laptop đã thả tim
   3. Lấy thông tin sản phẩm từ REST API
   4. Hiển thị laptop yêu thích
   5. Bỏ yêu thích
   6. Chuyển đến trang chi tiết
   ================================================== */

(() => {
    "use strict";

    const API_URL = "http://localhost:3000/api";

    const favoritesList =
        document.getElementById("favoritesList");

    const favoritesStatus =
        document.getElementById("favoritesStatus");

    const favoritesEmpty =
        document.getElementById("favoritesEmpty");

    // Ảnh dự phòng đang có của cửa hàng
    const localImages = {
        1: "assets/images/dell-inspiron-15.jpg",
        2: "assets/images/asus-tuf-f15.jpg"
    };

    // ============================================
    // 01. KIỂM TRA ĐĂNG NHẬP
    // ============================================

    function getToken() {
        return sessionStorage.getItem("laptop_token");
    }

    function goToLogin() {
        window.location.replace(
            "login.html?return=favorites.html"
        );
    }

    // ============================================
    // 02. ĐỊNH DẠNG GIÁ
    // ============================================

    function formatPrice(value) {
        return new Intl.NumberFormat("vi-VN", {
            style: "currency",
            currency: "VND",
            maximumFractionDigits: 0
        }).format(Number(value));
    }

    // ============================================
    // 03. GỌI API
    // ============================================

    async function api(path, options = {}) {
        const token = getToken();

        if (!token) {
            goToLogin();
            throw new Error("Bạn cần đăng nhập");
        }

        const response = await fetch(
            `${API_URL}${path}`,
            {
                ...options,

                headers: {
                    Authorization: `Bearer ${token}`,
                    ...(options.headers || {})
                }
            }
        );

        if (response.status === 401) {
            sessionStorage.removeItem("laptop_token");

            goToLogin();

            throw new Error(
                "Phiên đăng nhập đã hết hạn"
            );
        }

        const result = await response.json();

        if (
            !response.ok ||
            result.success === false
        ) {
            throw new Error(
                result.message ||
                `Yêu cầu thất bại: HTTP ${response.status}`
            );
        }

        return result.data;
    }

    // ============================================
    // 04. HIỂN THỊ TRẠNG THÁI
    // ============================================

    function showStatus(text, isError = false) {
        favoritesStatus.textContent = text;

        favoritesStatus.style.color = isError
            ? "#dc2626"
            : "#64748b";
    }

    // ============================================
    // 05. HIỂN THỊ DANH SÁCH TRỐNG
    // ============================================

    function showEmptyState() {
        favoritesList.replaceChildren();

        favoritesEmpty.hidden = false;

        showStatus("Bạn có 0 sản phẩm yêu thích.");
    }

    // ============================================
    // 06. TẠO THẺ SẢN PHẨM
    // ============================================

    function createFavoriteCard(product) {

        const card = document.createElement("article");
        card.className = "favorite-card";

        // ----------------------------------------
        // Hình ảnh sản phẩm
        // ----------------------------------------

        const imageBox = document.createElement("div");
        imageBox.className = "favorite-card-image";

        const imageUrl =
            product.image_url ||
            localImages[product.id];

        if (imageUrl) {
            const img = document.createElement("img");

            img.src = imageUrl;
            img.alt = product.name;
            img.loading = "lazy";

            img.onerror = () => {
                img.remove();
                imageBox.textContent = "💻";
            };

            imageBox.appendChild(img);
        } else {
            imageBox.textContent = "💻";
        }

        // ----------------------------------------
        // Tên laptop
        // ----------------------------------------

        const name = document.createElement("h3");
        name.textContent = product.name;

        // ----------------------------------------
        // Thông số cấu hình cơ bản
        // ----------------------------------------

        const description = document.createElement("p");
        description.className = "favorite-description";

        description.textContent = [
            product.brand,
            product.cpu,
            product.ram,
            product.storage
        ]
            .filter(Boolean)
            .join(" • ");

        // ----------------------------------------
        // Giá bán
        // ----------------------------------------

        const price = document.createElement("p");
        price.className = "favorite-price";

        price.textContent = formatPrice(
            product.price
        );

        // ----------------------------------------
        // Tồn kho
        // ----------------------------------------

        const stock = document.createElement("p");
        stock.className = "favorite-stock";

        if (Number(product.stock) > 0) {
            stock.textContent =
                `Còn ${product.stock} sản phẩm`;
        } else {
            stock.textContent = "Tạm hết hàng";
            stock.classList.add("out-of-stock");
        }

        // ----------------------------------------
        // Trạng thái đã yêu thích
        // ----------------------------------------

        const likedLabel = document.createElement("p");

        likedLabel.className = "favorite-liked-label";
        likedLabel.textContent = "♥ Đã yêu thích";

        // ----------------------------------------
        // Nút xem chi tiết
        // ----------------------------------------

        const detailLink = document.createElement("a");

        detailLink.href =
            `product-detail.html?id=${encodeURIComponent(product.id)}`;

        detailLink.className =
            "btn-primary favorite-detail-button";

        detailLink.textContent = "Xem chi tiết";

        // ----------------------------------------
        // Nút bỏ yêu thích
        // ----------------------------------------

        const removeButton = document.createElement(
            "button"
        );

        removeButton.type = "button";
        removeButton.className = "favorite-remove-button";

        removeButton.textContent = "♡ Bỏ yêu thích";

        removeButton.setAttribute(
            "aria-label",
            `Bỏ yêu thích ${product.name}`
        );

        removeButton.addEventListener(
            "click",
            async () => {
                if (removeButton.disabled) return;

                removeButton.disabled = true;
                removeButton.textContent = "Đang xóa...";

                try {
                    // Xóa lượt tim của tài khoản
                    await api(
                        `/social/products/${product.id}/favorite`,
                        {
                            method: "DELETE"
                        }
                    );

                    // Chỉ xóa thẻ sau khi API thành công
                    card.remove();

                    const remaining =
                        favoritesList.children.length;

                    if (remaining === 0) {
                        showEmptyState();
                    } else {
                        showStatus(
                            `Bạn có ${remaining} sản phẩm yêu thích.`
                        );
                    }

                } catch (error) {
                    showStatus(error.message, true);

                    removeButton.disabled = false;
                    removeButton.textContent =
                        "♡ Bỏ yêu thích";
                }
            }
        );

        // ----------------------------------------
        // Nhóm nút thao tác
        // ----------------------------------------

        const actions = document.createElement("div");
        actions.className = "favorite-card-actions";

        actions.append(
            detailLink,
            removeButton
        );

        // ----------------------------------------
        // Hoàn thiện thẻ
        // ----------------------------------------

        card.append(
            imageBox,
            name,
            description,
            price,
            stock,
            likedLabel,
            actions
        );

        return card;
    }

    // ============================================
    // 07. TẢI DANH SÁCH YÊU THÍCH
    // ============================================

    async function loadFavorites() {

        if (!getToken()) {
            goToLogin();
            return;
        }

        favoritesEmpty.hidden = true;
        favoritesList.replaceChildren();

        showStatus(
            "Đang tải danh sách yêu thích..."
        );

        try {
            // Gọi đồng thời 2 API:
            // 1. ID các laptop tài khoản đã thích
            // 2. Thông tin toàn bộ laptop đang bán
            const [favoriteData, products] =
                await Promise.all([
                    api("/social/favorites/mine"),
                    api("/products")
                ]);

            if (
                !Array.isArray(favoriteData?.product_ids) ||
                !Array.isArray(products)
            ) {
                throw new Error(
                    "Dữ liệu yêu thích không hợp lệ"
                );
            }

            const favoriteIds = new Set(
                favoriteData.product_ids.map(Number)
            );

            // Chỉ lấy laptop đã được tài khoản thả tim
            const favoriteProducts = products.filter(
                product => favoriteIds.has(
                    Number(product.id)
                )
            );

            // Không có laptop yêu thích
            if (favoriteProducts.length === 0) {
                showEmptyState();
                return;
            }

            // Hiển thị các sản phẩm yêu thích
            for (const product of favoriteProducts) {
                favoritesList.appendChild(
                    createFavoriteCard(product)
                );
            }

            showStatus(
                `Bạn có ${favoriteProducts.length} sản phẩm yêu thích.`
            );

        } catch (error) {
            console.error(
                "Lỗi tải danh sách yêu thích:",
                error
            );

            showStatus(error.message, true);
        }
    }

    // ============================================
    // 08. KHỞI TẠO
    // ============================================

    loadFavorites();

})();
