const express = require("express");
const router = express.Router();

const controller =
    require("../controllers/homeContentController");

const {
    authenticate,
    authorizeAdmin
} = require("../middlewares/authMiddleware");

// Khách hàng được xem nội dung đang bật
router.get("/", controller.getPublic);

// Các API còn lại yêu cầu quyền Admin
router.use(authenticate, authorizeAdmin);

router.get("/admin/all", controller.getAll);
router.post("/", controller.create);
router.put("/:id", controller.update);
router.delete("/:id", controller.remove);

module.exports = router;