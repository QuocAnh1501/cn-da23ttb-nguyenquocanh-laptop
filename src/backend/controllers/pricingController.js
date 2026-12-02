
const pool = require("../config/database");
const model = require("../models/pricingModel");

function fail(message, statusCode = 400) {
    const error = new Error(message);
    error.statusCode = statusCode;
    throw error;
}

function idOf(raw) {
    if (!/^[1-9]\d*$/.test(String(raw))) {
        fail("ID không hợp lệ");
    }

    const id = Number(raw);

    if (!Number.isSafeInteger(id)) {
        fail("ID không hợp lệ");
    }

    return id;
}

function selectedIds(data) {
    const ids = data?.cart_item_ids;

    if (
        !Array.isArray(ids) ||
        ids.length < 1 ||
        ids.length > 100 ||
        !ids.every(id =>
            typeof id === "number" &&
            Number.isSafeInteger(id) &&
            id > 0
        ) ||
        new Set(ids).size !== ids.length
    ) {
        fail("Danh sách sản phẩm thanh toán không hợp lệ");
    }

    return ids;
}

// ==============================================
// POST /api/orders/quote
// Tính tiền dự kiến từ giỏ hàng của chính khách.
// ==============================================

async function quote(req, res, next) {
    try {
        const ids = selectedIds(req.body);
        const placeholders = ids.map(() => "?").join(",");

        const [rows] = await pool.query(
            `SELECT
                ci.id,
                ci.quantity,
                p.id AS product_id,
                p.name,
                p.price,
                p.auto_discount_percent,
                p.stock,
                p.is_active
             FROM carts c
             INNER JOIN cart_items ci
                ON ci.cart_id = c.id
             INNER JOIN products p
                ON p.id = ci.product_id
             WHERE c.user_id = ?
               AND ci.id IN (${placeholders})`,
            [req.user.id, ...ids]
        );

        if (rows.length !== ids.length) {
            fail(
                "Giỏ hàng đã thay đổi. Vui lòng quay lại giỏ.",
                409
            );
        }

        let subtotal = 0n;

        for (const item of rows) {
            const quantity = Number(item.quantity);

            if (
                Number(item.is_active) !== 1 ||
                !Number.isSafeInteger(quantity) ||
                quantity < 1 ||
                quantity > Number(item.stock)
            ) {
                fail(
                    `Laptop ${item.name} không đủ tồn kho`,
                    409
                );
            }

            subtotal +=
                model.cents(item.price) * BigInt(quantity);
        }


        const pricing = await model.calculate(
            pool,
            subtotal,
            req.body?.promo_code,
            false,

            // Dữ liệu giá và giảm giá đọc từ MariaDB.
            rows.map(item => ({
                productId: item.product_id,
                quantity: Number(item.quantity),
                unitPrice: item.price,
                discountPercent: item.auto_discount_percent
            }))
        );

        res.json({
            success: true,
            data: model.publicQuote(pricing)
        });

    } catch (error) {
        next(error);
    }
}

// GET /api/admin/pricing
async function adminList(req, res, next) {
    try {
        res.json({
            success: true,
            data: await model.listAdmin()
        });
    } catch (error) {
        next(error);
    }
}

// PUT /api/admin/pricing/shipping
async function adminSettings(req, res, next) {
    try {
        res.json({
            success: true,
            data: await model.updateSettings(req.body)
        });
    } catch (error) {
        next(error);
    }
}

// POST /api/admin/pricing/promotions
async function adminCreate(req, res, next) {
    try {
        res.status(201).json({
            success: true,
            data: await model.createPromo(req.body)
        });
    } catch (error) {
        next(error);
    }
}

// PUT /api/admin/pricing/promotions/:id
async function adminUpdate(req, res, next) {
    try {
        res.json({
            success: true,
            data: await model.updatePromo(
                idOf(req.params.id),
                req.body
            )
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    quote,
    adminList,
    adminSettings,
    adminCreate,
    adminUpdate
};
