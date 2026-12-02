
const model = require("../models/showcaseAdminModel");

function makeError(message, statusCode = 400) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

// ============================================
// GET /api/admin/showcase
// ============================================

async function list(req, res, next) {
    try {
        const products = await model.getProducts();

        res.json({
            success: true,
            data: products
        });

    } catch (error) {
        next(error);
    }
}

// ============================================
// PATCH /api/admin/showcase/:id
// ============================================

async function update(req, res, next) {
    try {
        const rawId = String(req.params.id);

        if (!/^[1-9]\d*$/.test(rawId)) {
            throw makeError("ID không hợp lệ");
        }

        const productId = Number(rawId);

        if (!Number.isSafeInteger(productId)) {
            throw makeError("ID không hợp lệ");
        }

        const { section, mode } = req.body || {};

        if (!["featured", "best_sellers"].includes(section)) {
            throw makeError(
                "Khu vực sản phẩm không hợp lệ"
            );
        }

        const allowedModes = section === "featured"
            ? ["auto", "pin", "hide"]
            : ["auto", "hide"];

        if (!allowedModes.includes(mode)) {
            throw makeError(
                "Trạng thái hiển thị không hợp lệ"
            );
        }

        const result = await model.updateMode(
            productId,
            section,
            mode,
            req.user.id
        );

        res.json({
            success: true,
            message: "Đã cập nhật hiển thị sản phẩm",
            data: result
        });

    } catch (error) {
        next(error);
    }
}

module.exports = {
    list,
    update
};
