
const model =
    require("../models/productSourcingModel");

function fail(message, statusCode = 400) {
    const error = new Error(message);
    error.statusCode = statusCode;
    throw error;
}

function validId(value) {
    const text = String(value);

    if (!/^[1-9]\d*$/.test(text)) {
        fail("ID không hợp lệ");
    }

    const id = Number(text);

    if (!Number.isSafeInteger(id)) {
        fail("ID không hợp lệ");
    }

    return id;
}

// ===========================================
// POST /api/sourcing-requests
// KHÁCH GỬI YÊU CẦU
// ===========================================

async function create(req, res, next) {
    try {
        const modelName = req.body?.model_name;
        const note = req.body?.customer_note ?? "";
        const source = req.body?.source_url ?? "";

        if (
            typeof modelName !== "string" ||
            modelName.trim().length < 3 ||
            modelName.trim().length > 200
        ) {
            fail("Tên laptop phải từ 3 đến 200 ký tự");
        }

        if (
            typeof note !== "string" ||
            note.length > 1000
        ) {
            fail("Ghi chú không hợp lệ");
        }

        let safeUrl = null;

        if (source) {
            if (
                typeof source !== "string" ||
                source.length > 2048
            ) {
                fail("Link tham khảo không hợp lệ");
            }

            try {
                const url = new URL(source);

                if (
                    url.protocol !== "https:" ||
                    url.username ||
                    url.password
                ) {
                    fail("Chỉ chấp nhận link HTTPS");
                }

                safeUrl = url.href;

            } catch {
                fail("Link tham khảo không hợp lệ");
            }
        }

        const id = await model.createRequest({
            userId: req.user.id,
            modelName: modelName.trim(),
            note: note.trim(),
            sourceUrl: safeUrl
        });

        res.status(201).json({
            success: true,
            message: "Đã gửi đề nghị nhập laptop",
            data: {
                id,
                status: "pending"
            }
        });

    } catch (error) {
        next(error);
    }
}

// ===========================================
// GET /api/sourcing-requests/mine
// ===========================================

async function mine(req, res, next) {
    try {
        const rows = await model.getMyRequests(
            req.user.id
        );

        res.json({
            success: true,
            data: rows
        });
    } catch (error) {
        next(error);
    }
}

// ===========================================
// GET /api/sourcing-requests/admin
// ===========================================

async function adminList(req, res, next) {
    try {
        const rows = await model.getAllRequests();

        res.json({
            success: true,
            data: rows
        });
    } catch (error) {
        next(error);
    }
}

// ===========================================
// PATCH /api/sourcing-requests/admin/:id
// ===========================================

async function adminUpdate(req, res, next) {
    try {
        const id = validId(req.params.id);

        const { status, admin_note } = req.body || {};

        const allowed = [
            "pending",
            "reviewing",
            "approved",
            "rejected",
            "completed"
        ];

        if (!allowed.includes(status)) {
            fail("Trạng thái không hợp lệ");
        }

        if (
            typeof admin_note !== "string" ||
            admin_note.length > 1000
        ) {
            fail("Ghi chú Admin không hợp lệ");
        }

        const updated = await model.updateRequest(
            id,
            status,
            admin_note.trim(),
            req.user.id
        );

        if (!updated) {
            fail("Không tìm thấy yêu cầu", 404);
        }

        res.json({
            success: true,
            message: "Đã cập nhật yêu cầu nhập hàng"
        });

    } catch (error) {
        next(error);
    }
}

module.exports = {
    create,
    mine,
    adminList,
    adminUpdate
};