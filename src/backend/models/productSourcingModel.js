
const pool = require("../config/database");

// ===========================================
// KHÁCH GỬI YÊU CẦU NHẬP LAPTOP
// ===========================================

async function createRequest(data) {
    const [result] = await pool.query(
        `INSERT INTO product_sourcing_requests (
            user_id,
            model_name,
            customer_note,
            source_url
        )
        VALUES (?, ?, ?, ?)`,
        [
            data.userId,
            data.modelName,
            data.note,
            data.sourceUrl
        ]
    );

    return result.insertId;
}

// ===========================================
// KHÁCH XEM YÊU CẦU CỦA CHÍNH MÌNH
// ===========================================

async function getMyRequests(userId) {
    const [rows] = await pool.query(
        `SELECT
            id,
            model_name,
            customer_note,
            source_url,
            status,
            admin_note,
            created_at
         FROM product_sourcing_requests
         WHERE user_id = ?
         ORDER BY id DESC
         LIMIT 50`,
        [userId]
    );

    return rows;
}

// ===========================================
// ADMIN XEM TẤT CẢ YÊU CẦU
// ===========================================

async function getAllRequests() {
    const [rows] = await pool.query(
        `SELECT
            r.*,
            u.full_name,
            u.email
         FROM product_sourcing_requests r
         INNER JOIN users u
            ON u.id = r.user_id
         ORDER BY
            FIELD(
                r.status,
                'pending',
                'reviewing',
                'approved',
                'completed',
                'rejected'
            ),
            r.id DESC
         LIMIT 200`
    );

    return rows;
}

// ===========================================
// ADMIN CẬP NHẬT TRẠNG THÁI
// ===========================================

async function updateRequest(
    id,
    status,
    adminNote,
    adminId
) {
    const [result] = await pool.query(
        `UPDATE product_sourcing_requests
         SET status = ?,
             admin_note = ?,
             handled_by = ?
         WHERE id = ?`,
        [status, adminNote, adminId, id]
    );

    return result.affectedRows > 0;
}

module.exports = {
    createRequest,
    getMyRequests,
    getAllRequests,
    updateRequest
};