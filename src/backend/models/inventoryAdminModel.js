
const pool = require("../config/database");

function makeError(message, statusCode = 400) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

// ==============================================
// 1. DANH SÁCH TỒN KHO
// ==============================================

async function listProducts() {
    const [rows] = await pool.query(`
        SELECT
            p.id,
            p.name,
            p.brand,
            p.stock,
            p.is_active,
            p.image_url,
            c.name AS category_name
        FROM products p
        LEFT JOIN categories c
            ON c.id = p.category_id
        ORDER BY
            p.is_active DESC,
            p.stock ASC,
            p.id DESC
    `);

    return rows;
}

// ==============================================
// 2. LỊCH SỬ NHẬP HÀNG VÀ KIỂM KÊ
// ==============================================

async function listMovements(productId = null) {
    const where = productId
        ? "WHERE m.product_id = ?"
        : "";

    const [rows] = await pool.query(`
        SELECT
            m.id,
            m.product_id,
            p.name AS product_name,
            m.admin_id,
            u.full_name AS admin_name,
            m.movement_type,
            m.quantity_change,
            m.stock_before,
            m.stock_after,
            m.note,
            m.created_at
        FROM inventory_movements m
        JOIN products p
            ON p.id = m.product_id
        LEFT JOIN users u
            ON u.id = m.admin_id
        ${where}
        ORDER BY m.id DESC
        LIMIT 100
    `, productId ? [productId] : []);

    return rows;
}

// ==============================================
// 3. NHẬP HÀNG HOẶC KIỂM KÊ
// ==============================================

async function changeStock({
    productId,
    adminId,
    mode,
    quantity,
    note
}) {
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        // Khóa dòng sản phẩm để tránh cập nhật đồng thời
        const [[product]] = await connection.query(
            `SELECT id, name, stock
             FROM products
             WHERE id = ?
             FOR UPDATE`,
            [productId]
        );

        if (!product) {
            throw makeError(
                "Không tìm thấy sản phẩm",
                404
            );
        }

        const stockBefore = Number(product.stock);

        // Nhập thêm: cộng số lượng
        // Kiểm kê: đặt lại số lượng thực tế
        const stockAfter = mode === "restock"
            ? stockBefore + quantity
            : quantity;

        if (
            !Number.isSafeInteger(stockAfter) ||
            stockAfter < 0 ||
            stockAfter > 4294967295
        ) {
            throw makeError(
                "Số lượng tồn kho vượt giới hạn"
            );
        }

        const delta = stockAfter - stockBefore;

        if (delta === 0) {
            throw makeError(
                "Tồn kho không thay đổi",
                409
            );
        }

        // Cập nhật số lượng sản phẩm
        await connection.query(
            `UPDATE products
             SET stock = ?
             WHERE id = ?`,
            [stockAfter, productId]
        );

        // Lưu lịch sử thay đổi tồn kho
        await connection.query(`
            INSERT INTO inventory_movements (
                product_id,
                admin_id,
                movement_type,
                quantity_change,
                stock_before,
                stock_after,
                note
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `, [
            productId,
            adminId,
            mode === "restock"
                ? "restock"
                : "adjustment",
            delta,
            stockBefore,
            stockAfter,
            note
        ]);

        await connection.commit();

        return {
            product_id: productId,
            name: product.name,
            stock_before: stockBefore,
            stock_after: stockAfter,
            quantity_change: delta
        };

    } catch (error) {
        await connection.rollback();
        throw error;

    } finally {
        connection.release();
    }
}

module.exports = {
    listProducts,
    listMovements,
    changeStock
};
