
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("node:path");

const app = express();

// ==============================================
// 1. MIDDLEWARE CƠ BẢN
// ==============================================

app.use(cors());

// API nhận thông báo giao dịch từ SePay
// Giữ nguyên vị trí để không ảnh hưởng webhook
const paymentWebhookRoutes =
    require("./routes/paymentWebhookRoutes");

app.use("/api/webhooks", paymentWebhookRoutes);

// Xử lý dữ liệu JSON
app.use(express.json());

// ==============================================
// 2. HIỂN THỊ ẢNH SẢN PHẨM
// ==============================================

app.use(
    "/uploads",
    express.static(
        path.join(__dirname, "uploads"),
        {
            index: false,
            dotfiles: "deny"
        }
    )
);

// API tải ảnh - yêu cầu quyền Admin trong Router
const productImageRoutes =
    require("./routes/productImageRoutes");

app.use("/api/uploads/products", productImageRoutes);

// ==============================================
// 3. KIỂM TRA TRẠNG THÁI BACKEND
// ==============================================

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Laptop Store API is running"
    });
});

app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "API is healthy"
    });
});

// ==============================================
// 4. API ĐĂNG KÝ / ĐĂNG NHẬP
// ==============================================

const authRoutes = require("./routes/authRoutes");

app.use("/api/auth", authRoutes);

// ==============================================
// 5. API QUẢN LÝ SẢN PHẨM
// ==============================================

const productRoutes = require("./routes/productRoutes");

app.use("/api/products", productRoutes);

// ==============================================
// 6. API DANH MỤC
// ==============================================

const categoryRoutes = require("./routes/categoryRoutes");

app.use("/api/categories", categoryRoutes);

// ==============================================
// 7. API GIỎ HÀNG
// ==============================================

const cartRoutes = require("./routes/cartRoutes");

app.use("/api/cart", cartRoutes);

// ==============================================
// 8. API ĐƠN HÀNG
// ==============================================

const orderRoutes = require("./routes/orderRoutes");

app.use("/api/orders", orderRoutes);

// ==============================================
// 9. API CHATBOT AI
// ==============================================

const chatbotRoutes = require("./routes/chatbotRoutes");

app.use("/api/chatbot", chatbotRoutes);

// ==============================================
// 10. API QUẢN TRỊ
// Danh mục và thống kê doanh thu
// ==============================================

const adminRoutes = require("./routes/adminRoutes");

app.use("/api/admin", adminRoutes);

// ==============================================
// 11. API QUẢN LÝ TRANG CHỦ
// Banner và chương trình khuyến mãi
// ==============================================

const homeContentRoutes =
    require("./routes/homeContentRoutes");

app.use("/api/home-content", homeContentRoutes);
// ===========================================
// API YÊU THÍCH VÀ BÌNH LUẬN SẢN PHẨM
// ===========================================
const productSocialRoutes =
    require("./routes/productSocialRoutes");

app.use("/api/social", productSocialRoutes);
// ==============================================
// API ĐỀ NGHỊ NHẬP LAPTOP TỪ CHATBOT
// ==============================================

const productSourcingRoutes =
    require("./routes/productSourcingRoutes");

app.use(
    "/api/sourcing-requests",
    productSourcingRoutes
);

// ==============================================
// 12. MIDDLEWARE XỬ LÝ LỖI
// Phải được đăng ký sau tất cả các Router
// ==============================================

const errorMiddleware =
    require("./middlewares/errorMiddleware");

app.use(errorMiddleware);

// ==============================================
// 13. EXPORT EXPRESS APP
// ==============================================

module.exports = app;
