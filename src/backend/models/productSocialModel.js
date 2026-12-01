
const pool = require("../config/database");

// Kiểm tra sản phẩm đang kinh doanh
async function productExists(productId) {
    const [rows] = await pool.query(
        `SELECT id FROM products
         WHERE id = ? AND is_active = 1
         LIMIT 1`,
        [productId]
    );

    return rows.length > 0;
}

// Lấy tổng lượt tim theo từng sản phẩm
async function getFavoriteCounts() {
    const [rows] = await pool.query(
        `SELECT f.product_id,
                COUNT(*) AS likes_count
         FROM product_favorites f
         JOIN products p ON p.id = f.product_id
         WHERE p.is_active = 1
         GROUP BY f.product_id`
    );

    return rows;
}

// Danh sách ID sản phẩm mà tài khoản đã thích
async function getMyFavorites(userId) {
    const [rows] = await pool.query(
        `SELECT f.product_id
         FROM product_favorites f
         JOIN products p ON p.id = f.product_id
         WHERE f.user_id = ?
           AND p.is_active = 1`,
        [userId]
    );

    return rows.map(row => Number(row.product_id));
}

// Đếm lượt yêu thích của một sản phẩm
async function countFavorites(productId) {
    const [[row]] = await pool.query(
        `SELECT COUNT(*) AS total
         FROM product_favorites
         WHERE product_id = ?`,
        [productId]
    );

    return Number(row.total);
}

// Thả tim - không thêm trùng
async function addFavorite(userId, productId) {
    await pool.query(
        `INSERT IGNORE INTO product_favorites
         (user_id, product_id)
         VALUES (?, ?)`,
        [userId, productId]
    );

    return countFavorites(productId);
}

// Bỏ tim
async function removeFavorite(userId, productId) {
    await pool.query(
        `DELETE FROM product_favorites
         WHERE user_id = ? AND product_id = ?`,
        [userId, productId]
    );

    return countFavorites(productId);
}

// Lấy 30 bình luận gần nhất của một laptop
async function getComments(productId) {
    const [rows] = await pool.query(
        `SELECT
            pc.id,
            pc.user_id AS author_id,
            u.full_name AS author_name,
            pc.content,
            pc.created_at
         FROM product_comments pc
         JOIN users u ON u.id = pc.user_id
         WHERE pc.product_id = ?
         ORDER BY pc.id DESC
         LIMIT 30`,
        [productId]
    );

    return rows;
}

// Chống gửi liên tục nhiều bình luận
async function getLastCommentTime(userId, productId) {
    const [[row]] = await pool.query(
        `SELECT created_at
         FROM product_comments
         WHERE user_id = ? AND product_id = ?
         ORDER BY id DESC
         LIMIT 1`,
        [userId, productId]
    );

    return row?.created_at || null;
}

// Gửi bình luận
async function addComment(userId, productId, content) {
    const [result] = await pool.query(
        `INSERT INTO product_comments
         (user_id, product_id, content)
         VALUES (?, ?, ?)`,
        [userId, productId, content]
    );

    return result.insertId;
}

// Chỉ chủ bình luận hoặc Admin được xóa
async function deleteComment(commentId, userId, isAdmin) {
    const [result] = await pool.query(
        isAdmin
            ? `DELETE FROM product_comments WHERE id = ?`
            : `DELETE FROM product_comments
               WHERE id = ? AND user_id = ?`,
        isAdmin ? [commentId] : [commentId, userId]
    );

    return result.affectedRows > 0;
}

// ================================================
// LẤY TOP 6 LAPTOP ĐƯỢC YÊU THÍCH NHIỀU NHẤT
// ================================================

async function getFeaturedProducts() {
    const [rows] = await pool.query(`
        SELECT
            p.id,
            p.name,
            p.brand,
            p.price,
            p.stock,
            p.image_url,
            p.is_new,
            favorites.likes_count

        FROM (
            SELECT
                product_id,
                COUNT(*) AS likes_count
            FROM product_favorites
            GROUP BY product_id
        ) AS favorites

        INNER JOIN products p
            ON p.id = favorites.product_id

        WHERE p.is_active = 1

        ORDER BY
            favorites.likes_count DESC,
            p.id DESC

        LIMIT 6
    `);

    return rows;
}

module.exports = {
    productExists,
    getFavoriteCounts,
    getMyFavorites,
    addFavorite,
    removeFavorite,
    getComments,
    getLastCommentTime,
    addComment,
    deleteComment,
    getFeaturedProducts
};
