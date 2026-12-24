
const orderService = require("../services/orderService");

// POST /api/orders
async function createOrder(req, res, next) {
    try {
        const order = await orderService.createOrder(
            req.user.id,
            req.body
        );

        return res.status(201).json({
            success: true,
            message: "Đặt hàng thành công",
            data: order
        });
    } catch (error) {
        next(error);
    }
}

// GET /api/orders/my
async function getMyOrders(req, res, next) {
    try {
        const orders = await orderService.getMyOrders(
            req.user.id
        );

        return res.status(200).json({
            success: true,
            message: "Lấy lịch sử đơn hàng thành công",
            data: orders
        });
    } catch (error) {
        next(error);
    }
}

// GET /api/orders/:id
async function getOrderDetail(req, res, next) {
    try {
        const order = await orderService.getOrderDetail(
            req.params.id,
            req.user
        );

        return res.status(200).json({
            success: true,
            message: "Lấy chi tiết đơn hàng thành công",
            data: order
        });
    } catch (error) {
        next(error);
    }
}

// GET /api/orders/admin/all
async function getAllOrders(req, res, next) {
    try {
        const orders = await orderService.getAllOrders();

        return res.status(200).json({
            success: true,
            message: "Lấy danh sách đơn hàng thành công",
            data: orders
        });
    } catch (error) {
        next(error);
    }
}


async function updateOrderStatus(req, res, next) {
    try {
        const order = await orderService.updateOrderStatus(
            req.params.id,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: "Cập nhật trạng thái đơn hàng thành công",
            data: order
        });
    } catch (error) {
        next(error);
    }
}

const paymentService = require("../services/paymentService");


async function getOrderPayment(req, res, next) {
    try {
        // Kiểm tra quyền sở hữu đơn hàng hoặc quyền Admin
        const order = await orderService.getOrderDetail(
            req.params.id,
            req.user
        );

        if (order.payment_method !== "bank_transfer") {
            const error = new Error(
                "Đơn hàng không sử dụng chuyển khoản"
            );
            error.statusCode = 400;
            throw error;
        }

        // Không cấp QR nếu đơn đã hủy hoặc đã thanh toán
        if (
            order.status === "cancelled" ||
            order.payment_status === "paid"
        ) {
            const error = new Error(
                "Đơn hàng không còn cần thanh toán"
            );
            error.statusCode = 409;
            throw error;
        }

        // Kiểm tra thời hạn thanh toán 24 giờ
        const pool = require("../config/database");

        const [timeRows] = await pool.query(
            `SELECT
                CASE
                    WHEN UTC_TIMESTAMP() >
                         DATE_ADD(created_at, INTERVAL 24 HOUR)
                    THEN 1
                    ELSE 0
                END AS payment_expired
             FROM orders
             WHERE id = ?`,
            [req.params.id]
        );

        if (
            !timeRows.length ||
            Number(timeRows[0].payment_expired) === 1
        ) {
            const error = new Error(
                "Đơn hàng đã hết hạn thanh toán 24 giờ"
            );
            error.statusCode = 409;
            throw error;
        }

        // Tạo thông tin QR chuyển khoản
        const payment = paymentService.getBankTransferInfo(order);

        return res.status(200).json({
            success: true,
            message: "Lấy thông tin thanh toán thành công",
            data: payment
        });

    } catch (error) {
        next(error);
    }
}

async function confirmBankTransfer(req, res, next) {
    try {
        const order =
            await orderService.confirmBankTransferPayment(
                req.params.id,
                req.body
            );

        return res.status(200).json({
            success: true,
            message: "Đã xác nhận nhận tiền chuyển khoản",
            data: order
        });
    } catch (error) {
        next(error);
    }
}
// Khách hàng hủy đơn hàng của mình
async function cancelMyOrder(req, res, next) {
    try {
        const order = await orderService.updateOrderStatus(
            req.params.id,
            {
                status: "cancelled",
                not_transferred: req.body?.not_transferred
            },
            req.user.id
        );

        return res.status(200).json({
            success: true,
            message: "Hủy đơn hàng thành công",
            data: order
        });

    } catch (error) {
        next(error);
    }
}

module.exports = {
    createOrder,
    getMyOrders,
    getOrderDetail,
    getAllOrders,
    updateOrderStatus,
    getOrderPayment,
    confirmBankTransfer,
    cancelMyOrder
};
