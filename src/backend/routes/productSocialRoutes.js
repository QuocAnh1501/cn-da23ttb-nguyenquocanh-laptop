
const express = require("express");
const router = express.Router();

const controller =
    require("../controllers/productSocialController");

const { authenticate } =
    require("../middlewares/authMiddleware");

// Công khai: ai cũng xem được tổng lượt tim
router.get(
    "/favorites/counts",
    controller.favoriteCounts
);

// Tài khoản đăng nhập xem các sản phẩm đã thích
router.get(
    "/favorites/mine",
    authenticate,
    controller.myFavorites
);
// ================================================
// SẢN PHẨM NỔI BẬT - CÔNG KHAI
// ================================================

router.get(
    "/products/featured",
    controller.getFeaturedProducts
);

// Thả tim
router.post(
    "/products/:productId/favorite",
    authenticate,
    controller.addFavorite
);

// Bỏ tim
router.delete(
    "/products/:productId/favorite",
    authenticate,
    controller.removeFavorite
);

// Ai cũng xem được bình luận
router.get(
    "/products/:productId/comments",
    controller.getComments
);

// Đăng nhập mới được bình luận
router.post(
    "/products/:productId/comments",
    authenticate,
    controller.addComment
);

// Chủ bình luận hoặc Admin mới được xóa
router.delete(
    "/comments/:commentId",
    authenticate,
    controller.deleteComment
);
// ================================================
// ĐÁNH GIÁ 1-5 SAO SẢN PHẨM
// ================================================

// Công khai: xem điểm trung bình
router.get(
    "/products/:productId/rating-summary",
    controller.ratingSummary
);

// Đăng nhập: kiểm tra quyền đánh giá
router.get(
    "/products/:productId/review-access",
    authenticate,
    controller.reviewAccess
);

// Đăng nhập và đã mua: chấm hoặc sửa số sao
router.put(
    "/products/:productId/rating",
    authenticate,
    controller.submitRating
);

module.exports = router;