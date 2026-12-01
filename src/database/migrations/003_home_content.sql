
-- ================================================
-- QUẢN LÝ BANNER VÀ CHƯƠNG TRÌNH TRANG CHỦ
-- ================================================

CREATE TABLE IF NOT EXISTS home_content (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,

    type ENUM('banner', 'promotion') NOT NULL,

    tag VARCHAR(100) DEFAULT NULL,
    title VARCHAR(180) NOT NULL,
    description VARCHAR(500) DEFAULT NULL,

    image_url VARCHAR(500) DEFAULT NULL,

    button_text VARCHAR(80) DEFAULT NULL,
    button_link VARCHAR(255) NOT NULL DEFAULT '#products',

    theme ENUM(
        'blue', 'purple', 'green', 'orange'
    ) NOT NULL DEFAULT 'blue',

    sort_order INT UNSIGNED NOT NULL DEFAULT 0,
    is_active TINYINT(1) NOT NULL DEFAULT 1,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    INDEX idx_home_content_display (
        type, is_active, sort_order
    )
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;
