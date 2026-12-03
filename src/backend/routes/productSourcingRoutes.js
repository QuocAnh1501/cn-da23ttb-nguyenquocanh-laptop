
const express = require("express");
const { rateLimit } = require("express-rate-limit");

const router = express.Router();

const controller =
    require("../controllers/productSourcingController");

const {
    authenticate,
    authorizeAdmin
} = require("../middlewares/authMiddleware");

// Tất cả thao tác cần tài khoản đăng nhập
router.use(authenticate);

// Giới hạn gửi yêu cầu để tránh spam
const requestLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,

    keyGenerator: req => `user:${req.user.id}`,

    standardHeaders: "draft-7",
    legacyHeaders: false,

    message: {
        success: false,
        message: "Bạn gửi quá nhiều yêu cầu, vui lòng thử lại sau."
    }
});

// Khách gửi yêu cầu
router.post(
    "/",
    requestLimiter,
    controller.create
);

// Khách xem yêu cầu của mình
router.get(
    "/mine",
    controller.mine
);

// Chỉ Admin được xem tất cả
router.get(
    "/admin",
    authorizeAdmin,
    controller.adminList
);

// Chỉ Admin được thay đổi trạng thái
router.patch(
    "/admin/:id",
    authorizeAdmin,
    controller.adminUpdate
);

module.exports = router;