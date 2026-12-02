
const model = require("../models/userAdminModel");

function makeError(message) {
    const error = new Error(message);
    error.statusCode = 400;
    return error;
}

// ==============================================
// GET /api/admin/users
// ==============================================

async function users(req, res, next) {
    try {
        const data = await model.listUsers();

        res.json({
            success: true,
            data
        });

    } catch (error) {
        next(error);
    }
}

// ==============================================
// PATCH /api/admin/users/:id/status
// ==============================================

async function userStatus(req, res, next) {
    try {
        const text = String(req.params.id);

        if (
            !/^[1-9]\d*$/.test(text) ||
            !Number.isSafeInteger(Number(text))
        ) {
            throw makeError(
                "ID người dùng không hợp lệ"
            );
        }

        if (
            typeof req.body?.is_active !== "boolean"
        ) {
            throw makeError(
                "is_active phải là true hoặc false"
            );
        }

        const result = await model.setUserStatus(
            Number(text),
            req.user.id,
            req.body.is_active
        );

        res.json({
            success: true,

            message: result.is_active
                ? "Đã mở khóa tài khoản"
                : "Đã khóa tài khoản",

            data: result
        });

    } catch (error) {
        next(error);
    }
}

module.exports = {
    users,
    userStatus
};
