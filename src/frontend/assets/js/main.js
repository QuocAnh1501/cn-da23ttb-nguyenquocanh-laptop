
/* ============================================================
   LAPTOP STORE - TRANG CHỦ
   Chức năng:
   1. Hiển thị danh sách laptop
   2. Tìm kiếm sản phẩm theo tên, hãng, model
   3. Lọc theo nhiều danh mục bằng checkbox
   4. Lọc theo nhiều khoảng giá bằng checkbox
   5. Kết hợp tìm kiếm, danh mục và khoảng giá
   6. Xóa bộ lọc
   ============================================================ */

const API_URL = "http://localhost:3000/api";

// ============================================================
// 01. KHAI BÁO CÁC PHẦN TỬ HTML
// ============================================================

// Danh sách và trạng thái sản phẩm
const productList = document.getElementById("productList");
const productStatus = document.getElementById("productStatus");

// Ô tìm kiếm laptop
const searchInput = document.getElementById("searchInput");

// Danh sách checkbox lọc theo danh mục
const categoryFilterList =
    document.getElementById("categoryFilterList");

// Danh sách checkbox lọc theo giá tiền
const priceFilterList =
    document.getElementById("priceFilterList");

// Nút xóa bộ lọc
const clearProductFilters =
    document.getElementById("clearProductFilters");

// Lưu toàn bộ sản phẩm lấy từ API
let allProducts = [];


// ============================================================
// 02. HÀM ĐỊNH DẠNG GIÁ TIỀN
// ============================================================

function formatPrice(price) {
    return new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
        maximumFractionDigits: 0
    }).format(Number(price));
}


// ============================================================
// 03. CHUẨN HÓA TỪ KHÓA TÌM KIẾM
// Hỗ trợ tìm kiếm có dấu và không dấu
// ============================================================

function normalizeText(value) {
    return String(value || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .trim();
}

// ============================================================
// PHÂN TÍCH TỪ KHÓA TÌM KIẾM THEO GIÁ
// ============================================================

function parseSearchQuery(rawQuery) {
    let text = normalizeText(rawQuery);

    // Mặc định không giới hạn giá
    let priceMatches = () => true;

    // Quy đổi triệu, tỷ ra VND
    function toVND(numberText, unit) {
        const number = Number(numberText.replace(",", "."));

        const multiplier = ["ty", "ti"].includes(unit)
            ? 1000000000
            : 1000000;

        return Math.round(number * multiplier);
    }

    // 1. Khoảng giá: 15-20tr, từ 10 đến 20 triệu
    const range = text.match(
        /(?:\btu\s+)?(\d+(?:[.,]\d+)?)\s*(trieu|tr|ty|ti)?\s*(?:den|toi|-)\s*(\d+(?:[.,]\d+)?)\s*(trieu|tr|ty|ti)\b/
    );

    if (range) {
        const first = toVND(
            range[1],
            range[2] || range[4]
        );

        const second = toVND(range[3], range[4]);

        const min = Math.min(first, second);
        const max = Math.max(first, second);

        priceMatches = price =>
            price >= min && price <= max;

        text = text.replace(range[0], " ");

    } else {

        // 2. Dưới 20tr, trên 30 triệu, từ 15tr
        const bound = text.match(
            /\b(duoi|tren|tu)\s+(\d+(?:[.,]\d+)?)\s*(trieu|tr|ty|ti)\b/
        );

        if (bound) {
            const amount = toVND(
                bound[2],
                bound[3]
            );

            if (bound[1] === "duoi") {
                priceMatches = price => price < amount;
            } else if (bound[1] === "tren") {
                priceMatches = price => price > amount;
            } else {
                priceMatches = price => price >= amount;
            }

            text = text.replace(bound[0], " ");

        } else {

            // 3. Giá chính xác theo VND
            // Ví dụ: 22900000 hoặc 22.900.000
            const vnd = text.match(
                /\b(?:gia\s+)?(\d{1,3}(?:\.\d{3}){2,3}|\d{6,12})\s*(?:vnd|dong|d)?\b/
            );

            if (vnd) {
                const amount = Number(
                    vnd[1].replace(/\./g, "")
                );

                priceMatches = price =>
                    price === amount;

                text = text.replace(vnd[0], " ");

            } else {

                // 4. Giá dạng 15tr hoặc 22,9 triệu
                const single = text.match(
                    /\b(?:gia\s+)?(\d+(?:[.,]\d+)?)\s*(trieu|tr|ty|ti)\b/
                );

                if (single) {
                    const amount = toVND(
                        single[1],
                        single[2]
                    );

                    const decimalCount =
                        single[1].match(/[.,](\d+)$/)?.[1].length || 0;

                    const multiplier =
                        ["ty", "ti"].includes(single[2])
                            ? 1000000000
                            : 1000000;

                    const step =
                        multiplier / Math.pow(10, decimalCount);

                    // Ví dụ 15tr: từ 15 đến dưới 16 triệu
                    priceMatches = price =>
                        price >= amount &&
                        price < amount + step;

                    text = text.replace(single[0], " ");
                }
            }
        }
    }

    // Tách các từ khóa còn lại
    const terms = text
        .trim()
        .split(/\s+/)
        .filter(Boolean);

    return {
        terms,
        priceMatches
    };
}

/* ============================================================
   04. HIỂN THỊ DANH SÁCH SẢN PHẨM
   - Hiển thị laptop
   - Hiển thị nhãn MỚI
   - Hình ảnh, cấu hình, giá bán và tồn kho
   ============================================================ */

function renderProducts(products) {

    // Xóa danh sách sản phẩm cũ
    productList.replaceChildren();

    // Không có kết quả phù hợp
    if (products.length === 0) {
        productStatus.textContent =
            "Không tìm thấy laptop phù hợp với bộ lọc.";
        return;
    }

    // Hiển thị số lượng sản phẩm
    productStatus.textContent =
        `Đang hiển thị ${products.length} sản phẩm`;

    // Tạo từng thẻ laptop
    products.forEach(product => {

        // ----------------------------------------------------
        // 4.1. Tạo thẻ sản phẩm
        // ----------------------------------------------------

        const card = document.createElement("article");
        card.className = "product-card";
        // ===========================================
// NÚT THẢ TIM TRÊN THẺ LAPTOP
// ===========================================

const likeButton = document.createElement("button");

likeButton.type = "button";
likeButton.className = "social-like-btn product-like-btn";
likeButton.dataset.socialLike = "";
likeButton.dataset.productId = String(product.id);

likeButton.textContent = "♡ 0";
likeButton.setAttribute("aria-pressed", "false");
likeButton.setAttribute(
    "aria-label",
    `Yêu thích sản phẩm ${product.name}`
);

// Đặt nút tim ở góc trên bên phải thẻ sản phẩm
card.appendChild(likeButton);
        // ----------------------------------------------------
        // 4.2. Hiển thị nhãn MỚI nếu Admin đã đánh dấu
        // ----------------------------------------------------

        if (Number(product.is_new) === 1) {

            const newBadge = document.createElement("span");

            newBadge.className = "product-new-badge";
            newBadge.textContent = "MỚI";

            // Đặt nhãn trực tiếp trên thẻ sản phẩm
            card.appendChild(newBadge);
        }

        // ----------------------------------------------------
        // 4.3. Hình ảnh sản phẩm
        // ----------------------------------------------------

        const image = document.createElement("div");
        image.className = "product-image";

        // Ảnh local dự phòng
        const localImages = {
            1: "assets/images/dell-inspiron-15.jpg",
            2: "assets/images/asus-tuf-f15.jpg"
        };

        // Ưu tiên ảnh từ database
        const imageUrl =
            product.image_url || localImages[product.id];

        if (imageUrl) {

            const img = document.createElement("img");

            img.src = imageUrl;
            img.alt = product.name;
            img.loading = "lazy";

            // Nếu ảnh lỗi, dùng biểu tượng laptop
            img.onerror = () => {
                img.remove();
                image.textContent = "💻";
            };

            image.appendChild(img);

        } else {
            image.textContent = "💻";
        }

        // ----------------------------------------------------
        // 4.4. Tên laptop
        // ----------------------------------------------------

        const name = document.createElement("h3");
        name.textContent = product.name;

        // ----------------------------------------------------
        // 4.5. Thông tin cấu hình
        // ----------------------------------------------------

        const description = document.createElement("p");
        description.className = "product-description";

        description.textContent = [
            product.brand,
            product.cpu,
            product.ram,
            product.storage
        ]
            .filter(Boolean)
            .join(" • ");

        // ----------------------------------------------------
        // 4.6. Giá bán
        // ----------------------------------------------------


        const price = document.createElement("p");
        price.className = "product-price";

        const originalPrice = Number(product.price);
        const percent = Number(
            product.auto_discount_percent || 0
        );

        if (percent > 0) {
            const discountedPrice = Math.round(
                originalPrice * (1 - percent / 100)
            );

            const oldPrice = document.createElement("del");
            oldPrice.textContent = formatPrice(originalPrice);
            oldPrice.style.color = "#94a3b8";
            oldPrice.style.fontSize = "13px";
            oldPrice.style.marginRight = "8px";

            const newPrice = document.createElement("strong");
            newPrice.textContent = formatPrice(discountedPrice);
            newPrice.style.color = "#dc2626";

            const badge = document.createElement("span");
            badge.textContent = ` Giảm ${percent}%`;
            badge.style.color = "#15803d";
            badge.style.fontSize = "12px";

            price.append(oldPrice, newPrice, badge);
        } else {
            price.textContent = formatPrice(originalPrice);
        }


        // ----------------------------------------------------
        // 4.7. Số lượng tồn kho
        // ----------------------------------------------------

        const stock = document.createElement("p");
        stock.className = "product-stock";

        stock.textContent =
            Number(product.stock) > 0
                ? `Còn ${product.stock} sản phẩm`
                : "Tạm hết hàng";

        // ----------------------------------------------------
        // 4.8. Nút xem chi tiết sản phẩm
        // ----------------------------------------------------

        const detailLink = document.createElement("a");

        detailLink.href =
            `product-detail.html?id=${product.id}`;

        detailLink.className = "btn-primary btn-detail";
        detailLink.textContent = "Xem chi tiết";

        // ----------------------------------------------------
        // 4.9. Ghép các thành phần vào thẻ sản phẩm
        // ----------------------------------------------------

        card.append(
            image,
            name,
            description,
            price,
            stock,
            detailLink
        );

        // ----------------------------------------------------
        // 4.10. Hiển thị thẻ sản phẩm trên trang chủ
        // ----------------------------------------------------

        productList.appendChild(card);
    });
    // Cập nhật trạng thái và số tim sau khi lọc sản phẩm
window.LaptopSocial?.refreshButtons();
}



// ============================================================
// 05. TẢI DANH MỤC LAPTOP TỪ DATABASE
// API: GET /api/categories
// ============================================================

async function loadCategories() {

    if (!categoryFilterList) return;

    categoryFilterList.textContent =
        "Đang tải danh mục...";

    try {
        const response = await fetch(
            `${API_URL}/categories`
        );

        if (!response.ok) {
            throw new Error(
                `Không thể tải danh mục: HTTP ${response.status}`
            );
        }

        const result = await response.json();

        if (
            result.success === false ||
            !Array.isArray(result.data)
        ) {
            throw new Error(
                "Dữ liệu danh mục không hợp lệ"
            );
        }

        // Xóa danh mục cũ
        categoryFilterList.replaceChildren();

        // Chỉ hiển thị danh mục đang hoạt động
        const categories = result.data.filter(
            category => Number(category.is_active) === 1
        );

        // Không có danh mục
        if (categories.length === 0) {
            categoryFilterList.textContent =
                "Chưa có danh mục sản phẩm.";

            return;
        }

        // ----------------------------------------------------
        // 5.1. Tạo checkbox cho từng danh mục
        // ----------------------------------------------------

        categories.forEach(category => {

            const label = document.createElement("label");
            label.className = "filter-option";

            const checkbox = document.createElement("input");

            checkbox.type = "checkbox";
            checkbox.className = "filter-category";

            // Lưu ID danh mục để đối chiếu với sản phẩm
            checkbox.value = String(category.id);

            const text = document.createElement("span");
            text.textContent = category.name;

            label.append(checkbox, text);

            categoryFilterList.appendChild(label);
        });

            // Xóa luôn từ khóa tìm kiếm
            if (searchInput) {
                searchInput.value = "";
            }

applyProductFilters();
    } catch (error) {
        console.error("Lỗi tải danh mục:", error);

        categoryFilterList.textContent =
            "Không tải được danh mục. Vui lòng kiểm tra Backend.";
    }
}


// ============================================================
// 06. LẤY DANH MỤC ĐANG ĐƯỢC TÍCH CHỌN
// ============================================================

function getSelectedCategories() {

    if (!categoryFilterList) {
        return new Set();
    }

    const checkedCategories =
        categoryFilterList.querySelectorAll(
            ".filter-category:checked"
        );

    return new Set(
        Array.from(checkedCategories).map(
            checkbox => Number(checkbox.value)
        )
    );
}


// ============================================================
// 07. LẤY CÁC KHOẢNG GIÁ ĐANG ĐƯỢC CHỌN
// ============================================================

function getSelectedPriceRanges() {

    if (!priceFilterList) {
        return [];
    }

    const checkedPrices =
        priceFilterList.querySelectorAll(
            ".filter-price:checked"
        );

    return Array.from(checkedPrices).map(checkbox => {

        const min = Number(
            checkbox.dataset.min || 0
        );

        const max = checkbox.dataset.max
            ? Number(checkbox.dataset.max)
            : Infinity;

        return { min, max };
    });
}


// ============================================================
// 08. HÀM LỌC SẢN PHẨM
// Kết hợp tìm kiếm + danh mục + giá tiền
// ============================================================


// ============================================================
// TÌM KIẾM VÀ LỌC LAPTOP ĐA TIÊU CHÍ
// ============================================================

function applyProductFilters() {

    // 1. Phân tích nội dung ô tìm kiếm
    const search = parseSearchQuery(
        searchInput?.value || ""
    );

    // 2. Lấy danh mục đã chọn bằng checkbox
    const selectedCategories =
        getSelectedCategories();

    // 3. Lấy khoảng giá đã chọn bằng checkbox
    const selectedPriceRanges =
        getSelectedPriceRanges();

    // 4. Lọc trên danh sách sản phẩm đã tải
    const filteredProducts = allProducts.filter(product => {

        // ----------------------------------------
        // A. TÌM THEO TÊN, HÃNG, DANH MỤC,
        // CPU, RAM, SSD, GPU, MÀN HÌNH
        // ----------------------------------------

        const searchText = normalizeText([
            product.name,
            product.brand,
            product.model,
            product.category_name,
            product.cpu,
            product.ram,
            product.storage,
            product.gpu,
            product.screen_size,
            product.description,

            // Bổ sung tên trường cấu hình
            `cpu ${product.cpu || ""}`,
            `ram ${product.ram || ""}`,
            `o cung ${product.storage || ""}`,
            `gpu ${product.gpu || ""}`,
            `man hinh ${product.screen_size || ""}`
        ]
            .filter(Boolean)
            .join(" ")
        );

        // Tất cả từ khóa phải xuất hiện,
        // nhưng không cần nằm liền nhau
        const matchesSearch = search.terms.every(
            term => searchText.includes(term)
        );

        // ----------------------------------------
        // B. LỌC THEO DANH MỤC CHECKBOX
        // ----------------------------------------

        const matchesCategory =
            selectedCategories.size === 0 ||
            selectedCategories.has(
                Number(product.category_id)
            );

        // ----------------------------------------
        // C. LỌC THEO KHOẢNG GIÁ CHECKBOX
        // ----------------------------------------

        const productPrice = Number(product.price);

        const matchesPriceCheckbox =
            selectedPriceRanges.length === 0 ||
            selectedPriceRanges.some(range => (
                Number.isFinite(productPrice) &&
                productPrice >= range.min &&
                productPrice < range.max
            ));

        // ----------------------------------------
        // D. LỌC GIÁ ĐƯỢC NHẬP TRONG Ô TÌM KIẾM
        // ----------------------------------------

        const matchesSearchPrice =
            Number.isFinite(productPrice) &&
            search.priceMatches(productPrice);

        // ----------------------------------------
        // E. KẾT HỢP CÁC ĐIỀU KIỆN
        // ----------------------------------------

        return (
            matchesSearch &&
            matchesCategory &&
            matchesPriceCheckbox &&
            matchesSearchPrice
        );
    });

    // 5. Hiển thị kết quả
    renderProducts(filteredProducts);
}


// ============================================================
// 09. TẢI DANH SÁCH LAPTOP TỪ API
// API: GET /api/products
// ============================================================

async function loadProducts() {

    productStatus.textContent =
        "Đang tải danh sách laptop...";

    try {
        const response = await fetch(
            `${API_URL}/products`
        );

        if (!response.ok) {
            throw new Error(
                `Không tải được sản phẩm: HTTP ${response.status}`
            );
        }

        const result = await response.json();

        if (
            result.success === false ||
            !Array.isArray(result.data)
        ) {
            throw new Error(
                "Dữ liệu sản phẩm không hợp lệ"
            );
        }

        // Lưu toàn bộ sản phẩm vào biến gốc
        allProducts = result.data;

        // Hiển thị sản phẩm theo điều kiện đang chọn
        applyProductFilters();

    } catch (error) {
        console.error("Lỗi tải sản phẩm:", error);

        allProducts = [];
        productList.replaceChildren();

        productStatus.textContent =
            "Không thể tải sản phẩm. Vui lòng kiểm tra Backend.";
    }
}


// ============================================================
// 10. XỬ LÝ SỰ KIỆN TÌM KIẾM
// ============================================================

if (searchInput) {

    // Khi nhập tên laptop thì lọc ngay
    searchInput.addEventListener(
        "input",
        applyProductFilters
    );
}


// ============================================================
// 11. XỬ LÝ SỰ KIỆN CHỌN DANH MỤC
// ============================================================

if (categoryFilterList) {

    categoryFilterList.addEventListener(
        "change",
        event => {

            if (
                event.target.matches(".filter-category")
            ) {
                applyProductFilters();
            }
        }
    );
}


// ============================================================
// 12. XỬ LÝ SỰ KIỆN CHỌN KHOẢNG GIÁ
// ============================================================

if (priceFilterList) {

    priceFilterList.addEventListener(
        "change",
        event => {

            if (
                event.target.matches(".filter-price")
            ) {
                applyProductFilters();
            }
        }
    );
}


// ============================================================
// 13. XÓA TẤT CẢ BỘ LỌC
// ============================================================

if (clearProductFilters) {

    clearProductFilters.addEventListener(
        "click",
        () => {

            // Bỏ chọn tất cả danh mục
            if (categoryFilterList) {

                categoryFilterList.querySelectorAll(
                    ".filter-category"
                ).forEach(checkbox => {
                    checkbox.checked = false;
                });
            }

            // Bỏ chọn tất cả khoảng giá
            if (priceFilterList) {

                priceFilterList.querySelectorAll(
                    ".filter-price"
                ).forEach(checkbox => {
                    checkbox.checked = false;
                });
            }

            // Giữ nguyên từ khóa tìm kiếm
            applyProductFilters();
        }
    );
}


// ============================================================
// 14. KHỞI TẠO TRANG CHỦ
// ============================================================

// Tải các danh mục đang hoạt động
loadCategories();

// Tải danh sách laptop
loadProducts();
