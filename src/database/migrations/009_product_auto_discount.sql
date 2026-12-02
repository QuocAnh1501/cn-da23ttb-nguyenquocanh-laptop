
-- LAPTOP STORE
-- GIAM GIA TU DONG THEO SAN PHAM

ALTER TABLE products
    ADD COLUMN auto_discount_percent
        DECIMAL(5,2) NOT NULL DEFAULT 0.00,

    ADD CONSTRAINT chk_product_auto_discount
        CHECK (
            auto_discount_percent >= 0
            AND auto_discount_percent <= 50
        );

-- Tach tien giam tu dong va tien giam bang ma.
-- discount_amount van la TONG cua hai khoan.
ALTER TABLE orders
    ADD COLUMN automatic_discount_amount
        DECIMAL(15,2) NOT NULL DEFAULT 0.00
        AFTER discount_amount,

    ADD COLUMN coupon_discount_amount
        DECIMAL(15,2) NOT NULL DEFAULT 0.00
        AFTER automatic_discount_amount;
