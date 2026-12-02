
const pool = require("../config/database");

function makeError(message, statusCode = 400) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

// ===========================================
// LẤY DANH SÁCH SẢN PHẨM VÀ THỐNG KÊ THỰC
// ===========================================

async function getProducts() {
    const [rows] = await pool.query(`
        SELECT
            p.id,
            p.name,
            p.brand,
            p.price,
            p.stock,
            p.image_url,

            COALESCE(f.likes_count, 0)
                AS likes_count,

            COALESCE(s.sold_quantity, 0)
                AS sold_quantity,

            COALESCE(r.featured_mode, 'auto')
                AS featured_mode,

            COALESCE(r.bestseller_mode, 'auto')
                AS bestseller_mode

        FROM products p

        LEFT JOIN (
            SELECT
                product_id,
                COUNT(*) AS likes_count
            FROM product_favorites
            GROUP BY product_id
        ) f ON f.product_id = p.id

        LEFT JOIN (
            SELECT
                oi.product_id,
                SUM(oi.quantity) AS sold_quantity
            FROM order_items oi
            INNER JOIN orders o
                ON o.id = oi.order_id
            WHERE o.status = 'delivered'
              AND o.payment_status = 'paid'
            GROUP BY oi.product_id
        ) s ON s.product_id = p.id

        LEFT JOIN product_showcase_rules r
            ON r.product_id = p.id

        WHERE p.is_active = 1

        ORDER BY p.id DESC
    `);

    return rows;
}

// ===========================================
// ADMIN CẬP NHẬT CHẾ ĐỘ HIỂN THỊ
// ===========================================

async function updateMode(
    productId,
    section,
    mode,
    adminId
) {
    // Chỉ sử dụng tên cột trong danh sách cố định.
    // Không đưa tên cột trực tiếp từ request vào SQL.
    const column = section === "featured"
        ? "featured_mode"
        : "bestseller_mode";

    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        const [[product]] = await connection.query(
            `SELECT id
             FROM products
             WHERE id = ?
               AND is_active = 1
             FOR UPDATE`,
            [productId]
        );

        if (!product) {
            throw makeError(
                "Sản phẩm không tồn tại hoặc đã ngừng bán",
                404
            );
        }

        await connection.query(
            `INSERT INTO product_showcase_rules
                (product_id, ${column}, updated_by)
             VALUES (?, ?, ?)
             ON DUPLICATE KEY UPDATE
                ${column} = VALUES(${column}),
                updated_by = VALUES(updated_by)`,
            [
                productId,
                mode,
                adminId
            ]
        );

        await connection.commit();

        return {
            product_id: productId,
            section,
            mode
        };

    } catch (error) {
        await connection.rollback();
        throw error;

    } finally {
        connection.release();
    }
}

module.exports = {
    getProducts,
    updateMode
};
