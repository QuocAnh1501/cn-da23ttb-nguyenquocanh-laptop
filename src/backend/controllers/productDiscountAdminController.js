
const model =
    require("../models/productDiscountAdminModel");

function fail(message, statusCode = 400) {
    const error = new Error(message);
    error.statusCode = statusCode;
    throw error;
}

// GET /api/admin/pricing/product-discounts
async function list(req, res, next) {
    try {
        res.json({
            success: true,
            data: await model.getProducts()
        });
    } catch (error) {
        next(error);
    }
}

// PUT /api/admin/pricing/product-discounts/:id
async function update(req, res, next) {
    try {
        const rawId = String(req.params.id);

        if (!/^[1-9]\d*$/.test(rawId)) {
            fail("ID sản phẩm không hợp lệ");
        }

        const id = Number(rawId);

        if (!Number.isSafeInteger(id)) {
            fail("ID sản phẩm không hợp lệ");
        }

        const percent = req.body?.percent;

        if (
            typeof percent !== "number" ||
            !Number.isFinite(percent) ||
            percent < 0 ||
            percent > 50 ||
            Math.abs(
                percent * 100 - Math.round(percent * 100)
            ) > 0.000001
        ) {
            fail(
                "Mức giảm phải từ 0% đến 50%, " +
                "tối đa 2 chữ số thập phân"
            );
        }

        const result = await model.setDiscount(
            id,
            percent
        );

        res.json({
            success: true,
            message: "Đã cập nhật giảm giá sản phẩm",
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
