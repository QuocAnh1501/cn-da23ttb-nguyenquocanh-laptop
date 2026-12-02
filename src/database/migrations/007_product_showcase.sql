
-- LAPTOP STORE
-- QUAN LY SAN PHAM NOI BAT VA BAN CHAY

CREATE TABLE IF NOT EXISTS product_showcase_rules (
    product_id INT UNSIGNED NOT NULL,

    featured_mode ENUM(
        'auto', 'pin', 'hide'
    ) NOT NULL DEFAULT 'auto',

    bestseller_mode ENUM(
        'auto', 'hide'
    ) NOT NULL DEFAULT 'auto',

    updated_by INT UNSIGNED NULL,

    updated_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (product_id),

    CONSTRAINT fk_showcase_product
        FOREIGN KEY (product_id)
        REFERENCES products(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_showcase_admin
        FOREIGN KEY (updated_by)
        REFERENCES users(id)
        ON DELETE SET NULL

) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;
