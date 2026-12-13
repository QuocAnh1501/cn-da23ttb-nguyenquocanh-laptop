
const express = require("express");
const router = express.Router();

const controller =
    require("../controllers/homeContentController");

const {
    authenticate,
    authorizeAdmin
} = require("../middlewares/authMiddleware");

const multer = require("multer");
const path = require("node:path");
const fs = require("node:fs/promises");
const { randomUUID } = require("node:crypto");

// Upload ảnh trong bộ nhớ, giới hạn 5MB
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1
    }
});

// Khách hàng được xem nội dung đang bật
router.get("/", controller.getPublic);

// Các API còn lại yêu cầu quyền Admin
router.use(authenticate, authorizeAdmin);

// Tải ảnh banner
router.post("/upload-image", (req, res, next) => {
    upload.single("image")(req, res, error => {
        if (error) {
            error.statusCode = 400;
            return next(error);
        }
        next();
    });
}, async (req, res, next) => {
    try {
        if (!req.file) {
            const error = new Error("Vui lòng chọn ảnh");
            error.statusCode = 400;
            throw error;
        }

        const file = req.file;
        const buffer = file.buffer;

        let extension = null;

        // Kiểm tra định dạng thực tế của file
        if (
            file.mimetype === "image/jpeg" &&
            buffer.length >= 3 &&
            buffer[0] === 0xff &&
            buffer[1] === 0xd8 &&
            buffer[2] === 0xff
        ) {
            extension = "jpg";
        }

        if (
            file.mimetype === "image/png" &&
            buffer.length >= 8 &&
            buffer.subarray(0, 8).equals(
                Buffer.from([
                    137, 80, 78, 71, 13, 10, 26, 10
                ])
            )
        ) {
            extension = "png";
        }

        if (
            file.mimetype === "image/webp" &&
            buffer.length >= 12 &&
            buffer.toString("ascii", 0, 4) === "RIFF" &&
            buffer.toString("ascii", 8, 12) === "WEBP"
        ) {
            extension = "webp";
        }

        if (!extension) {
            const error = new Error(
                "Chỉ hỗ trợ ảnh JPG, PNG hoặc WebP hợp lệ"
            );
            error.statusCode = 400;
            throw error;
        }

        const directory = path.join(
            __dirname,
            "..",
            "uploads",
            "banners"
        );

        await fs.mkdir(directory, { recursive: true });

        const filename =
            `${randomUUID()}.${extension}`;

        await fs.writeFile(
            path.join(directory, filename),
            buffer,
            { flag: "wx" }
        );

        const imageUrl =
            `${req.protocol}://${req.get("host")}` +
            `/uploads/banners/${filename}`;

        res.status(201).json({
            success: true,
            message: "Tải ảnh banner thành công",
            data: {
                image_url: imageUrl
            }
        });
    } catch (error) {
        next(error);
    }
});

// Các API quản lý cũ
router.get("/admin/all", controller.getAll);
router.post("/", controller.create);
router.put("/:id", controller.update);
router.delete("/:id", controller.remove);

module.exports = router;