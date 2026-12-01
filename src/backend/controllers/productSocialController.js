
const model = require("../models/productSocialModel");

function createError(message, statusCode = 400) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

function validId(raw) {
    const text = String(raw);

    if (!/^[1-9]\d*$/.test(text)) {
        throw createError("ID không hợp lệ");
    }

    const id = Number(text);

    if (!Number.isSafeInteger(id)) {
        throw createError("ID không hợp lệ");
    }

    return id;
}

async function ensureProduct(productId) {
    if (!(await model.productExists(productId))) {
        throw createError("Không tìm thấy sản phẩm", 404);
    }
}

// GET /api/social/favorites/counts
async function favoriteCounts(req, res, next) {
    try {
        res.json({
            success: true,
            data: await model.getFavoriteCounts()
        });
    } catch (error) {
        next(error);
    }
}

// GET /api/social/favorites/mine
async function myFavorites(req, res, next) {
    try {
        const ids = await model.getMyFavorites(
            req.user.id
        );

        res.json({
            success: true,
            data: { product_ids: ids }
        });
    } catch (error) {
        next(error);
    }
}

// POST /api/social/products/:productId/favorite
async function addFavorite(req, res, next) {
    try {
        const id = validId(req.params.productId);
        await ensureProduct(id);

        const count = await model.addFavorite(
            req.user.id, id
        );

        res.json({
            success: true,
            message: "Đã thêm vào yêu thích",
            data: {
                liked: true,
                likes_count: count
            }
        });
    } catch (error) {
        next(error);
    }
}

// DELETE /api/social/products/:productId/favorite
async function removeFavorite(req, res, next) {
    try {
        const id = validId(req.params.productId);
        await ensureProduct(id);

        const count = await model.removeFavorite(
            req.user.id, id
        );

        res.json({
            success: true,
            message: "Đã bỏ yêu thích",
            data: {
                liked: false,
                likes_count: count
            }
        });
    } catch (error) {
        next(error);
    }
}

// GET /api/social/products/:productId/comments
async function getComments(req, res, next) {
    try {
        const id = validId(req.params.productId);
        await ensureProduct(id);

        const comments = await model.getComments(id);

        res.json({
            success: true,
            data: comments
        });
    } catch (error) {
        next(error);
    }
}

// POST /api/social/products/:productId/comments
async function addComment(req, res, next) {
    try {
        const id = validId(req.params.productId);
        await ensureProduct(id);

        if (typeof req.body?.content !== "string") {
            throw createError("Nội dung bình luận không hợp lệ");
        }

        const content = req.body.content.trim();

        if (content.length < 2 || content.length > 1000) {
            throw createError(
                "Bình luận phải từ 2 đến 1000 ký tự"
            );
        }

        // Mỗi tài khoản cách nhau ít nhất 15 giây
        // giữa các bình luận trên cùng sản phẩm
        const last = await model.getLastCommentTime(
            req.user.id, id
        );

        if (last &&
            Date.now() - new Date(last).getTime() < 15000) {
            throw createError(
                "Vui lòng đợi 15 giây trước khi bình luận tiếp",
                429
            );
        }

        const commentId = await model.addComment(
            req.user.id, id, content
        );

        res.status(201).json({
            success: true,
            message: "Đã gửi bình luận",
            data: { id: commentId }
        });
    } catch (error) {
        next(error);
    }
}

// DELETE /api/social/comments/:commentId
async function deleteComment(req, res, next) {
    try {
        const id = validId(req.params.commentId);

        const deleted = await model.deleteComment(
            id,
            req.user.id,
            req.user.role === "admin"
        );

        if (!deleted) {
            throw createError(
                "Không tìm thấy bình luận hoặc không có quyền xóa",
                404
            );
        }

        res.json({
            success: true,
            message: "Đã xóa bình luận"
        });
    } catch (error) {
        next(error);
    }
}
// ================================================
// GET /api/social/products/featured
// ================================================

async function getFeaturedProducts(req, res, next) {
    try {
        const products =
            await model.getFeaturedProducts();

        res.json({
            success: true,
            message: "Lấy sản phẩm nổi bật thành công",
            data: products
        });

    } catch (error) {
        next(error);
    }
}

module.exports = {
    favoriteCounts,
    myFavorites,
    addFavorite,
    removeFavorite,
    getComments,
    addComment,
    deleteComment,
    getFeaturedProducts
};
