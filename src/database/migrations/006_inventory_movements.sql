
-- =============================================
-- LAPTOP STORE - NHAT KY QUAN LY TON KHO
-- =============================================

CREATE TABLE IF NOT EXISTS inventory_movements (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    product_id INT UNSIGNED NOT NULL,
    admin_id INT UNSIGNED NULL,

    movement_type ENUM(
        'restock',
        'adjustment'
    ) NOT NULL,

    quantity_change BIGINT NOT NULL,
    stock_before INT UNSIGNED NOT NULL,
    stock_after INT UNSIGNED NOT NULL,

    note VARCHAR(255) NOT NULL,

    created_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    INDEX idx_inventory_product_time (
        product_id,
        created_at
    ),

    INDEX idx_inventory_admin_time (
        admin_id,
        created_at
    ),

    CONSTRAINT fk_inventory_product
        FOREIGN KEY (product_id)
        REFERENCES products(id),

    CONSTRAINT fk_inventory_admin
        FOREIGN KEY (admin_id)
        REFERENCES users(id)
        ON DELETE SET NULL

) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;
