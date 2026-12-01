
const model = require("../models/homeContentModel");

function fail(message, statusCode = 400) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

function parseId(value) {
    const id = Number(value);
    if (!Number.isSafeInteger(id) || id <= 0) {
        throw fail("ID nội dung không hợp lệ");
    }
    return id;
}

// Kiểm tra dữ liệu Admin gửi lên
function validate(body) {
    if (!body || typeof body !== "object" ||
        Array.isArray(body)) {
        throw fail("Dữ liệu không hợp lệ");
    }

    const requiredString = (key, max) => {
        const value = body[key];
        if (typeof value !== "string" ||
            !value.trim() || value.trim().length > max) {
            throw fail(`Trường ${key} không hợp lệ`);
        }
        return value.trim();
    };

    const optionalString = (key, max) => {
        const value = body[key];
        if (value == null || value === "") return null;
        if (typeof value !== "string" ||
            value.trim().length > max) {
            throw fail(`Trường ${key} không hợp lệ`);
        }
        return value.trim() || null;
    };

    const type = requiredString("type", 20);
    const theme = requiredString("theme", 20);

    if (!["banner", "promotion"].includes(type)) {
        throw fail("Loại nội dung không hợp lệ");
    }

    if (!["blue", "purple", "green", "orange"]
        .includes(theme)) {
        throw fail("Màu giao diện không hợp lệ");
    }

    const link = requiredString("button_link", 255);

    // Cho phép liên kết nội bộ hoặc HTTPS.
    // Không nhận javascript:, data:, file:...
    if (
        !/^#[a-zA-Z][a-zA-Z0-9_-]*$/.test(link) &&
        !/^\/(?!\/)[a-zA-Z0-9/_?&=.#%-]+$/.test(link) &&
        !/^https:\/\/[^ ]+$/i.test(link)
    ) {
        throw fail(
            "Liên kết phải là #products, đường dẫn nội bộ hoặc HTTPS"
        );
    }

    const imageUrl = optionalString("image_url", 500);

    if (imageUrl) {
        let parsed;
        try {
            parsed = new URL(imageUrl);
        } catch {
            throw fail("Link ảnh không hợp lệ");
        }
        if (!["http:", "https:"].includes(parsed.protocol)) {
            throw fail("Link ảnh phải sử dụng HTTP hoặc HTTPS");
        }
    }

    const sortOrder = Number(body.sort_order ?? 0);
    if (!Number.isSafeInteger(sortOrder) ||
        sortOrder < 0 || sortOrder > 9999) {
        throw fail("Thứ tự hiển thị không hợp lệ");
    }

    if (![true, false, 0, 1].includes(body.is_active)) {
        throw fail("Trạng thái hoạt động không hợp lệ");
    }

    return {
        type,
        tag: optionalString("tag", 100),
        title: requiredString("title", 180),
        description: optionalString("description", 500),
        image_url: imageUrl,
        button_text: optionalString("button_text", 80),
        button_link: link,
        theme,
        sort_order: sortOrder,
        is_active: Number(body.is_active)
    };
}

// GET /api/home-content
async function getPublic(req, res, next) {
    try {
        res.json({
            success: true,
            data: await model.getPublic()
        });
    } catch (error) {
        next(error);
    }
}

// GET /api/home-content/admin/all
async function getAll(req, res, next) {
    try {
        res.json({
            success: true,
            data: await model.getAll()
        });
    } catch (error) {
        next(error);
    }
}

// POST /api/home-content
async function create(req, res, next) {
    try {
        const data = await model.create(
            validate(req.body)
        );
        res.status(201).json({
            success: true,
            message: "Đã thêm nội dung trang chủ",
            data
        });
    } catch (error) {
        next(error);
    }
}

// PUT /api/home-content/:id
async function update(req, res, next) {
    try {
        const data = await model.update(
            parseId(req.params.id),
            validate(req.body)
        );
        if (!data) throw fail("Không tìm thấy nội dung", 404);
        res.json({
            success: true,
            message: "Đã cập nhật nội dung",
            data
        });
    } catch (error) {
        next(error);
    }
}

// DELETE /api/home-content/:id
async function remove(req, res, next) {
    try {
        const removed = await model.remove(
            parseId(req.params.id)
        );
        if (!removed) throw fail("Không tìm thấy nội dung", 404);
        res.json({
            success: true,
            message: "Đã xóa nội dung"
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    getPublic,
    getAll,
    create,
    update,
    remove
};
