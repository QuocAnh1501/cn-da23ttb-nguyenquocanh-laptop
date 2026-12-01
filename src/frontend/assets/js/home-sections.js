
/* ============================================================
   LAPTOP STORE - CÁC KHU VỰC TRANG CHỦ

   01. Banner chuyển slide
   02. Hiển thị laptop bán chạy từ API
   ============================================================ */

(() => {
    "use strict";

    const API_URL = "http://localhost:3000/api";

    // ========================================================
    // 01. BANNER CHUYỂN SLIDE
    // ========================================================

    const banner = document.getElementById("homeBanner");

    if (banner) {
        const slides = Array.from(
            banner.querySelectorAll(".home-banner-slide")
        );

        const dotsBox = document.getElementById("bannerDots");
        const prevButton = document.getElementById("bannerPrev");
        const nextButton = document.getElementById("bannerNext");

        let currentIndex = 0;
        let paused = false;

        const dots = [];

        // Tạo các dấu chấm điều hướng
        slides.forEach((slide, index) => {
            const dot = document.createElement("button");

            dot.type = "button";
            dot.className = "home-banner-dot";

            dot.setAttribute(
                "aria-label",
                `Chuyển đến banner ${index + 1}`
            );

            dot.addEventListener("click", () => {
                showSlide(index);
            });

            dotsBox.appendChild(dot);
            dots.push(dot);
        });

        // Hiển thị một banner
        function showSlide(index) {
            if (!slides.length) return;

            currentIndex =
                (index + slides.length) % slides.length;

            slides.forEach((slide, i) => {
                const active = i === currentIndex;

                slide.hidden = !active;
                slide.setAttribute(
                    "aria-hidden",
                    String(!active)
                );

                dots[i].classList.toggle(
                    "active",
                    active
                );

                dots[i].setAttribute(
                    "aria-current",
                    active ? "true" : "false"
                );
            });
        }

        // Banner trước
        prevButton.addEventListener("click", () => {
            showSlide(currentIndex - 1);
        });

        // Banner tiếp theo
        nextButton.addEventListener("click", () => {
            showSlide(currentIndex + 1);
        });

        // Tạm dừng khi người dùng tương tác
        banner.addEventListener("mouseenter", () => {
            paused = true;
        });

        banner.addEventListener("mouseleave", () => {
            paused = false;
        });

        banner.addEventListener("focusin", () => {
            paused = true;
        });

        banner.addEventListener("focusout", event => {
            if (!banner.contains(event.relatedTarget)) {
                paused = false;
            }
        });

        // Khởi tạo banner đầu tiên
        showSlide(0);

        // Tự chuyển mỗi 6 giây nếu không tạm dừng
        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        if (slides.length > 1 && !reducedMotion) {
            setInterval(() => {
                if (!paused && !document.hidden) {
                    showSlide(currentIndex + 1);
                }
            }, 6000);
        }
    }

    // ========================================================
    // 02. ĐỊNH DẠNG GIÁ TIỀN
    // ========================================================

    function formatPrice(value) {
        return new Intl.NumberFormat("vi-VN", {
            style: "currency",
            currency: "VND",
            maximumFractionDigits: 0
        }).format(Number(value));
    }

    // ========================================================
    // 03. TẠO THẺ LAPTOP BÁN CHẠY
    // ========================================================

    function createBestSellerCard(product, rank) {
        const card = document.createElement("article");
        card.className = "home-best-card";

        // Khung hình sản phẩm
        const imageBox = document.createElement("div");
        imageBox.className = "home-best-image";

        // Thứ hạng bán chạy
        const rankBadge = document.createElement("span");
        rankBadge.className = "home-best-rank";
        rankBadge.textContent = `TOP ${rank}`;

        imageBox.appendChild(rankBadge);

        // Ảnh sản phẩm
        if (product.image_url) {
            const image = document.createElement("img");

            image.src = product.image_url;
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
            const placeholder =
                document.createElement("span");

            placeholder.className = "home-best-placeholder";
            placeholder.textContent = "💻";

            imageBox.appendChild(placeholder);
        }

        // Tên laptop
        const name = document.createElement("h3");
        name.textContent = product.name;

        // Giá
        const price = document.createElement("p");
        price.className = "home-best-price";
        price.textContent = formatPrice(product.price);

        // Số lượng thực tế đã bán
        const sold = document.createElement("p");
        sold.className = "home-best-sold";

        sold.textContent =
            `🔥 Đã bán ${Number(product.sold_quantity)} máy`;

        // Xem chi tiết
        const link = document.createElement("a");

        link.href =
            `product-detail.html?id=${encodeURIComponent(product.id)}`;

        link.className = "btn-primary home-best-button";
        link.textContent = "Xem chi tiết";

        card.append(
            imageBox,
            name,
            price,
            sold,
            link
        );

        return card;
    }

    // ========================================================
    // 04. TẢI SẢN PHẨM BÁN CHẠY TỪ BACKEND
    // ========================================================

    async function loadBestSellers() {
        const list = document.getElementById(
            "bestSellersList"
        );

        const status = document.getElementById(
            "bestSellersStatus"
        );

        if (!list || !status) return;

        list.replaceChildren();

        status.textContent =
            "Đang tải sản phẩm bán chạy...";

        try {
            const response = await fetch(
                `${API_URL}/products/best-sellers`
            );

            if (!response.ok) {
                throw new Error(
                    `Không thể tải sản phẩm: HTTP ${response.status}`
                );
            }

            const result = await response.json();

            if (
                result.success === false ||
                !Array.isArray(result.data)
            ) {
                throw new Error(
                    "Dữ liệu sản phẩm bán chạy không hợp lệ"
                );
            }

            const products = result.data;

            if (products.length === 0) {
                status.textContent =
                    "Chưa có laptop nào được ghi nhận " +
                    "bán và thanh toán thành công.";
                return;
            }

            // Tạo thẻ sản phẩm theo thứ hạng
            products.forEach((product, index) => {
                list.appendChild(
                    createBestSellerCard(product, index + 1)
                );
            });

            status.textContent =
                `Đang hiển thị ${products.length} laptop bán chạy.`;

        } catch (error) {
            console.error(
                "Lỗi tải sản phẩm bán chạy:",
                error
            );

            status.textContent =
                "Không thể tải sản phẩm bán chạy. " +
                "Vui lòng kiểm tra Backend.";
        }
    }

    // ========================================================
    // 05. KHỞI TẠO
    // ========================================================

    loadBestSellers();
})();
