
/* ==================================================
   LAPTOP STORE - NỘI DUNG TRANG CHỦ TỪ MARIA DB

   - Hiển thị banner do Admin tạo
   - Tự chuyển banner
   - Hiển thị các chương trình đang bật
   - Giữ nội dung tĩnh làm dự phòng
   ================================================== */

(() => {
    "use strict";

    const API = "http://localhost:3000/api/home-content";

    const bannerSection =
        document.getElementById("managedBannerSection");

    const bannerBox =
        document.getElementById("managedBanner");

    const promoSection =
        document.getElementById("managedPromotionsSection");

    const promoBox =
        document.getElementById("managedPromotions");

    // Tạo phần tử an toàn, không sử dụng innerHTML
    function el(tag, text, className = "") {
        const node = document.createElement(tag);
        node.textContent = text ?? "";

        if (className) node.className = className;

        return node;
    }

    // ==================================================
    // 1. TẠO BANNER
    // ==================================================

    function renderBanners(items) {
        if (!items.length || !bannerBox) return;

        bannerBox.replaceChildren();

        const slides = [];

        for (const item of items) {
            const slide = el(
                "div",
                "",
                `home-banner-slide banner-${item.theme}`
            );

            const content = el(
                "div", "", "home-banner-content"
            );

            if (item.tag) {
                content.appendChild(
                    el("span", item.tag, "home-banner-label")
                );
            }

            content.appendChild(el("h2", item.title));

            if (item.description) {
                content.appendChild(
                    el("p", item.description)
                );
            }

            if (item.button_text) {
                const link = el(
                    "a",
                    item.button_text,
                    "home-banner-btn"
                );

                link.href = item.button_link;
                content.appendChild(link);
            }

            const visual = el(
                "div", "", "home-banner-visual"
            );

            if (item.image_url) {
                const image = document.createElement("img");

                image.src = item.image_url;
                image.alt = item.title;
                image.loading = "lazy";

                image.addEventListener("error", () => {
                    visual.replaceChildren(
                        el("span", "💻")
                    );
                });

                visual.appendChild(image);
            } else {
                visual.appendChild(el("span", "💻"));
            }

            slide.append(content, visual);
            bannerBox.appendChild(slide);
            slides.push(slide);
        }

        // ==================================================
        // 2. ĐIỀU KHIỂN BANNER
        // ==================================================

        const controls = el(
            "div", "", "home-banner-controls"
        );

        const prev = el("button", "‹");
        const next = el("button", "›");
        const dotsBox = el("div", "", "home-banner-dots");

        prev.type = "button";
        next.type = "button";

        prev.setAttribute("aria-label", "Banner trước");
        next.setAttribute("aria-label", "Banner tiếp theo");

        const dots = [];

        slides.forEach((slide, index) => {
            const dot = el("button", "", "home-banner-dot");

            dot.type = "button";
            dot.setAttribute(
                "aria-label",
                `Chuyển đến banner ${index + 1}`
            );

            dot.addEventListener("click", () => {
                show(index);
            });

            dotsBox.appendChild(dot);
            dots.push(dot);
        });

        controls.append(prev, dotsBox, next);

        if (slides.length > 1) {
            bannerBox.appendChild(controls);
        }

        let currentIndex = 0;
        let paused = false;

        function show(index) {
            currentIndex =
                (index + slides.length) % slides.length;

            slides.forEach((slide, i) => {
                const active = i === currentIndex;
                slide.hidden = !active;

                dots[i].classList.toggle("active", active);
                dots[i].setAttribute(
                    "aria-current",
                    active ? "true" : "false"
                );
            });
        }

        prev.addEventListener("click", () => {
            show(currentIndex - 1);
        });

        next.addEventListener("click", () => {
            show(currentIndex + 1);
        });

        bannerBox.addEventListener("mouseenter", () => {
            paused = true;
        });

        bannerBox.addEventListener("mouseleave", () => {
            paused = false;
        });

        bannerBox.addEventListener("focusin", () => {
            paused = true;
        });

        bannerBox.addEventListener("focusout", event => {
            if (!bannerBox.contains(event.relatedTarget)) {
                paused = false;
            }
        });

        show(0);

        // Chỉ hiển thị vùng động khi đã tạo thành công
        bannerSection.hidden = false;

        const staticBanner =
            document.getElementById("staticBannerSection");

        if (staticBanner) staticBanner.hidden = true;

        // Tự chuyển sau 6 giây
        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        if (slides.length > 1 && !reducedMotion) {
            setInterval(() => {
                if (!paused && !document.hidden) {
                    show(currentIndex + 1);
                }
            }, 6000);
        }
    }

    // ==================================================
    // 3. HIỂN THỊ CHƯƠNG TRÌNH
    // ==================================================

    function renderPromotions(items) {
        if (!items.length || !promoBox) return;

        promoBox.replaceChildren();

        for (const item of items) {
            const card = el(
                "article",
                "",
                `home-promo-card promo-${item.theme}`
            );

            if (item.tag) {
                card.appendChild(
                    el("span", item.tag, "home-promo-tag")
                );
            }

            if (item.image_url) {
                const image =
                    document.createElement("img");

                image.className = "managed-promo-image";
                image.src = item.image_url;
                image.alt = item.title;
                image.loading = "lazy";

                image.addEventListener("error", () => {
                    image.remove();
                });

                card.appendChild(image);
            }

            card.appendChild(
                el("h3", item.title)
            );

            if (item.description) {
                card.appendChild(
                    el("p", item.description)
                );
            }

            if (item.button_text) {
                const link = el("a", item.button_text);
                link.href = item.button_link;
                card.appendChild(link);
            }

            promoBox.appendChild(card);
        }

        promoSection.hidden = false;

        const staticPromo = document.querySelector(
            "[data-static-promotions]"
        );

        if (staticPromo) staticPromo.hidden = true;
    }

    // ==================================================
    // 4. TẢI DỮ LIỆU TỪ BACKEND
    // ==================================================

    async function load() {
        try {
            const response = await fetch(API);

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const result = await response.json();

            if (!result.success ||
                !Array.isArray(result.data)) {
                throw new Error("Dữ liệu không hợp lệ");
            }

            const banners = result.data.filter(
                item => item.type === "banner"
            );

            const promotions = result.data.filter(
                item => item.type === "promotion"
            );

            renderBanners(banners);
            renderPromotions(promotions);

        } catch (error) {
            console.error(
                "Không tải được nội dung trang chủ:",
                error
            );

            // Giữ nguyên banner và chương trình tĩnh
        }
    }

    load();
})();
