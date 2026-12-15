
const API_URL = "http://localhost:3000/api";

const checkoutContent =
    document.getElementById("checkoutContent");
const checkoutStatus =
    document.getElementById("checkoutStatus");
const checkoutForm =
    document.getElementById("checkoutForm");
const placeOrderButton =
    document.getElementById("placeOrderButton");

let currentCart = null;
let submitting = false;
let selectedCartItemIds = [];
let currentQuote = null;
let quoteRequestVersion = 0;

// Đọc danh sách ID dòng giỏ hàng đã chọn
function readSelectedCartItemIds() {
    try {
        const ids = JSON.parse(
            sessionStorage.getItem("laptop_checkout_item_ids") || "[]"
        );

        if (
            !Array.isArray(ids) ||
            ids.length === 0 ||
            !ids.every(id =>
                typeof id === "number" &&
                Number.isSafeInteger(id) &&
                id > 0
            ) ||
            new Set(ids).size !== ids.length
        ) {
            return [];
        }

        return ids;
    } catch {
        return [];
    }
}

// Khởi tạo chức năng chọn địa chỉ nhận hàng
const checkoutAddressPicker =
    LaptopAddress.setupCheckout();

function formatPrice(value) {
    return new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
        maximumFractionDigits: 0
    }).format(Number(value));
}

function showStatus(message, isError = false) {
    checkoutStatus.textContent = message;
    checkoutStatus.style.color = isError
        ? "#dc2626"
        : "#64748b";
}

function goToLogin() {
    sessionStorage.removeItem("laptop_token");
    window.location.replace(
        "login.html?return=checkout.html"
    );
}

// Gọi RESTful API có xác thực JWT
async function apiRequest(path, options = {}) {
    const token = sessionStorage.getItem("laptop_token");

    if (!token) {
        goToLogin();
        throw new Error("Bạn cần đăng nhập");
    }

    const response = await fetch(`${API_URL}${path}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            ...options.headers
        }
    });

    if (response.status === 401) {
        goToLogin();
        throw new Error("Phiên đăng nhập hết hạn");
    }

    const result = await response.json();

    if (!response.ok || result.success === false) {
        throw new Error(
            result.message || "Yêu cầu không thành công"
        );
    }

    return result.data;
}

// Hiển thị các laptop trong đơn hàng
function renderOrderSummary(cart) {
    const container =
        document.getElementById("checkoutItems");

    container.replaceChildren();

    for (const item of cart.items) {
        const row = document.createElement("div");
        row.className = "checkout-item";

        const name = document.createElement("span");
        name.textContent =
            `${item.name} × ${item.quantity}`;

        const subtotal = document.createElement("strong");
        subtotal.textContent = formatPrice(item.subtotal);

        row.append(name, subtotal);
        container.appendChild(row);
    }

    document.getElementById("checkoutTotal")
        .textContent = formatPrice(cart.total);
}

// ==============================================
// HIỂN THỊ GIẢM GIÁ VÀ PHÍ VẬN CHUYỂN
// ==============================================


function renderPriceQuote(quote) {

    // 1. Tiền sản phẩm trước khuyến mãi
    document.getElementById("checkoutSubtotal")
        .textContent = formatPrice(
            quote.subtotal_amount
        );

    // 2. Giảm giá tự động theo sản phẩm
    document.getElementById(
        "checkoutAutomaticDiscount"
    ).textContent =
        "-" + formatPrice(
            quote.automatic_discount_amount
        );

    // 3. Giảm thêm bằng mã khuyến mãi
    document.getElementById(
        "checkoutCouponDiscount"
    ).textContent =
        "-" + formatPrice(
            quote.coupon_discount_amount
        );

    // 4. Phí vận chuyển
    document.getElementById("checkoutShipping")
        .textContent =
            Number(quote.shipping_fee) === 0
                ? "Miễn phí"
                : formatPrice(quote.shipping_fee);

    // 5. Tổng tiền khách thực sự thanh toán
    document.getElementById("checkoutTotal")
        .textContent = formatPrice(
            quote.total_amount
        );
}

// ==============================================
// BACKEND TÍNH LẠI TỔNG TIỀN TỪ GIỎ HÀNG
// ==============================================

async function refreshPriceQuote() {
    const version = ++quoteRequestVersion;

    currentQuote = null;
    placeOrderButton.disabled = true;

    const promoCode = document
        .getElementById("promoCode")
        .value.trim().toUpperCase();

    const message = document.getElementById(
        "promoMessage"
    );

    message.textContent =
        "Đang kiểm tra mã và tính phí vận chuyển...";

    message.style.color = "#64748b";

    try {
        const quote = await apiRequest(
            "/orders/quote",
            {
                method: "POST",
                body: JSON.stringify({
                    cart_item_ids: selectedCartItemIds,
                    promo_code: promoCode
                })
            }
        );

        // Bỏ qua phản hồi cũ nếu khách nhập mã mới.
        if (version !== quoteRequestVersion) return;

        currentQuote = quote;
        renderPriceQuote(quote);

        message.textContent = quote.promotion_code
            ? `Đã áp dụng mã ${quote.promotion_code}.`
            : "Đã cập nhật phí vận chuyển.";

        message.style.color = "#15803d";

        showStatus("");
        placeOrderButton.disabled = false;

    } catch (error) {
        if (version !== quoteRequestVersion) return;

        message.textContent = error.message;
        message.style.color = "#dc2626";

        showStatus(
            "Chưa thể tính tổng tiền. Kiểm tra mã giảm giá hoặc giỏ hàng.",
            true
        );
    }
}

// Tải giỏ hàng và thông tin khách hàng
async function loadCheckout() {
    try {
        const [cart, user] = await Promise.all([
            apiRequest("/cart"),
            apiRequest("/auth/me")
        ]);

        if (!Array.isArray(cart.items) ||
            cart.items.length === 0) {
            showStatus(
                "Giỏ hàng đang trống. Vui lòng chọn laptop trước."
            );
            return;
        }

// Chỉ hiển thị những sản phẩm đã chọn ở giỏ hàng
selectedCartItemIds = readSelectedCartItemIds();

if (selectedCartItemIds.length === 0) {
    throw new Error(
        "Bạn chưa chọn sản phẩm. Vui lòng quay lại giỏ hàng."
    );
}

const selectedSet = new Set(selectedCartItemIds);

const selectedItems = cart.items.filter(item =>
    selectedSet.has(Number(item.id))
);

if (selectedItems.length !== selectedSet.size) {
    throw new Error(
        "Giỏ hàng đã thay đổi. Vui lòng chọn lại sản phẩm."
    );
}

if (selectedItems.some(item =>
    Number(item.is_active) !== 1 ||
    Number(item.quantity) > Number(item.stock)
)) {
    throw new Error(
        "Có sản phẩm không đủ hàng. Vui lòng kiểm tra giỏ hàng."
    );
}

// Tổng tiền tạm tính của các sản phẩm được chọn
currentCart = {
    ...cart,
    items: selectedItems,
    total: selectedItems.reduce(
        (sum, item) => sum + Number(item.subtotal),
        0
    )
};

        // Sử dụng thông tin mặc định hoặc địa chỉ khác
        checkoutAddressPicker.setCustomer(user);

        renderOrderSummary(currentCart);

        checkoutContent.hidden = false;
        showStatus("");
        await refreshPriceQuote();

    } catch (error) {
        showStatus(error.message, true);
    }
}

// Khách nhấn Áp dụng mã.
document.getElementById("applyPromo")
    .addEventListener("click", refreshPriceQuote);

// HỦY MÃ GIẢM GIÁ
document.getElementById("cancelPromo")
    .addEventListener("click", async () => {

        const input = document.getElementById("promoCode");
        const button = document.getElementById("cancelPromo");

        button.disabled = true;

        // Xóa mã đã nhập
        input.value = "";

        try {
            // Tính lại tổng tiền KHÔNG có mã giảm giá.
            // Khuyến mãi tự động của sản phẩm vẫn áp dụng.
            await refreshPriceQuote();

        } finally {
            button.disabled = false;
        }
    });

// Khi đang sửa mã thì chưa cho đặt hàng,
// tránh nhầm mã mới chưa được áp dụng.
document.getElementById("promoCode")
    .addEventListener("input", () => {

        quoteRequestVersion++;
        currentQuote = null;

        placeOrderButton.disabled = true;

        document.getElementById("promoMessage")
            .textContent =
            "Nhấn Áp dụng để cập nhật tổng tiền.";
    });
// Gửi đơn hàng đến backend
checkoutForm.addEventListener("submit", async (event) => {
    event.preventDefault();

            if (
            submitting ||
            !currentCart ||
            !currentQuote
        ) return;

    const receiver_name = document
        .getElementById("receiver_name").value.trim();

    const receiver_phone = document
        .getElementById("receiver_phone").value.trim();

        // Lấy địa chỉ nhận hàng theo lựa chọn của khách
        let shipping_address;

        try {
            shipping_address = checkoutAddressPicker.getValue();
        } catch (error) {
            showStatus(error.message, true);
            return;
        }

    // Lấy phương thức thanh toán khách hàng đã chọn
    const payment_method = checkoutForm
        .querySelector('input[name="payment_method"]:checked')
        ?.value;

    if (!["cod", "bank_transfer"].includes(payment_method)) {
        showStatus("Vui lòng chọn phương thức thanh toán.", true);
        return;
    }

    submitting = true;
    placeOrderButton.disabled = true;
    placeOrderButton.textContent = "Đang đặt hàng...";
    showStatus("");


try {
    // 1. Tạo đơn hàng từ các sản phẩm đã chọn
    const order = await apiRequest("/orders", {
        method: "POST",

        body: JSON.stringify({
            receiver_name,
            receiver_phone,
            shipping_address,
            payment_method,

            cart_item_ids: selectedCartItemIds,

            // Chỉ gửi mã đã được Backend xác nhận.
            promo_code: currentQuote.promotion_code,

            // Backend kiểm tra lại giá trước khi tạo đơn.
            expected_total: currentQuote.total_amount
        })
    });

    // 2. Chỉ xóa lựa chọn sau khi tạo đơn thành công
    sessionStorage.removeItem(
        "laptop_checkout_item_ids"
    );

    
    // 3. Hiển thị thông báo đặt hàng thành công
    checkoutContent.hidden = true;

    const success = document.getElementById("orderSuccess");
    const successTitle = document.getElementById("orderSuccessTitle");
    const successText = document.getElementById("orderSuccessText");
    const bankBox = document.getElementById("bankTransferBox");
    const paymentSuccess = document.getElementById("paymentSuccessMessage");

    success.hidden = false;
    bankBox.hidden = true;
    paymentSuccess.hidden = true;

    const storedMethod = order.payment_method;

    successTitle.textContent = "🛒 Đặt hàng thành công!";

    successText.textContent =
        `Mã đơn hàng: #${order.id}. ` +
        `Tổng tiền: ${formatPrice(order.total_amount)}. ` +
        (storedMethod === "bank_transfer"
            ? "Vui lòng quét mã VietQR bên dưới để thanh toán."
            : "Bạn sẽ thanh toán khi nhận hàng.");

    if (storedMethod !== payment_method) {
        showStatus(
            "Đơn đã tạo nhưng phương thức thanh toán không khớp lựa chọn.",
            true
        );
        return;
    }

    // COD không cần tạo QR hoặc theo dõi thanh toán
    if (payment_method === "cod") {
        return;
    }

    bankBox.hidden = false;

    const qrImage = document.getElementById("paymentQrImage");
    const note = document.getElementById("paymentTransferNote");
    const qrMessage = document.getElementById("paymentQrMessage");

    qrMessage.textContent = "Đang tải mã VietQR...";
    qrImage.hidden = true;

    // Tự kiểm tra trạng thái thanh toán từ Backend mỗi 3 giây
    window.watchPayment(
        order.id,
        async (id) => apiRequest(`/orders/${id}`),

        (latestOrder) => {
            if (latestOrder.payment_status === "paid") {
                bankBox.hidden = true;

                successTitle.textContent = "🎉 Thanh toán thành công!";

                successText.textContent =
                    `Đơn hàng #${order.id} đã được thanh toán thành công. ` +
                    "Cửa hàng sẽ tiếp tục xác nhận và xử lý đơn hàng.";

                paymentSuccess.hidden = false;
            }

            if (latestOrder.status === "cancelled") {
                qrMessage.textContent =
                    "Đơn hàng đã bị hủy. Vui lòng liên hệ cửa hàng nếu bạn đã chuyển khoản.";
            }
        },

        () => {
            qrMessage.textContent =
                "Chưa nhận được xác nhận thanh toán. " +
                "Bạn có thể tiếp tục chờ hoặc kiểm tra lại sau.";
        }
    );

    // Lấy thông tin QR
    try {
        const payment = await apiRequest(
            `/orders/${order.id}/payment`
        );

        note.textContent =
            `Số tiền: ${formatPrice(payment.amount)}. ` +
            `Nội dung chuyển khoản: ${payment.transfer_note}`;

        qrImage.onload = () => {
            qrImage.hidden = false;
            qrMessage.textContent =
                "Quét QR để chuyển khoản. Trang sẽ tự kiểm tra trạng thái thanh toán.";
        };

        qrImage.onerror = () => {
            qrImage.hidden = true;
            qrMessage.textContent =
                "Không tải được ảnh QR. Vui lòng kiểm tra cấu hình VietQR.";
        };

        qrImage.src = payment.qr_url;

    } catch (qrError) {
        qrMessage.textContent =
            "Đơn hàng đã được tạo nhưng chưa tải được QR. " +
            "Không đặt lại đơn. Vui lòng xem lịch sử đơn hàng.";

        console.error("Lỗi VietQR:", qrError);
    }

    } catch (error) {
        showStatus(
            error.message +
            " Nếu yêu cầu bị mất kết nối, hãy kiểm tra " +
            "lịch sử đơn hàng trước khi thử lại.",
            true
        );
    } finally {
        submitting = false;
        placeOrderButton.disabled = !currentQuote;
        placeOrderButton.textContent = "Xác nhận đặt hàng";
    }
});

loadCheckout();
