
const pool = require("../config/database");

async function getProducts() {
    const [rows] = await pool.query(`
        SELECT
            id,
            name,
            brand,
            price,
            stock,
            auto_discount_percent
        FROM products
        WHERE is_active = 1
        ORDER BY id DESC
    `);

    return rows;
}

async function setDiscount(productId, percent) {
    const [[product]] = await pool.query(
        `SELECT id
         FROM products
         WHERE id = ? AND is_active = 1`,
        [productId]
    );

    if (!product) {
        const error = new Error(
            "Không tìm thấy laptop đang kinh doanh"
        );
        error.statusCode = 404;
        throw error;
    }

    await pool.query(
        `UPDATE products
         SET auto_discount_percent = ?
         WHERE id = ? AND is_active = 1`,
        [percent, productId]
    );

    return {
        product_id: productId,
        auto_discount_percent: percent
    };
}

module.exports = {
    getProducts,
    setDiscount
};
