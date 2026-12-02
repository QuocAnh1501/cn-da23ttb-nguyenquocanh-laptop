
-- Chạy MỘT LẦN sau khi sao lưu database.
-- Không xóa các đơn hàng hoặc sản phẩm hiện tại.

CREATE TABLE IF NOT EXISTS shipping_settings (
    id TINYINT UNSIGNED NOT NULL PRIMARY KEY,
    base_fee DECIMAL(15,2) NOT NULL DEFAULT 30000.00,
    free_shipping_from DECIMAL(15,2) NULL,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT chk_shipping_id CHECK (id = 1),
    CONSTRAINT chk_shipping_base CHECK (base_fee >= 0),
    CONSTRAINT chk_shipping_threshold CHECK (
        free_shipping_from IS NULL
        OR free_shipping_from >= 0
    )
) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO shipping_settings (
    id, base_fee, free_shipping_from
)
VALUES (1, 30000.00, 20000000.00);


CREATE TABLE IF NOT EXISTS discount_codes (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,

    code VARCHAR(40) NOT NULL,

    kind ENUM(
        'percent',
        'fixed',
        'free_shipping'
    ) NOT NULL,

    value DECIMAL(15,2) NOT NULL DEFAULT 0,
    min_subtotal DECIMAL(15,2) NOT NULL DEFAULT 0,
    max_discount DECIMAL(15,2) NULL,

    usage_limit INT UNSIGNED NULL,
    used_count INT UNSIGNED NOT NULL DEFAULT 0,

    start_date DATE NULL,
    end_date DATE NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    UNIQUE KEY uq_discount_code (code),

    CONSTRAINT chk_discount_value CHECK (value >= 0),
    CONSTRAINT chk_discount_min CHECK (min_subtotal >= 0),
    CONSTRAINT chk_discount_cap CHECK (
        max_discount IS NULL OR max_discount >= 0
    ),
    CONSTRAINT chk_discount_dates CHECK (
        start_date IS NULL OR end_date IS NULL
        OR start_date <= end_date
    )
) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;


-- Lưu lại chi tiết tính tiền ngay trên đơn hàng.
ALTER TABLE orders
    ADD COLUMN subtotal_amount DECIMAL(15,2)
        NULL AFTER total_amount,

    ADD COLUMN discount_amount DECIMAL(15,2)
        NOT NULL DEFAULT 0 AFTER subtotal_amount,

    ADD COLUMN shipping_fee DECIMAL(15,2)
        NOT NULL DEFAULT 0 AFTER discount_amount,

    ADD COLUMN promotion_id INT UNSIGNED
        NULL AFTER shipping_fee,

    ADD COLUMN promotion_code VARCHAR(40)
        NULL AFTER promotion_id,

    ADD CONSTRAINT fk_orders_discount_code
        FOREIGN KEY (promotion_id)
        REFERENCES discount_codes(id)
        ON DELETE SET NULL;

-- Giữ tổng tiền các đơn hàng cũ.
UPDATE orders
SET subtotal_amount = total_amount
WHERE subtotal_amount IS NULL;
