
/* ================================================
   LAPTOP STORE - LAPTOP NỔI BẬT
   Xếp hạng dựa trên lượt tim trong MariaDB
   ================================================ */

(() => {
    "use strict";

    const API_URL =
        "http://localhost:3000/api/social/products/featured";

    const list = document.getElementById(
        "featuredProductsList"
    );

    const status = document.getElementById(
        "featuredProductsStatus"
    );

    if (!list || !status) return;

    // ============================================
    // 1. ĐỊNH DẠNG GIÁ VND
    // ============================================

    function formatPrice(value) {
        return new Intl.NumberFormat("vi-VN", {
            style: "currency",
            currency: "VND",
            maximumFractionDigits: 0
        }).format(Number(value));
    }

    // ============================================
    // 2. TẠO THẺ LAPTOP NỔI BẬT
    // ============================================

    function createFeaturedCard(product, rank) {

        const card = document.createElement("article");
        card.className = "home-best-card";

        // Hình ảnh
        const imageBox = document.createElement("div");
        imageBox.className = "home-best-image";

        // Nhãn thứ hạng
        const badge = document.createElement("span");
        badge.className = "featured-rank";
        badge.textContent =
            product.featured_mode === "pin"
                ? "⭐ ADMIN ĐỀ XUẤT"
                : "❤️ ĐƯỢC YÊU THÍCH";

        imageBox.appendChild(badge);

        // Ảnh laptop
        const fallbackImages = {
            1: "assets/images/dell-inspiron-15.jpg",
            2: "assets/images/asus-tuf-f15.jpg"
        };

        const imageUrl =
            product.image_url ||
            fallbackImages[product.id];

        if (imageUrl) {
            const image = document.createElement("img");

            image.src = imageUrl;
            image.alt = product.name;
            image.loading = "lazy";

            image.onerror = () => {
                image.remove();

                const fallback =
                    document.createElement("span");

                fallback.className = "home-best-placeholder";
                fallback.textContent = "💻";

                imageBox.appendChild(fallback);
            };

            imageBox.appendChild(image);
        } else {
            const fallback = document.createElement("span");

            fallback.className = "home-best-placeholder";
            fallback.textContent = "💻";

            imageBox.appendChild(fallback);
        }

        // Tên laptop
        const name = document.createElement("h3");
        name.textContent = product.name;

        // Giá bán
        const price = document.createElement("p");
        price.className = "home-best-price";

        price.textContent = formatPrice(product.price);

        // Tổng lượt tim
        const likes = document.createElement("p");
        likes.className = "featured-like-count";

        likes.textContent =
            `❤️ ${Number(product.likes_count)} lượt yêu thích`;

        // Tồn kho
        const stock = document.createElement("p");
        stock.className = "product-stock";

        stock.textContent = Number(product.stock) > 0
            ? `Còn ${product.stock} sản phẩm`
            : "Tạm hết hàng";

        // Nút xem chi tiết
        const link = document.createElement("a");

        link.href =
            `product-detail.html?id=${encodeURIComponent(product.id)}`;

        link.className = "btn-primary home-best-button";
        link.textContent = "Xem chi tiết";

        card.append(
            imageBox,
            name,
            price,
            likes,
            stock,
            link
        );

        return card;
    }

    // ============================================
    // 3. TẢI LAPTOP NỔI BẬT TỪ API
    // ============================================

    async function loadFeaturedProducts() {

        status.textContent =
            "Đang tải sản phẩm nổi bật...";

        try {
            const response = await fetch(API_URL);

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const result = await response.json();

            if (
                result.success === false ||
                !Array.isArray(result.data)
            ) {
                throw new Error(
                    "Dữ liệu sản phẩm nổi bật không hợp lệ"
                );
            }

            const products = result.data;

            // Xóa các sản phẩm cũ
            list.replaceChildren();

            if (products.length === 0) {
                status.textContent =
                    "Chưa có sản phẩm nào được yêu thích.";
                return;
            }

            // Hiển thị theo thứ hạng
            products.forEach((product, index) => {
                const card = createFeaturedCard(
                    product,
                    index + 1
                );

                list.appendChild(card);
            });

            status.textContent =
                `Đang hiển thị ${products.length} laptop nổi bật.`;

        } catch (error) {

            console.error(
                "Lỗi tải sản phẩm nổi bật:",
                error
            );

            status.textContent =
                "Không thể tải sản phẩm nổi bật. " +
                "Vui lòng kiểm tra Backend.";
        }
    }

    // Tải khi mở trang
    loadFeaturedProducts();

    // Cập nhật lại sau khi khách thả/bỏ tim
    window.addEventListener(
        "laptop:favorites-changed",
        loadFeaturedProducts
    );

})();
