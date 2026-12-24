const productDiscountController =
    require("../controllers/productDiscountAdminController");
const pricingController =
    require("../controllers/pricingController");
const showcaseController =
    require("../controllers/showcaseAdminController");

const express = require("express");

const router = express.Router();

const controller =
    require("../controllers/adminController");

const dashboardController =
    require("../controllers/dashboardController");

const inventoryController =
    require("../controllers/inventoryAdminController");

const userController =
    require("../controllers/userAdminController");

const {
    authenticate,
    authorizeAdmin
} = require("../middlewares/authMiddleware");

// Tất cả API chỉ dành cho Admin
router.use(authenticate, authorizeAdmin);

// ==============================================
// QUẢN LÝ DANH MỤC
// ==============================================

router.get(
    "/categories",
    controller.categories
);

router.patch(
    "/categories/:id/status",
    controller.categoryStatus
);

// ==============================================
// THỐNG KÊ DOANH THU
// ==============================================

router.get(
    "/revenue",
    controller.revenue
);
// ==============================================
// TỔNG QUAN KINH DOANH VÀ THỐNG KÊ SẢN PHẨM
// ==============================================

router.get(
    "/dashboard",
    dashboardController.getDashboard
);
// ==============================================
// QUẢN LÝ TỒN KHO
// ==============================================

router.get(
    "/inventory",
    inventoryController.inventory
);

router.get(
    "/inventory/history",
    inventoryController.history
);

router.post(
    "/inventory/:id/adjust",
    inventoryController.adjust
);

// ==============================================
// QUẢN LÝ NGƯỜI DÙNG
// ==============================================

router.get(
    "/users",
    userController.users
);

router.patch(
    "/users/:id/status",
    userController.userStatus
);
// ============================================
// QUẢN LÝ NỔI BẬT VÀ BÁN CHẠY
// ============================================

router.get(
    "/showcase",
    showcaseController.list
);

router.patch(
    "/showcase/:id",
    showcaseController.update
);
// ============================================
// ADMIN QUẢN LÝ MÃ GIẢM GIÁ VÀ PHÍ SHIP
// ============================================

router.get(
    "/pricing",
    pricingController.adminList
);

router.put(
    "/pricing/shipping",
    pricingController.adminSettings
);

router.post(
    "/pricing/promotions",
    pricingController.adminCreate
);

router.put(
    "/pricing/promotions/:id",
    pricingController.adminUpdate
);
// QUAN LY GIAM GIA TU DONG THEO LAPTOP

router.get(
    "/pricing/product-discounts",
    productDiscountController.list
);

router.put(
    "/pricing/product-discounts/:id",
    productDiscountController.update
);

module.exports = router;
