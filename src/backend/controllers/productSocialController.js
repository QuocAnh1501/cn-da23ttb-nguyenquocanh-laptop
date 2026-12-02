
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

// ================================================
// THẢ TIM SẢN PHẨM
// Chỉ cần đăng nhập, KHÔNG cần mua hàng
// ================================================

async function addFavorite(req, res, next) {
    try {
        const id = validId(req.params.productId);

        // Kiểm tra sản phẩm có tồn tại không
        await ensureProduct(id);

        // Không yêu cầu đã mua hàng
        const count = await model.addFavorite(
            req.user.id,
            id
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

// ================================================
// BÌNH LUẬN SẢN PHẨM
// Chỉ cho phép khách đã mua hàng thành công
// ================================================

async function addComment(req, res, next) {
    try {
        const id = validId(req.params.productId);

        // 1. Kiểm tra sản phẩm
        await ensureProduct(id);

        // 2. Kiểm tra lịch sử mua hàng
        const hasPurchased =
            await model.hasCompletedPurchase(
                req.user.id,
                id
            );

        if (!hasPurchased) {
            throw createError(
                "Bạn cần mua, nhận hàng và thanh toán " +
                "thành công trước khi được bình luận.",
                403
            );
        }

        // 3. Kiểm tra nội dung
        if (typeof req.body?.content !== "string") {
            throw createError(
                "Nội dung bình luận không hợp lệ"
            );
        }

        const content = req.body.content.trim();

        if (content.length < 2 || content.length > 1000) {
            throw createError(
                "Bình luận phải từ 2 đến 1000 ký tự",
                400
            );
        }

        // 4. Giới hạn thời gian bình luận
        const last = await model.getLastCommentTime(
            req.user.id,
            id
        );

        if (
            last &&
            Date.now() - new Date(last).getTime() < 15000
        ) {
            throw createError(
                "Vui lòng đợi 15 giây trước khi bình luận tiếp",
                429
            );
        }

        // 5. Lưu bình luận vào MariaDB
        const commentId = await model.addComment(
            req.user.id,
            id,
            content
        );

        res.status(201).json({
            success: true,
            message: "Đã gửi bình luận",
            data: {
                id: commentId
            }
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

// ==================================================
// GET /api/social/products/:productId/rating-summary
// Ai cũng xem được điểm đánh giá trung bình
// ==================================================

async function ratingSummary(req, res, next) {
    try {
        const productId = validId(req.params.productId);
        await ensureProduct(productId);

        const summary =
            await model.getRatingSummary(productId);

        res.json({
            success: true,
            data: summary
        });
    } catch (error) {
        next(error);
    }
}


// ==================================================
// GET /api/social/products/:productId/review-access
// Xem tài khoản hiện tại có quyền đánh giá không
// ==================================================

async function reviewAccess(req, res, next) {
    try {
        const productId = validId(req.params.productId);
        await ensureProduct(productId);

        const canReview =
            await model.hasCompletedPurchase(
                req.user.id,
                productId
            );

        const myRating = await model.getMyRating(
            req.user.id,
            productId
        );

        res.json({
            success: true,
            data: {
                can_review: canReview,
                my_rating: myRating
            }
        });
    } catch (error) {
        next(error);
    }
}


// ==================================================
// PUT /api/social/products/:productId/rating
// Chấm hoặc cập nhật điểm đánh giá
// ==================================================

async function submitRating(req, res, next) {
    try {
        const productId = validId(req.params.productId);
        await ensureProduct(productId);

        const rating = req.body?.rating;

        // Chỉ nhận số nguyên từ 1 đến 5
        if (
            !Number.isInteger(rating) ||
            rating < 1 ||
            rating > 5
        ) {
            throw createError(
                "Đánh giá phải từ 1 đến 5 sao",
                400
            );
        }

        // Xác minh khách thực sự đã mua hàng
        const canReview =
            await model.hasCompletedPurchase(
                req.user.id,
                productId
            );

        if (!canReview) {
            throw createError(
                "Bạn cần mua và nhận sản phẩm thành công " +
                "trước khi được đánh giá.",
                403
            );
        }

        // Lưu hoặc cập nhật số sao
        const summary = await model.saveRating(
            req.user.id,
            productId,
            rating
        );

        res.json({
            success: true,
            message: "Đã lưu đánh giá thành công",
            data: {
                my_rating: rating,
                ...summary
            }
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
    getFeaturedProducts,
    ratingSummary,
    reviewAccess,
    submitRating
};
