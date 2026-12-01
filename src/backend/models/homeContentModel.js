
/* ==================================================
   LAPTOP STORE - HOME CONTENT MODEL

   Quản lý:
   1. Banner trang chủ
   2. Chương trình khuyến mãi
   3. Thêm, sửa, xóa nội dung
   4. Bật/tắt nội dung hiển thị
   ================================================== */

const pool = require("../config/database");

// 01. Lấy nội dung đang hiển thị trên trang chủ
async function getPublic() {
    const [rows] = await pool.query(`
        SELECT
            id,
            type,
            tag,
            title,
            description,
            image_url,
            button_text,
            button_link,
            theme,
            sort_order
        FROM home_content
        WHERE is_active = 1
        ORDER BY type, sort_order ASC, id DESC
    `);

    return rows;
}

// 02. Admin lấy tất cả nội dung
async function getAll() {
    const [rows] = await pool.query(`
        SELECT *
        FROM home_content
        ORDER BY type, sort_order ASC, id DESC
    `);

    return rows;
}

// 03. Lấy nội dung theo ID
async function getById(id) {
    const [rows] = await pool.query(
        `SELECT *
         FROM home_content
         WHERE id = ?`,
        [id]
    );

    return rows[0] || null;
}

// 04. Thêm banner hoặc chương trình
async function create(data) {
    const [result] = await pool.query(
        `INSERT INTO home_content (
            type,
            tag,
            title,
            description,
            image_url,
            button_text,
            button_link,
            theme,
            sort_order,
            is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            data.type,
            data.tag,
            data.title,
            data.description,
            data.image_url,
            data.button_text,
            data.button_link,
            data.theme,
            data.sort_order,
            data.is_active
        ]
    );

    return getById(result.insertId);
}

// 05. Sửa nội dung
async function update(id, data) {
    const [result] = await pool.query(
        `UPDATE home_content
         SET
            type = ?,
            tag = ?,
            title = ?,
            description = ?,
            image_url = ?,
            button_text = ?,
            button_link = ?,
            theme = ?,
            sort_order = ?,
            is_active = ?
         WHERE id = ?`,
        [
            data.type,
            data.tag,
            data.title,
            data.description,
            data.image_url,
            data.button_text,
            data.button_link,
            data.theme,
            data.sort_order,
            data.is_active,
            id
        ]
    );

    if (result.affectedRows === 0) {
        return null;
    }

    return getById(id);
}

// 06. Xóa banner hoặc chương trình
async function remove(id) {
    const [result] = await pool.query(
        `DELETE FROM home_content
         WHERE id = ?`,
        [id]
    );

    return result.affectedRows > 0;
}

// 07. Xuất các hàm
module.exports = {
    getPublic,
    getAll,
    getById,
    create,
    update,
    remove
};
