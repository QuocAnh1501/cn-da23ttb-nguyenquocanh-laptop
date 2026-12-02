
const pricingModel = require("../models/pricingModel");
const pool = require("../config/database");
const orderModel = require("../models/orderModel");

// ==================================================
// HÀM HỖ TRỢ
// ==================================================

function createError(message, statusCode = 400) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

function validateId(value) {
    const id = Number(value);

    if (!Number.isSafeInteger(id) || id <= 0) {
        throw createError("ID không hợp lệ");
    }

    return id;
}

// Chuyển giá DECIMAL sang đơn vị nhỏ nhất
function toCents(value) {
    const str = String(value);

    if (!/^\d{1,13}(\.\d{1,2})?$/.test(str)) {
        throw createError("Giá sản phẩm không hợp lệ");
    }

    const [whole, decimal = ""] = str.split(".");

    return BigInt(whole) * 100n +
        BigInt(decimal.padEnd(2, "0"));
}

function fromCents(value) {
    return (
        `${value / 100n}.` +
        String(value % 100n).padStart(2, "0")
    );
}

// ==================================================
// 1. TẠO ĐƠN HÀNG TỪ GIỎ
// ==================================================

async function createOrder(userId, data) {
    const validUserId = validateId(userId);

    if (
        !data ||
        typeof data !== "object" ||
        Array.isArray(data)
    ) {
        throw createError(
            "Thông tin đặt hàng không hợp lệ"
        );
    }

    const {
        receiver_name,
        receiver_phone,
        shipping_address,
        payment_method = "cod"
    } = data;

    if (
        !["cod", "bank_transfer"]
            .includes(payment_method)
    ) {
        throw createError(
            "Phương thức thanh toán không hợp lệ"
        );
    }

    // Danh sách dòng giỏ hàng được chọn
    const cartItemIds = data.cart_item_ids;

    if (
        !Array.isArray(cartItemIds) ||
        cartItemIds.length === 0 ||
        cartItemIds.length > 100 ||
        !cartItemIds.every(id =>
            typeof id === "number" &&
            Number.isSafeInteger(id) &&
            id > 0
        ) ||
        new Set(cartItemIds).size !== cartItemIds.length
    ) {
        throw createError(
            "Danh sách sản phẩm thanh toán không hợp lệ"
        );
    }

    const selectedIdSet = new Set(cartItemIds);

    // Kiểm tra thông tin người nhận
    if (
        typeof receiver_name !== "string" ||
        !receiver_name.trim() ||
        receiver_name.trim().length > 120
    ) {
        throw createError(
            "Tên người nhận không hợp lệ"
        );
    }

    if (
        typeof receiver_phone !== "string" ||
        !/^[0-9+().\s-]{9,20}$/.test(
            receiver_phone.trim()
        )
    ) {
        throw createError(
            "Số điện thoại không hợp lệ"
        );
    }

    if (
        typeof shipping_address !== "string" ||
        shipping_address.trim().length < 5 ||
        shipping_address.trim().length > 1000
    ) {
        throw createError(
            "Địa chỉ giao hàng không hợp lệ"
        );
    }

    const connection = await pool.getConnection();
    let orderId;

    try {
        // ==========================================
        // BẮT ĐẦU TRANSACTION
        // ==========================================

        await connection.beginTransaction();

        // Khóa giỏ hàng của khách
        const cart = await orderModel.findCartForUpdate(
            connection,
            validUserId
        );

        if (!cart) {
            throw createError(
                "Giỏ hàng chưa có sản phẩm"
            );
        }

        // Lấy tất cả dòng giỏ hàng
        const cartItems =
            await orderModel.getCartItemsForUpdate(
                connection,
                cart.id
            );

        if (cartItems.length === 0) {
            throw createError(
                "Giỏ hàng đang trống"
            );
        }

        // Chỉ lấy các sản phẩm khách đã chọn
        const selectedCartItems = cartItems.filter(
            item => selectedIdSet.has(
                Number(item.id)
            )
        );

        if (
            selectedCartItems.length !==
            selectedIdSet.size
        ) {
            throw createError(
                "Có sản phẩm đã chọn không tồn tại " +
                "trong giỏ hàng"
            );
        }

        // ==========================================
        // KIỂM TRA LAPTOP, GIÁ VÀ TỒN KHO
        // ==========================================

        const orderItems = [];
        let totalCents = 0n;

        for (const item of selectedCartItems) {
            const product =
                await orderModel.getProductForUpdate(
                    connection,
                    item.product_id
                );

            if (
                !product ||
                Number(product.is_active) !== 1
            ) {
                throw createError(
                    "Có sản phẩm không còn được bán"
                );
            }

            const quantity = Number(item.quantity);

            if (
                !Number.isSafeInteger(quantity) ||
                quantity <= 0 ||
                quantity > Number(product.stock)
            ) {
                throw createError(
                    `Sản phẩm ${product.name} ` +
                    "không đủ tồn kho"
                );
            }

            // Giá gốc lấy từ MariaDB
            const unitCents = toCents(
                product.price
            );

            if (unitCents <= 0n) {
                throw createError(
                    `Giá sản phẩm ${product.name} ` +
                    "không hợp lệ"
                );
            }

            const subtotalCents =
                unitCents * BigInt(quantity);

            totalCents += subtotalCents;

            if (totalCents > 999999999999999n) {
                throw createError(
                    "Tổng tiền vượt giới hạn cho phép"
                );
            }

            // Lưu thông tin từng laptop
            orderItems.push({
                productId: product.id,
                productName: product.name,
                quantity,

                unitPrice: fromCents(unitCents),

                subtotal: fromCents(subtotalCents),

                // Tỷ lệ giảm giá tự động của Admin
                discountPercent:
                    product.auto_discount_percent ?? "0.00"
            });
        }

        // ==========================================
        // TÍNH GIẢM GIÁ, MÃ KHUYẾN MÃI VÀ PHÍ SHIP
        // ==========================================

        const pricing = await pricingModel.calculate(
            connection,
            totalCents,
            data.promo_code,
            true,
            orderItems
        );

        // Nếu tổng tiền khác với số khách đã thấy,
        // yêu cầu khách cập nhật lại checkout
        if (
            data.expected_total != null &&
            pricingModel.cents(data.expected_total) !==
                pricing.totalCents
        ) {
            throw createError(
                "Tổng tiền vừa thay đổi. " +
                "Vui lòng cập nhật lại đơn trước khi đặt.",
                409
            );
        }

        // ==========================================
        // TẠO ĐƠN HÀNG
        // ==========================================

        orderId = await orderModel.createOrder(
            connection,
            {
                userId: validUserId,

                receiverName: receiver_name.trim(),

                receiverPhone: receiver_phone.trim(),

                shippingAddress:
                    shipping_address.trim(),

                paymentMethod: payment_method,

                // Tổng tiền khách thanh toán
                totalAmount:
                    pricingModel.sqlMoney(
                        pricing.totalCents
                    ),

                // Tiền hàng trước khuyến mãi
                subtotalAmount:
                    pricingModel.sqlMoney(
                        pricing.subtotalCents
                    ),

                // Tổng tiền được giảm
                discountAmount:
                    pricingModel.sqlMoney(
                        pricing.discountCents
                    ),

                // Giảm tự động theo sản phẩm
                automaticDiscountAmount:
                    pricingModel.sqlMoney(
                        pricing.automaticDiscountCents
                    ),

                // Giảm từ mã khách nhập
                couponDiscountAmount:
                    pricingModel.sqlMoney(
                        pricing.couponDiscountCents
                    ),

                // Phí giao hàng
                shippingFee:
                    pricingModel.sqlMoney(
                        pricing.shippingCents
                    ),

                // Thông tin mã khuyến mãi
                promotionId: pricing.promotionId,
                promotionCode: pricing.promotionCode
            }
        );

        // Ghi nhận lượt sử dụng mã trong transaction
        await pricingModel.consume(
            connection,
            pricing.promotionId
        );

        // ==========================================
        // LƯU CHI TIẾT ĐƠN VÀ TRỪ TỒN KHO
        // ==========================================

        for (const item of orderItems) {
            await orderModel.createOrderItem(
                connection,
                {
                    orderId,
                    ...item
                }
            );

            const decreased =
                await orderModel.decreaseStock(
                    connection,
                    item.productId,
                    item.quantity
                );

            if (!decreased) {
                throw createError(
                    "Không thể trừ tồn kho sản phẩm " +
                    item.productName,
                    409
                );
            }
        }

        // ==========================================
        // XÓA CÁC DÒNG GIỎ HÀNG ĐÃ THANH TOÁN
        // ==========================================

        await orderModel.removeSelectedCartItems(
            connection,
            cart.id,
            selectedCartItems.map(item => item.id)
        );

        // Tạo đơn, trừ kho và ghi mã thành công
        await connection.commit();

    } catch (error) {
        await connection.rollback();
        throw error;

    } finally {
        connection.release();
    }

    // ==========================================
    // TRẢ VỀ ĐƠN HÀNG VỪA TẠO
    // ==========================================

    const order = await orderModel.getOrderById(
        orderId
    );

    const items = await orderModel.getOrderItems(
        orderId
    );

    return {
        ...order,
        items
    };
}

// ==================================================
// 2. KHÁCH HÀNG XEM LỊCH SỬ ĐƠN
// ==================================================

async function getMyOrders(userId) {
    return orderModel.getOrdersByUserId(
        validateId(userId)
    );
}

// ==================================================
// 3. XEM CHI TIẾT ĐƠN HÀNG
// ==================================================

async function getOrderDetail(orderId, user) {
    const validId = validateId(orderId);

    const order = await orderModel.getOrderById(
        validId
    );

    if (!order) {
        throw createError(
            "Không tìm thấy đơn hàng",
            404
        );
    }

    // Chủ đơn hàng hoặc Admin mới được xem
    if (
        Number(order.user_id) !== Number(user.id) &&
        user.role !== "admin"
    ) {
        throw createError(
            "Không tìm thấy đơn hàng",
            404
        );
    }

    const items = await orderModel.getOrderItems(
        validId
    );

    return {
        ...order,
        items
    };
}

// ==================================================
// 4. ADMIN XEM TẤT CẢ ĐƠN HÀNG
// ==================================================

async function getAllOrders() {
    return orderModel.getAllOrders();
}

// ==================================================
// 5. CẬP NHẬT TRẠNG THÁI ĐƠN HÀNG
// ==================================================

async function updateOrderStatus(
    orderId,
    data,
    customerId = null
) {
    const validOrderId = validateId(orderId);
    const newStatus = data?.status;

    // Quy trình chuyển trạng thái
    const allowedTransitions = {
        pending: ["confirmed", "cancelled"],
        confirmed: ["shipping", "cancelled"],
        shipping: ["delivered"],
        delivered: [],
        cancelled: []
    };

    if (
        typeof newStatus !== "string" ||
        !Object.prototype.hasOwnProperty.call(
            allowedTransitions,
            newStatus
        )
    ) {
        throw createError(
            "Trạng thái đơn hàng không hợp lệ"
        );
    }

    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        // Khóa đơn hàng
        const order =
            await orderModel.getOrderForUpdate(
                connection,
                validOrderId
            );

        if (!order) {
            throw createError(
                "Không tìm thấy đơn hàng",
                404
            );
        }

        // ==========================================
        // QUYỀN HỦY ĐƠN CỦA KHÁCH HÀNG
        // ==========================================

        if (customerId !== null) {
            if (
                Number(order.user_id) !==
                Number(customerId)
            ) {
                throw createError(
                    "Không tìm thấy đơn hàng",
                    404
                );
            }

            if (newStatus !== "cancelled") {
                throw createError(
                    "Bạn không có quyền cập nhật " +
                    "trạng thái này",
                    403
                );
            }

            // Khách chỉ hủy đơn đang chờ xác nhận
            if (order.status !== "pending") {
                throw createError(
                    "Chỉ được hủy đơn hàng " +
                    "đang chờ xác nhận",
                    409
                );
            }

            // Không tự hủy đơn đã thanh toán
            if (order.payment_status !== "unpaid") {
                throw createError(
                    "Vui lòng liên hệ cửa hàng " +
                    "để xử lý hoàn tiền",
                    409
                );
            }

            // VietQR yêu cầu xác nhận chưa chuyển tiền
            if (
                order.payment_method === "bank_transfer" &&
                data.not_transferred !== true
            ) {
                throw createError(
                    "Bạn cần xác nhận chưa chuyển khoản",
                    409
                );
            }
        }

        // ==========================================
        // KIỂM TRA CHUYỂN TRẠNG THÁI
        // ==========================================

        if (
            !allowedTransitions[order.status] ||
            !allowedTransitions[order.status]
                .includes(newStatus)
        ) {
            throw createError(
                `Không thể chuyển từ ${order.status} ` +
                `sang ${newStatus}`,
                409
            );
        }

        // VietQR phải được xác nhận tiền trước khi giao
        if (
            order.payment_method === "bank_transfer" &&
            order.payment_status !== "paid" &&
            newStatus !== "cancelled"
        ) {
            throw createError(
                "Đơn chuyển khoản chưa được " +
                "xác nhận thanh toán",
                409
            );
        }

        // Chưa hỗ trợ hoàn tiền tự động
        if (
            newStatus === "cancelled" &&
            order.payment_status === "paid"
        ) {
            throw createError(
                "Đơn đã thanh toán cần xử lý " +
                "hoàn tiền trước khi hủy",
                409
            );
        }

        // ==========================================
        // HỦY ĐƠN: HOÀN KHO VÀ LƯỢT MÃ GIẢM GIÁ
        // ==========================================

        if (newStatus === "cancelled") {
            const items =
                await orderModel.getOrderItemsForUpdate(
                    connection,
                    validOrderId
                );

            for (const item of items) {
                await orderModel.restoreStock(
                    connection,
                    item.product_id,
                    item.quantity
                );
            }

            // Trả lại lượt dùng mã trong transaction
            await pricingModel.release(
                connection,
                order.promotion_id
            );
        }

        // ==========================================
        // ĐÁNH DẤU THANH TOÁN CHO ĐƠN COD
        // ==========================================

        const paymentStatus =
            newStatus === "delivered" &&
            order.payment_method === "cod"
                ? "paid"
                : order.payment_status;

        await orderModel.updateOrderStatus(
            connection,
            validOrderId,
            newStatus,
            paymentStatus
        );

        await connection.commit();

    } catch (error) {
        await connection.rollback();
        throw error;

    } finally {
        connection.release();
    }

    const updatedOrder =
        await orderModel.getOrderById(
            validOrderId
        );

    const items = await orderModel.getOrderItems(
        validOrderId
    );

    return {
        ...updatedOrder,
        items
    };
}

// ==================================================
// 6. ADMIN XÁC NHẬN THANH TOÁN VIETQR
// ==================================================

async function confirmBankTransferPayment(
    orderId,
    data
) {
    const validOrderId = validateId(orderId);

    if (data?.verified !== true) {
        throw createError(
            "Admin phải xác nhận đã kiểm tra " +
            "giao dịch ngân hàng"
        );
    }

    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        // Khóa đơn hàng khi xác nhận
        const order =
            await orderModel.getOrderForUpdate(
                connection,
                validOrderId
            );

        if (!order) {
            throw createError(
                "Không tìm thấy đơn hàng",
                404
            );
        }

        if (order.payment_method !== "bank_transfer") {
            throw createError(
                "Đơn hàng không thanh toán " +
                "bằng chuyển khoản"
            );
        }

        if (order.status === "cancelled") {
            throw createError(
                "Không thể xác nhận thanh toán " +
                "cho đơn đã hủy",
                409
            );
        }

        if (order.payment_status === "paid") {
            throw createError(
                "Đơn hàng đã được xác nhận thanh toán",
                409
            );
        }

        const updated =
            await orderModel.markBankTransferPaid(
                connection,
                validOrderId
            );

        if (!updated) {
            throw createError(
                "Không thể cập nhật thanh toán",
                409
            );
        }

        await connection.commit();

    } catch (error) {
        await connection.rollback();
        throw error;

    } finally {
        connection.release();
    }

    return orderModel.getOrderById(
        validOrderId
    );
}

// ==================================================
// 7. EXPORT CÁC HÀM SERVICE
// ==================================================

module.exports = {
    createOrder,
    getMyOrders,
    getOrderDetail,
    getAllOrders,
    updateOrderStatus,
    confirmBankTransferPayment
};
