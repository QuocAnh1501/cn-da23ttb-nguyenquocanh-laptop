
const model = require("../models/inventoryAdminModel");

function makeError(message, statusCode = 400) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

function validId(raw) {
    const text = String(raw);

    if (!/^[1-9]\d*$/.test(text)) {
        throw makeError("ID sản phẩm không hợp lệ");
    }

    const id = Number(text);

    if (!Number.isSafeInteger(id)) {
        throw makeError("ID sản phẩm không hợp lệ");
    }

    return id;
}

// ==============================================
// GET /api/admin/inventory
// ==============================================

async function inventory(req, res, next) {
    try {
        const products = await model.listProducts();

        // Chỉ thống kê sản phẩm đang kinh doanh
        const active = products.filter(
            product => Number(product.is_active) === 1
        );

        const totalUnits = active.reduce(
            (sum, product) =>
                sum + Number(product.stock),
            0
        );

        const lowStock = active.filter(
            product =>
                Number(product.stock) > 0 &&
                Number(product.stock) <= 5
        ).length;

        const outOfStock = active.filter(
            product => Number(product.stock) === 0
        ).length;

        res.json({
            success: true,
            data: {
                products,
                summary: {
                    active_products: active.length,
                    total_units: totalUnits,
                    low_stock: lowStock,
                    out_of_stock: outOfStock
                }
            }
        });

    } catch (error) {
        next(error);
    }
}

// ==============================================
// GET /api/admin/inventory/history
// ==============================================

async function history(req, res, next) {
    try {
        const productId = req.query.product_id
            ? validId(req.query.product_id)
            : null;

        const rows = await model.listMovements(
            productId
        );

        res.json({
            success: true,
            data: rows
        });

    } catch (error) {
        next(error);
    }
}

// ==============================================
// POST /api/admin/inventory/:id/adjust
// ==============================================

async function adjust(req, res, next) {
    try {
        const productId = validId(req.params.id);

        const {
            mode,
            quantity,
            note
        } = req.body || {};

        if (!["restock", "set"].includes(mode)) {
            throw makeError(
                "Hình thức phải là restock hoặc set"
            );
        }

        if (
            typeof quantity !== "number" ||
            !Number.isSafeInteger(quantity) ||
            quantity < 0 ||
            quantity > 4294967295 ||
            (
                mode === "restock" &&
                (quantity < 1 || quantity > 1000000)
            )
        ) {
            throw makeError(
                "Số lượng không hợp lệ. " +
                "Nhập thêm tối đa 1 triệu máy/lần"
            );
        }

        if (
            typeof note !== "string" ||
            note.trim().length < 3 ||
            note.trim().length > 255
        ) {
            throw makeError(
                "Ghi chú phải từ 3 đến 255 ký tự"
            );
        }

        const result = await model.changeStock({
            productId,
            adminId: req.user.id,
            mode,
            quantity,
            note: note.trim()
        });

        res.json({
            success: true,
            message: "Cập nhật tồn kho thành công",
            data: result
        });

    } catch (error) {
        next(error);
    }
}

module.exports = {
    inventory,
    history,
    adjust
};
