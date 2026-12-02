
const pool = require("../config/database");

function makeError(message, statusCode = 400) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

// ==============================================
// 1. XEM DANH SÁCH TÀI KHOẢN
// ==============================================

async function listUsers() {
    const [rows] = await pool.query(`
        SELECT
            u.id,
            u.full_name,
            u.email,
            u.phone,
            u.address,
            u.role,
            u.is_active,
            u.created_at,

            (
                SELECT COUNT(*)
                FROM orders o
                WHERE o.user_id = u.id
            ) AS order_count

        FROM users u
        ORDER BY u.id DESC
    `);

    // Không truy vấn password_hash
    return rows;
}

// ==============================================
// 2. KHÓA HOẶC MỞ KHÓA TÀI KHOẢN
// ==============================================

async function setUserStatus(
    targetId,
    actorId,
    active
) {
    if (targetId === actorId) {
        throw makeError(
            "Bạn không thể tự khóa tài khoản",
            403
        );
    }

    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        const [[target]] = await connection.query(
            `SELECT id, role, is_active
             FROM users
             WHERE id = ?
             FOR UPDATE`,
            [targetId]
        );

        if (!target) {
            throw makeError(
                "Không tìm thấy người dùng",
                404
            );
        }

        // Không cho thay đổi trạng thái Admin
        if (target.role !== "customer") {
            throw makeError(
                "Chỉ được thay đổi trạng thái khách hàng",
                403
            );
        }

        await connection.query(
            `UPDATE users
             SET is_active = ?
             WHERE id = ?`,
            [active ? 1 : 0, targetId]
        );

        await connection.commit();

        return {
            id: targetId,
            is_active: active ? 1 : 0
        };

    } catch (error) {
        await connection.rollback();
        throw error;

    } finally {
        connection.release();
    }
}

module.exports = {
    listUsers,
    setUserStatus
};
