
-- ===========================================
-- LAPTOP STORE - YEU CAU NHAP LAPTOP
-- ===========================================

CREATE TABLE IF NOT EXISTS product_sourcing_requests (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    user_id INT UNSIGNED NOT NULL,

    -- Tên laptop khách muốn cửa hàng nhập
    model_name VARCHAR(200) NOT NULL,

    -- Nhu cầu và cấu hình mong muốn
    customer_note VARCHAR(1000) NULL,

    -- Link nguồn tham khảo do Gemini tìm được
    source_url VARCHAR(2048) NULL,

    status ENUM(
        'pending',
        'reviewing',
        'approved',
        'rejected',
        'completed'
    ) NOT NULL DEFAULT 'pending',

    -- Ghi chú của Admin
    admin_note VARCHAR(1000) NULL,

    handled_by INT UNSIGNED NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    INDEX idx_sourcing_user (user_id),
    INDEX idx_sourcing_status (status),

    CONSTRAINT fk_sourcing_user
        FOREIGN KEY (user_id)
        REFERENCES users(id),

    CONSTRAINT fk_sourcing_admin
        FOREIGN KEY (handled_by)
        REFERENCES users(id)
        ON DELETE SET NULL

) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;
