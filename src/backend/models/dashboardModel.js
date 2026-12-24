
const pool = require("../config/database");

// Lấy các chỉ số tổng quan kinh doanh
async function getBusinessOverview() {
    const [[row]] = await pool.query(`
        SELECT
            COUNT(*) AS total_orders,

            SUM(
                CASE
                    WHEN status = 'pending' THEN 1
                    ELSE 0
                END
            ) AS pending_orders,

            SUM(
                CASE
                    WHEN order_type = 'preorder' THEN 1
                    ELSE 0
                END
            ) AS preorder_orders

        FROM orders
        WHERE status <> 'cancelled'
    `);

    return {
        total_orders: Number(row.total_orders || 0),
        pending_orders: Number(row.pending_orders || 0),
        preorder_orders: Number(row.preorder_orders || 0)
    };
}

// Top 10 sản phẩm bán chạy
// Chỉ tính đơn đã giao và đã thanh toán
async function getBestSellingProducts() {
    const [rows] = await pool.query(`
        SELECT
            p.id,
            p.name,
            p.brand,
            p.image_url,
            SUM(oi.quantity) AS sold_quantity

        FROM order_items oi
        INNER JOIN orders o
            ON o.id = oi.order_id
        INNER JOIN products p
            ON p.id = oi.product_id

        WHERE o.status = 'delivered'
          AND o.payment_status = 'paid'
          AND p.is_active = 1

        GROUP BY
            p.id,
            p.name,
            p.brand,
            p.image_url

        ORDER BY sold_quantity DESC, p.id DESC
        LIMIT 10
    `);

    return rows.map(row => ({
        ...row,
        sold_quantity: Number(row.sold_quantity || 0)
    }));
}

// Top 10 sản phẩm được yêu thích
async function getFavoriteProducts() {
    const [rows] = await pool.query(`
        SELECT
            p.id,
            p.name,
            p.brand,
            p.image_url,
            COUNT(f.product_id) AS favorite_count

        FROM product_favorites f
        INNER JOIN products p
            ON p.id = f.product_id

        WHERE p.is_active = 1

        GROUP BY
            p.id,
            p.name,
            p.brand,
            p.image_url

        ORDER BY favorite_count DESC, p.id DESC
        LIMIT 10
    `);

    return rows.map(row => ({
        ...row,
        favorite_count: Number(row.favorite_count || 0)
    }));
}

// Lấy toàn bộ dữ liệu Dashboard
async function getDashboardData() {
    const [
        overview,
        bestSellingProducts,
        favoriteProducts
    ] = await Promise.all([
        getBusinessOverview(),
        getBestSellingProducts(),
        getFavoriteProducts()
    ]);

    return {
        overview,
        best_selling_products: bestSellingProducts,
        favorite_products: favoriteProducts
    };
}

module.exports = {
    getDashboardData
};
