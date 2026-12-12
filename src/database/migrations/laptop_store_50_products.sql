-- Laptop Store: them 50 san pham demo (khong xoa/sua 3 san pham hien co).
-- Chay sau khi da import schema.sql va cac migration can thiet.
-- Gia va cau hinh la du lieu tham khao/demo; can xac minh SKU truoc khi ban that.
USE laptop_store;

START TRANSACTION;

INSERT INTO categories (name, description, is_active) VALUES
('Laptop văn phòng - Sinh viên', 'Danh mục Laptop văn phòng - Sinh viên - dữ liệu demo', 1),
('Laptop Gaming', 'Danh mục Laptop Gaming - dữ liệu demo', 1),
('Laptop đồ họa - Sáng tạo', 'Danh mục Laptop đồ họa - Sáng tạo - dữ liệu demo', 1),
('Laptop doanh nhân - Cao cấp', 'Danh mục Laptop doanh nhân - Cao cấp - dữ liệu demo', 1),
('Laptop AI', 'Danh mục Laptop AI - dữ liệu demo', 1),
('Laptop mỏng nhẹ - 2 trong 1', 'Danh mục Laptop mỏng nhẹ - 2 trong 1 - dữ liệu demo', 1)
ON DUPLICATE KEY UPDATE description = VALUES(description), is_active = 1;

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'ASUS Vivobook Go 15', 'asus-vivobook-go-15-r5-7520u', 'ASUS', 'Vivobook Go 15', 'ASUS Vivobook Go 15 - Laptop văn phòng - Sinh viên. Cấu hình tham khảo: Ryzen 5 7520U; RAM 8GB LPDDR5; 512GB SSD NVMe; AMD Radeon 610M; màn hình 15.6 inch FHD. Phù hợp nhu cầu laptop văn phòng - sinh viên. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 14990000, 5, 'Ryzen 5 7520U', '8GB LPDDR5', '512GB SSD NVMe', 'AMD Radeon 610M', '15.6 inch FHD', NULL, 1
FROM categories c WHERE c.name = 'Laptop văn phòng - Sinh viên' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'asus-vivobook-go-15-r5-7520u');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'ASUS Vivobook 15', 'asus-vivobook-15-i5-1335u', 'ASUS', 'Vivobook 15', 'ASUS Vivobook 15 - Laptop văn phòng - Sinh viên. Cấu hình tham khảo: Intel Core i5-1335U; RAM 16GB DDR4; 512GB SSD NVMe; Intel Iris Xe; màn hình 15.6 inch FHD. Phù hợp nhu cầu laptop văn phòng - sinh viên. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 18490000, 5, 'Intel Core i5-1335U', '16GB DDR4', '512GB SSD NVMe', 'Intel Iris Xe', '15.6 inch FHD', NULL, 1
FROM categories c WHERE c.name = 'Laptop văn phòng - Sinh viên' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'asus-vivobook-15-i5-1335u');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'Acer Aspire 5 A515', 'acer-aspire-5-a515-i5-1335u', 'Acer', 'Aspire 5 A515', 'Acer Aspire 5 A515 - Laptop văn phòng - Sinh viên. Cấu hình tham khảo: Intel Core i5-1335U; RAM 16GB DDR4; 512GB SSD NVMe; Intel Iris Xe; màn hình 15.6 inch FHD. Phù hợp nhu cầu laptop văn phòng - sinh viên. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 18990000, 5, 'Intel Core i5-1335U', '16GB DDR4', '512GB SSD NVMe', 'Intel Iris Xe', '15.6 inch FHD', NULL, 1
FROM categories c WHERE c.name = 'Laptop văn phòng - Sinh viên' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'acer-aspire-5-a515-i5-1335u');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'Acer Aspire Lite 15', 'acer-aspire-lite-15-i5-1235u', 'Acer', 'Aspire Lite 15', 'Acer Aspire Lite 15 - Laptop văn phòng - Sinh viên. Cấu hình tham khảo: Intel Core i5-1235U; RAM 16GB DDR4; 512GB SSD NVMe; Intel Iris Xe; màn hình 15.6 inch FHD. Phù hợp nhu cầu laptop văn phòng - sinh viên. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 15990000, 5, 'Intel Core i5-1235U', '16GB DDR4', '512GB SSD NVMe', 'Intel Iris Xe', '15.6 inch FHD', NULL, 1
FROM categories c WHERE c.name = 'Laptop văn phòng - Sinh viên' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'acer-aspire-lite-15-i5-1235u');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'Lenovo IdeaPad Slim 3', 'lenovo-ideapad-slim-3-i5-1335u', 'Lenovo', 'IdeaPad Slim 3', 'Lenovo IdeaPad Slim 3 - Laptop văn phòng - Sinh viên. Cấu hình tham khảo: Intel Core i5-1335U; RAM 16GB DDR5; 512GB SSD NVMe; Intel Iris Xe; màn hình 15.6 inch FHD. Phù hợp nhu cầu laptop văn phòng - sinh viên. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 18490000, 5, 'Intel Core i5-1335U', '16GB DDR5', '512GB SSD NVMe', 'Intel Iris Xe', '15.6 inch FHD', NULL, 1
FROM categories c WHERE c.name = 'Laptop văn phòng - Sinh viên' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'lenovo-ideapad-slim-3-i5-1335u');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'Lenovo IdeaPad Slim 5', 'lenovo-ideapad-slim-5-ultra-5-125h', 'Lenovo', 'IdeaPad Slim 5', 'Lenovo IdeaPad Slim 5 - Laptop văn phòng - Sinh viên. Cấu hình tham khảo: Intel Core Ultra 5 125H; RAM 16GB LPDDR5X; 512GB SSD NVMe; Intel Arc Graphics; màn hình 14 inch OLED. Phù hợp nhu cầu laptop văn phòng - sinh viên. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 24990000, 5, 'Intel Core Ultra 5 125H', '16GB LPDDR5X', '512GB SSD NVMe', 'Intel Arc Graphics', '14 inch OLED', NULL, 1
FROM categories c WHERE c.name = 'Laptop văn phòng - Sinh viên' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'lenovo-ideapad-slim-5-ultra-5-125h');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'HP 15', 'hp-15-i5-1335u', 'HP', '15', 'HP 15 - Laptop văn phòng - Sinh viên. Cấu hình tham khảo: Intel Core i5-1335U; RAM 16GB DDR4; 512GB SSD NVMe; Intel Iris Xe; màn hình 15.6 inch FHD. Phù hợp nhu cầu laptop văn phòng - sinh viên. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 18990000, 5, 'Intel Core i5-1335U', '16GB DDR4', '512GB SSD NVMe', 'Intel Iris Xe', '15.6 inch FHD', NULL, 1
FROM categories c WHERE c.name = 'Laptop văn phòng - Sinh viên' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'hp-15-i5-1335u');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'HP 14', 'hp-14-r5-7530u', 'HP', '14', 'HP 14 - Laptop văn phòng - Sinh viên. Cấu hình tham khảo: AMD Ryzen 5 7530U; RAM 16GB DDR4; 512GB SSD NVMe; AMD Radeon Graphics; màn hình 14 inch FHD. Phù hợp nhu cầu laptop văn phòng - sinh viên. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 17490000, 5, 'AMD Ryzen 5 7530U', '16GB DDR4', '512GB SSD NVMe', 'AMD Radeon Graphics', '14 inch FHD', NULL, 1
FROM categories c WHERE c.name = 'Laptop văn phòng - Sinh viên' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'hp-14-r5-7530u');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'Dell Inspiron 15 3530', 'dell-inspiron-15-3530-i5-1334u', 'Dell', 'Inspiron 15 3530', 'Dell Inspiron 15 3530 - Laptop văn phòng - Sinh viên. Cấu hình tham khảo: Intel Core i5-1334U; RAM 16GB DDR4; 512GB SSD NVMe; Intel Iris Xe; màn hình 15.6 inch FHD. Phù hợp nhu cầu laptop văn phòng - sinh viên. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 19490000, 5, 'Intel Core i5-1334U', '16GB DDR4', '512GB SSD NVMe', 'Intel Iris Xe', '15.6 inch FHD', NULL, 1
FROM categories c WHERE c.name = 'Laptop văn phòng - Sinh viên' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'dell-inspiron-15-3530-i5-1334u');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'Dell Inspiron 14', 'dell-inspiron-14-ultra-5-125h', 'Dell', 'Inspiron 14', 'Dell Inspiron 14 - Laptop văn phòng - Sinh viên. Cấu hình tham khảo: Intel Core Ultra 5 125H; RAM 16GB LPDDR5X; 512GB SSD NVMe; Intel Arc Graphics; màn hình 14 inch FHD+. Phù hợp nhu cầu laptop văn phòng - sinh viên. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 24990000, 5, 'Intel Core Ultra 5 125H', '16GB LPDDR5X', '512GB SSD NVMe', 'Intel Arc Graphics', '14 inch FHD+', NULL, 1
FROM categories c WHERE c.name = 'Laptop văn phòng - Sinh viên' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'dell-inspiron-14-ultra-5-125h');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'MSI Modern 14', 'msi-modern-14-i5-1335u', 'MSI', 'Modern 14', 'MSI Modern 14 - Laptop văn phòng - Sinh viên. Cấu hình tham khảo: Intel Core i5-1335U; RAM 16GB DDR4; 512GB SSD NVMe; Intel Iris Xe; màn hình 14 inch FHD. Phù hợp nhu cầu laptop văn phòng - sinh viên. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 17990000, 5, 'Intel Core i5-1335U', '16GB DDR4', '512GB SSD NVMe', 'Intel Iris Xe', '14 inch FHD', NULL, 1
FROM categories c WHERE c.name = 'Laptop văn phòng - Sinh viên' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'msi-modern-14-i5-1335u');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'MSI Modern 15', 'msi-modern-15-i7-1355u', 'MSI', 'Modern 15', 'MSI Modern 15 - Laptop văn phòng - Sinh viên. Cấu hình tham khảo: Intel Core i7-1355U; RAM 16GB DDR4; 512GB SSD NVMe; Intel Iris Xe; màn hình 15.6 inch FHD. Phù hợp nhu cầu laptop văn phòng - sinh viên. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 21490000, 5, 'Intel Core i7-1355U', '16GB DDR4', '512GB SSD NVMe', 'Intel Iris Xe', '15.6 inch FHD', NULL, 1
FROM categories c WHERE c.name = 'Laptop văn phòng - Sinh viên' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'msi-modern-15-i7-1355u');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'Huawei MateBook D16', 'huawei-matebook-d16-i5-12450h', 'Huawei', 'MateBook D16', 'Huawei MateBook D16 - Laptop văn phòng - Sinh viên. Cấu hình tham khảo: Intel Core i5-12450H; RAM 16GB DDR4; 512GB SSD NVMe; Intel UHD Graphics; màn hình 16 inch FHD+. Phù hợp nhu cầu laptop văn phòng - sinh viên. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 19990000, 5, 'Intel Core i5-12450H', '16GB DDR4', '512GB SSD NVMe', 'Intel UHD Graphics', '16 inch FHD+', NULL, 1
FROM categories c WHERE c.name = 'Laptop văn phòng - Sinh viên' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'huawei-matebook-d16-i5-12450h');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'Apple MacBook Air 13 M4', 'apple-macbook-air-13-m4', 'Apple', 'MacBook Air 13 M4', 'Apple MacBook Air 13 M4 - Laptop văn phòng - Sinh viên. Cấu hình tham khảo: Apple M4; RAM 16GB Unified Memory; 256GB SSD; Apple GPU 8-core; màn hình 13.6 inch Liquid Retina. Phù hợp nhu cầu laptop văn phòng - sinh viên. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 26990000, 5, 'Apple M4', '16GB Unified Memory', '256GB SSD', 'Apple GPU 8-core', '13.6 inch Liquid Retina', NULL, 1
FROM categories c WHERE c.name = 'Laptop văn phòng - Sinh viên' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'apple-macbook-air-13-m4');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'ASUS TUF Gaming A15', 'asus-tuf-gaming-a15-r7-7435hs-rtx4050', 'ASUS', 'TUF Gaming A15', 'ASUS TUF Gaming A15 - Laptop Gaming. Cấu hình tham khảo: AMD Ryzen 7 7435HS; RAM 16GB DDR5; 512GB SSD NVMe; NVIDIA GeForce RTX 4050 6GB; màn hình 15.6 inch FHD 144Hz. Phù hợp nhu cầu laptop gaming. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 27990000, 5, 'AMD Ryzen 7 7435HS', '16GB DDR5', '512GB SSD NVMe', 'NVIDIA GeForce RTX 4050 6GB', '15.6 inch FHD 144Hz', NULL, 1
FROM categories c WHERE c.name = 'Laptop Gaming' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'asus-tuf-gaming-a15-r7-7435hs-rtx4050');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'ASUS TUF Gaming F15', 'asus-tuf-gaming-f15-i7-13620h-rtx4060', 'ASUS', 'TUF Gaming F15', 'ASUS TUF Gaming F15 - Laptop Gaming. Cấu hình tham khảo: Intel Core i7-13620H; RAM 16GB DDR5; 512GB SSD NVMe; NVIDIA GeForce RTX 4060 8GB; màn hình 15.6 inch FHD 144Hz. Phù hợp nhu cầu laptop gaming. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 32990000, 5, 'Intel Core i7-13620H', '16GB DDR5', '512GB SSD NVMe', 'NVIDIA GeForce RTX 4060 8GB', '15.6 inch FHD 144Hz', NULL, 1
FROM categories c WHERE c.name = 'Laptop Gaming' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'asus-tuf-gaming-f15-i7-13620h-rtx4060');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'ASUS ROG Strix G16', 'asus-rog-strix-g16-i7-14650hx-rtx4060', 'ASUS', 'ROG Strix G16', 'ASUS ROG Strix G16 - Laptop Gaming. Cấu hình tham khảo: Intel Core i7-14650HX; RAM 16GB DDR5; 1TB SSD NVMe; NVIDIA GeForce RTX 4060 8GB; màn hình 16 inch FHD+ 165Hz. Phù hợp nhu cầu laptop gaming. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 42990000, 5, 'Intel Core i7-14650HX', '16GB DDR5', '1TB SSD NVMe', 'NVIDIA GeForce RTX 4060 8GB', '16 inch FHD+ 165Hz', NULL, 1
FROM categories c WHERE c.name = 'Laptop Gaming' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'asus-rog-strix-g16-i7-14650hx-rtx4060');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'ASUS ROG Zephyrus G14', 'asus-rog-zephyrus-g14-r9-rtx4060', 'ASUS', 'ROG Zephyrus G14', 'ASUS ROG Zephyrus G14 - Laptop Gaming. Cấu hình tham khảo: AMD Ryzen 9 series; RAM 32GB LPDDR5X; 1TB SSD NVMe; NVIDIA GeForce RTX 4060 8GB; màn hình 14 inch OLED. Phù hợp nhu cầu laptop gaming. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 49990000, 5, 'AMD Ryzen 9 series', '32GB LPDDR5X', '1TB SSD NVMe', 'NVIDIA GeForce RTX 4060 8GB', '14 inch OLED', NULL, 1
FROM categories c WHERE c.name = 'Laptop Gaming' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'asus-rog-zephyrus-g14-r9-rtx4060');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'Lenovo LOQ 15', 'lenovo-loq-15-i5-13450hx-rtx4050', 'Lenovo', 'LOQ 15', 'Lenovo LOQ 15 - Laptop Gaming. Cấu hình tham khảo: Intel Core i5-13450HX; RAM 16GB DDR5; 512GB SSD NVMe; NVIDIA GeForce RTX 4050 6GB; màn hình 15.6 inch FHD 144Hz. Phù hợp nhu cầu laptop gaming. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 26990000, 5, 'Intel Core i5-13450HX', '16GB DDR5', '512GB SSD NVMe', 'NVIDIA GeForce RTX 4050 6GB', '15.6 inch FHD 144Hz', NULL, 1
FROM categories c WHERE c.name = 'Laptop Gaming' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'lenovo-loq-15-i5-13450hx-rtx4050');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'Lenovo LOQ 15AHP', 'lenovo-loq-15ahp-r7-rtx5060', 'Lenovo', 'LOQ 15AHP', 'Lenovo LOQ 15AHP - Laptop Gaming. Cấu hình tham khảo: AMD Ryzen 7 series; RAM 16GB DDR5; 512GB SSD NVMe; NVIDIA GeForce RTX 5060 8GB; màn hình 15.6 inch FHD 165Hz. Phù hợp nhu cầu laptop gaming. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 39990000, 5, 'AMD Ryzen 7 series', '16GB DDR5', '512GB SSD NVMe', 'NVIDIA GeForce RTX 5060 8GB', '15.6 inch FHD 165Hz', NULL, 1
FROM categories c WHERE c.name = 'Laptop Gaming' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'lenovo-loq-15ahp-r7-rtx5060');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'Lenovo Legion 5', 'lenovo-legion-5-i7-13650hx-rtx5060', 'Lenovo', 'Legion 5', 'Lenovo Legion 5 - Laptop Gaming. Cấu hình tham khảo: Intel Core i7-13650HX; RAM 16GB DDR5; 512GB SSD NVMe; NVIDIA GeForce RTX 5060 8GB; màn hình 15.6 inch FHD 165Hz. Phù hợp nhu cầu laptop gaming. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 40590000, 5, 'Intel Core i7-13650HX', '16GB DDR5', '512GB SSD NVMe', 'NVIDIA GeForce RTX 5060 8GB', '15.6 inch FHD 165Hz', NULL, 1
FROM categories c WHERE c.name = 'Laptop Gaming' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'lenovo-legion-5-i7-13650hx-rtx5060');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'Lenovo Legion Pro 5', 'lenovo-legion-pro-5-i9-14900hx-rtx5070', 'Lenovo', 'Legion Pro 5', 'Lenovo Legion Pro 5 - Laptop Gaming. Cấu hình tham khảo: Intel Core i9-14900HX; RAM 32GB DDR5; 1TB SSD NVMe; NVIDIA GeForce RTX 5070 8GB; màn hình 16 inch WQXGA 165Hz. Phù hợp nhu cầu laptop gaming. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 52990000, 5, 'Intel Core i9-14900HX', '32GB DDR5', '1TB SSD NVMe', 'NVIDIA GeForce RTX 5070 8GB', '16 inch WQXGA 165Hz', NULL, 1
FROM categories c WHERE c.name = 'Laptop Gaming' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'lenovo-legion-pro-5-i9-14900hx-rtx5070');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'Acer Nitro V15', 'acer-nitro-v15-i5-13420h-rtx4050', 'Acer', 'Nitro V15', 'Acer Nitro V15 - Laptop Gaming. Cấu hình tham khảo: Intel Core i5-13420H; RAM 16GB DDR5; 512GB SSD NVMe; NVIDIA GeForce RTX 4050 6GB; màn hình 15.6 inch FHD 144Hz. Phù hợp nhu cầu laptop gaming. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 26990000, 5, 'Intel Core i5-13420H', '16GB DDR5', '512GB SSD NVMe', 'NVIDIA GeForce RTX 4050 6GB', '15.6 inch FHD 144Hz', NULL, 1
FROM categories c WHERE c.name = 'Laptop Gaming' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'acer-nitro-v15-i5-13420h-rtx4050');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'Acer Nitro 16', 'acer-nitro-16-r7-8845hs-rtx4060', 'Acer', 'Nitro 16', 'Acer Nitro 16 - Laptop Gaming. Cấu hình tham khảo: AMD Ryzen 7 8845HS; RAM 16GB DDR5; 512GB SSD NVMe; NVIDIA GeForce RTX 4060 8GB; màn hình 16 inch WUXGA 165Hz. Phù hợp nhu cầu laptop gaming. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 34990000, 5, 'AMD Ryzen 7 8845HS', '16GB DDR5', '512GB SSD NVMe', 'NVIDIA GeForce RTX 4060 8GB', '16 inch WUXGA 165Hz', NULL, 1
FROM categories c WHERE c.name = 'Laptop Gaming' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'acer-nitro-16-r7-8845hs-rtx4060');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'Acer Predator Helios Neo 16', 'acer-predator-helios-neo-16-i7-14650hx-rtx4070', 'Acer', 'Predator Helios Neo 16', 'Acer Predator Helios Neo 16 - Laptop Gaming. Cấu hình tham khảo: Intel Core i7-14650HX; RAM 32GB DDR5; 1TB SSD NVMe; NVIDIA GeForce RTX 4070 8GB; màn hình 16 inch WQXGA 165Hz. Phù hợp nhu cầu laptop gaming. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 49990000, 5, 'Intel Core i7-14650HX', '32GB DDR5', '1TB SSD NVMe', 'NVIDIA GeForce RTX 4070 8GB', '16 inch WQXGA 165Hz', NULL, 1
FROM categories c WHERE c.name = 'Laptop Gaming' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'acer-predator-helios-neo-16-i7-14650hx-rtx4070');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'HP Victus 16', 'hp-victus-16-r7-8845hs-rtx4060', 'HP', 'Victus 16', 'HP Victus 16 - Laptop Gaming. Cấu hình tham khảo: AMD Ryzen 7 8845HS; RAM 16GB DDR5; 512GB SSD NVMe; NVIDIA GeForce RTX 4060 8GB; màn hình 16.1 inch FHD 144Hz. Phù hợp nhu cầu laptop gaming. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 33990000, 5, 'AMD Ryzen 7 8845HS', '16GB DDR5', '512GB SSD NVMe', 'NVIDIA GeForce RTX 4060 8GB', '16.1 inch FHD 144Hz', NULL, 1
FROM categories c WHERE c.name = 'Laptop Gaming' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'hp-victus-16-r7-8845hs-rtx4060');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'ASUS Vivobook Pro 15 OLED', 'asus-vivobook-pro-15-oled-r9-7940hs-rtx4050', 'ASUS', 'Vivobook Pro 15 OLED', 'ASUS Vivobook Pro 15 OLED - Laptop đồ họa - Sáng tạo. Cấu hình tham khảo: AMD Ryzen 9 7940HS; RAM 16GB DDR5; 1TB SSD NVMe; NVIDIA GeForce RTX 4050 6GB; màn hình 15.6 inch OLED 2.8K. Phù hợp nhu cầu laptop đồ họa - sáng tạo. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 34990000, 5, 'AMD Ryzen 9 7940HS', '16GB DDR5', '1TB SSD NVMe', 'NVIDIA GeForce RTX 4050 6GB', '15.6 inch OLED 2.8K', NULL, 1
FROM categories c WHERE c.name = 'Laptop đồ họa - Sáng tạo' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'asus-vivobook-pro-15-oled-r9-7940hs-rtx4050');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'ASUS ProArt P16', 'asus-proart-p16-ryzen-ai-9-rtx4060', 'ASUS', 'ProArt P16', 'ASUS ProArt P16 - Laptop đồ họa - Sáng tạo. Cấu hình tham khảo: AMD Ryzen AI 9 HX 370; RAM 32GB LPDDR5X; 1TB SSD NVMe; NVIDIA GeForce RTX 4060 8GB; màn hình 16 inch OLED 4K. Phù hợp nhu cầu laptop đồ họa - sáng tạo. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 59990000, 5, 'AMD Ryzen AI 9 HX 370', '32GB LPDDR5X', '1TB SSD NVMe', 'NVIDIA GeForce RTX 4060 8GB', '16 inch OLED 4K', NULL, 1
FROM categories c WHERE c.name = 'Laptop đồ họa - Sáng tạo' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'asus-proart-p16-ryzen-ai-9-rtx4060');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'Acer Swift X 14', 'acer-swift-x-14-ultra-7-rtx4060', 'Acer', 'Swift X 14', 'Acer Swift X 14 - Laptop đồ họa - Sáng tạo. Cấu hình tham khảo: Intel Core Ultra 7 155H; RAM 32GB LPDDR5X; 1TB SSD NVMe; NVIDIA GeForce RTX 4060 8GB; màn hình 14.5 inch OLED 2.8K. Phù hợp nhu cầu laptop đồ họa - sáng tạo. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 40990000, 5, 'Intel Core Ultra 7 155H', '32GB LPDDR5X', '1TB SSD NVMe', 'NVIDIA GeForce RTX 4060 8GB', '14.5 inch OLED 2.8K', NULL, 1
FROM categories c WHERE c.name = 'Laptop đồ họa - Sáng tạo' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'acer-swift-x-14-ultra-7-rtx4060');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'MSI Creator Z17', 'msi-creator-z17-i9-12900hk-rtx3070ti', 'MSI', 'Creator Z17', 'MSI Creator Z17 - Laptop đồ họa - Sáng tạo. Cấu hình tham khảo: Intel Core i9-12900HK; RAM 32GB DDR5; 1TB SSD NVMe; NVIDIA GeForce RTX 3070 Ti 8GB; màn hình 17 inch QHD+. Phù hợp nhu cầu laptop đồ họa - sáng tạo. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 64990000, 5, 'Intel Core i9-12900HK', '32GB DDR5', '1TB SSD NVMe', 'NVIDIA GeForce RTX 3070 Ti 8GB', '17 inch QHD+', NULL, 1
FROM categories c WHERE c.name = 'Laptop đồ họa - Sáng tạo' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'msi-creator-z17-i9-12900hk-rtx3070ti');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'Dell XPS 16', 'dell-xps-16-ultra-7-rtx4060', 'Dell', 'XPS 16', 'Dell XPS 16 - Laptop đồ họa - Sáng tạo. Cấu hình tham khảo: Intel Core Ultra 7 series; RAM 32GB LPDDR5X; 1TB SSD NVMe; NVIDIA GeForce RTX 4060 8GB; màn hình 16.3 inch OLED. Phù hợp nhu cầu laptop đồ họa - sáng tạo. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 59990000, 5, 'Intel Core Ultra 7 series', '32GB LPDDR5X', '1TB SSD NVMe', 'NVIDIA GeForce RTX 4060 8GB', '16.3 inch OLED', NULL, 1
FROM categories c WHERE c.name = 'Laptop đồ họa - Sáng tạo' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'dell-xps-16-ultra-7-rtx4060');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'Lenovo Yoga Pro 9i', 'lenovo-yoga-pro-9i-ultra-9-rtx4060', 'Lenovo', 'Yoga Pro 9i', 'Lenovo Yoga Pro 9i - Laptop đồ họa - Sáng tạo. Cấu hình tham khảo: Intel Core Ultra 9 series; RAM 32GB LPDDR5X; 1TB SSD NVMe; NVIDIA GeForce RTX 4060 8GB; màn hình 16 inch Mini LED. Phù hợp nhu cầu laptop đồ họa - sáng tạo. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 54990000, 5, 'Intel Core Ultra 9 series', '32GB LPDDR5X', '1TB SSD NVMe', 'NVIDIA GeForce RTX 4060 8GB', '16 inch Mini LED', NULL, 1
FROM categories c WHERE c.name = 'Laptop đồ họa - Sáng tạo' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'lenovo-yoga-pro-9i-ultra-9-rtx4060');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'HP Envy 16', 'hp-envy-16-i7-rtx4060', 'HP', 'Envy 16', 'HP Envy 16 - Laptop đồ họa - Sáng tạo. Cấu hình tham khảo: Intel Core i7 series; RAM 32GB DDR5; 1TB SSD NVMe; NVIDIA GeForce RTX 4060 8GB; màn hình 16 inch OLED. Phù hợp nhu cầu laptop đồ họa - sáng tạo. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 44990000, 5, 'Intel Core i7 series', '32GB DDR5', '1TB SSD NVMe', 'NVIDIA GeForce RTX 4060 8GB', '16 inch OLED', NULL, 1
FROM categories c WHERE c.name = 'Laptop đồ họa - Sáng tạo' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'hp-envy-16-i7-rtx4060');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'Dell Precision 3591', 'dell-precision-3591-ultra-7-rtx1000ada', 'Dell', 'Precision 3591', 'Dell Precision 3591 - Laptop đồ họa - Sáng tạo. Cấu hình tham khảo: Intel Core Ultra 7 series; RAM 32GB DDR5; 1TB SSD NVMe; NVIDIA RTX 1000 Ada 6GB; màn hình 15.6 inch FHD+. Phù hợp nhu cầu laptop đồ họa - sáng tạo. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 49990000, 5, 'Intel Core Ultra 7 series', '32GB DDR5', '1TB SSD NVMe', 'NVIDIA RTX 1000 Ada 6GB', '15.6 inch FHD+', NULL, 1
FROM categories c WHERE c.name = 'Laptop đồ họa - Sáng tạo' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'dell-precision-3591-ultra-7-rtx1000ada');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'Lenovo ThinkPad E14 Gen 6', 'lenovo-thinkpad-e14-gen6-ultra-5-125u', 'Lenovo', 'ThinkPad E14 Gen 6', 'Lenovo ThinkPad E14 Gen 6 - Laptop doanh nhân - Cao cấp. Cấu hình tham khảo: Intel Core Ultra 5 125U; RAM 16GB DDR5; 512GB SSD NVMe; Intel Graphics; màn hình 14 inch WUXGA. Phù hợp nhu cầu laptop doanh nhân - cao cấp. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 27990000, 5, 'Intel Core Ultra 5 125U', '16GB DDR5', '512GB SSD NVMe', 'Intel Graphics', '14 inch WUXGA', NULL, 1
FROM categories c WHERE c.name = 'Laptop doanh nhân - Cao cấp' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'lenovo-thinkpad-e14-gen6-ultra-5-125u');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'Lenovo ThinkPad T14 Gen 5', 'lenovo-thinkpad-t14-gen5-ultra-7-155u', 'Lenovo', 'ThinkPad T14 Gen 5', 'Lenovo ThinkPad T14 Gen 5 - Laptop doanh nhân - Cao cấp. Cấu hình tham khảo: Intel Core Ultra 7 155U; RAM 32GB DDR5; 1TB SSD NVMe; Intel Graphics; màn hình 14 inch WUXGA. Phù hợp nhu cầu laptop doanh nhân - cao cấp. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 39990000, 5, 'Intel Core Ultra 7 155U', '32GB DDR5', '1TB SSD NVMe', 'Intel Graphics', '14 inch WUXGA', NULL, 1
FROM categories c WHERE c.name = 'Laptop doanh nhân - Cao cấp' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'lenovo-thinkpad-t14-gen5-ultra-7-155u');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'Lenovo ThinkPad X1 Carbon Gen 12', 'lenovo-thinkpad-x1-carbon-gen12-ultra7', 'Lenovo', 'ThinkPad X1 Carbon Gen 12', 'Lenovo ThinkPad X1 Carbon Gen 12 - Laptop doanh nhân - Cao cấp. Cấu hình tham khảo: Intel Core Ultra 7 155U; RAM 32GB LPDDR5X; 1TB SSD NVMe; Intel Arc Graphics; màn hình 14 inch 2.8K. Phù hợp nhu cầu laptop doanh nhân - cao cấp. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 54990000, 5, 'Intel Core Ultra 7 155U', '32GB LPDDR5X', '1TB SSD NVMe', 'Intel Arc Graphics', '14 inch 2.8K', NULL, 1
FROM categories c WHERE c.name = 'Laptop doanh nhân - Cao cấp' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'lenovo-thinkpad-x1-carbon-gen12-ultra7');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'Dell Latitude 5450', 'dell-latitude-5450-ultra-5-135u', 'Dell', 'Latitude 5450', 'Dell Latitude 5450 - Laptop doanh nhân - Cao cấp. Cấu hình tham khảo: Intel Core Ultra 5 135U; RAM 16GB DDR5; 512GB SSD NVMe; Intel Graphics; màn hình 14 inch FHD+. Phù hợp nhu cầu laptop doanh nhân - cao cấp. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 32990000, 5, 'Intel Core Ultra 5 135U', '16GB DDR5', '512GB SSD NVMe', 'Intel Graphics', '14 inch FHD+', NULL, 1
FROM categories c WHERE c.name = 'Laptop doanh nhân - Cao cấp' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'dell-latitude-5450-ultra-5-135u');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'HP EliteBook 840 G11', 'hp-elitebook-840-g11-ultra-5-125u', 'HP', 'EliteBook 840 G11', 'HP EliteBook 840 G11 - Laptop doanh nhân - Cao cấp. Cấu hình tham khảo: Intel Core Ultra 5 125U; RAM 16GB DDR5; 512GB SSD NVMe; Intel Graphics; màn hình 14 inch WUXGA. Phù hợp nhu cầu laptop doanh nhân - cao cấp. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 34990000, 5, 'Intel Core Ultra 5 125U', '16GB DDR5', '512GB SSD NVMe', 'Intel Graphics', '14 inch WUXGA', NULL, 1
FROM categories c WHERE c.name = 'Laptop doanh nhân - Cao cấp' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'hp-elitebook-840-g11-ultra-5-125u');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'ASUS ExpertBook P5', 'asus-expertbook-p5-ultra-5-226v', 'ASUS', 'ExpertBook P5', 'ASUS ExpertBook P5 - Laptop doanh nhân - Cao cấp. Cấu hình tham khảo: Intel Core Ultra 5 226V; RAM 16GB LPDDR5X; 512GB SSD NVMe; Intel Arc Graphics; màn hình 14 inch WQXGA. Phù hợp nhu cầu laptop doanh nhân - cao cấp. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 28690000, 5, 'Intel Core Ultra 5 226V', '16GB LPDDR5X', '512GB SSD NVMe', 'Intel Arc Graphics', '14 inch WQXGA', NULL, 1
FROM categories c WHERE c.name = 'Laptop doanh nhân - Cao cấp' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'asus-expertbook-p5-ultra-5-226v');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'ASUS Zenbook S14 UX5406', 'asus-zenbook-s14-ux5406-ultra7-258v', 'ASUS', 'Zenbook S14 UX5406', 'ASUS Zenbook S14 UX5406 - Laptop AI. Cấu hình tham khảo: Intel Core Ultra 7 258V; RAM 32GB LPDDR5X; 1TB SSD NVMe; Intel Arc Graphics; màn hình 14 inch OLED. Phù hợp nhu cầu laptop ai. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 39990000, 5, 'Intel Core Ultra 7 258V', '32GB LPDDR5X', '1TB SSD NVMe', 'Intel Arc Graphics', '14 inch OLED', NULL, 1
FROM categories c WHERE c.name = 'Laptop AI' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'asus-zenbook-s14-ux5406-ultra7-258v');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'Lenovo Yoga Slim 7x', 'lenovo-yoga-slim-7x-snapdragon-x-elite', 'Lenovo', 'Yoga Slim 7x', 'Lenovo Yoga Slim 7x - Laptop AI. Cấu hình tham khảo: Qualcomm Snapdragon X Elite; RAM 32GB LPDDR5X; 1TB SSD NVMe; Qualcomm Adreno; màn hình 14.5 inch OLED. Phù hợp nhu cầu laptop ai. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 34990000, 5, 'Qualcomm Snapdragon X Elite', '32GB LPDDR5X', '1TB SSD NVMe', 'Qualcomm Adreno', '14.5 inch OLED', NULL, 1
FROM categories c WHERE c.name = 'Laptop AI' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'lenovo-yoga-slim-7x-snapdragon-x-elite');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'HP OmniBook X 14', 'hp-omnibook-x-14-snapdragon-x-elite', 'HP', 'OmniBook X 14', 'HP OmniBook X 14 - Laptop AI. Cấu hình tham khảo: Qualcomm Snapdragon X Elite; RAM 16GB LPDDR5X; 512GB SSD NVMe; Qualcomm Adreno; màn hình 14 inch 2.2K. Phù hợp nhu cầu laptop ai. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 29990000, 5, 'Qualcomm Snapdragon X Elite', '16GB LPDDR5X', '512GB SSD NVMe', 'Qualcomm Adreno', '14 inch 2.2K', NULL, 1
FROM categories c WHERE c.name = 'Laptop AI' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'hp-omnibook-x-14-snapdragon-x-elite');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'Acer Swift 14 AI', 'acer-swift-14-ai-ultra7-258v', 'Acer', 'Swift 14 AI', 'Acer Swift 14 AI - Laptop AI. Cấu hình tham khảo: Intel Core Ultra 7 258V; RAM 32GB LPDDR5X; 1TB SSD NVMe; Intel Arc Graphics; màn hình 14 inch OLED. Phù hợp nhu cầu laptop ai. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 36990000, 5, 'Intel Core Ultra 7 258V', '32GB LPDDR5X', '1TB SSD NVMe', 'Intel Arc Graphics', '14 inch OLED', NULL, 1
FROM categories c WHERE c.name = 'Laptop AI' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'acer-swift-14-ai-ultra7-258v');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'ASUS Vivobook S14 AI', 'asus-vivobook-s14-ai-ultra7-258v', 'ASUS', 'Vivobook S14 AI', 'ASUS Vivobook S14 AI - Laptop AI. Cấu hình tham khảo: Intel Core Ultra 7 258V; RAM 16GB LPDDR5X; 512GB SSD NVMe; Intel Arc Graphics; màn hình 14 inch OLED. Phù hợp nhu cầu laptop ai. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 29990000, 5, 'Intel Core Ultra 7 258V', '16GB LPDDR5X', '512GB SSD NVMe', 'Intel Arc Graphics', '14 inch OLED', NULL, 1
FROM categories c WHERE c.name = 'Laptop AI' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'asus-vivobook-s14-ai-ultra7-258v');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'Lenovo Yoga 7 2-in-1 14', 'lenovo-yoga-7-2-in-1-14-ultra7', 'Lenovo', 'Yoga 7 2-in-1 14', 'Lenovo Yoga 7 2-in-1 14 - Laptop mỏng nhẹ - 2 trong 1. Cấu hình tham khảo: Intel Core Ultra 7 series; RAM 32GB LPDDR5X; 1TB SSD NVMe; Intel Arc Graphics; màn hình 14 inch OLED Touch. Phù hợp nhu cầu laptop mỏng nhẹ - 2 trong 1. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 42990000, 5, 'Intel Core Ultra 7 series', '32GB LPDDR5X', '1TB SSD NVMe', 'Intel Arc Graphics', '14 inch OLED Touch', NULL, 1
FROM categories c WHERE c.name = 'Laptop mỏng nhẹ - 2 trong 1' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'lenovo-yoga-7-2-in-1-14-ultra7');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'HP OmniBook X Flip 14', 'hp-omnibook-x-flip-14-ultra7-258v', 'HP', 'OmniBook X Flip 14', 'HP OmniBook X Flip 14 - Laptop mỏng nhẹ - 2 trong 1. Cấu hình tham khảo: Intel Core Ultra 7 258V; RAM 32GB LPDDR5X; 512GB SSD NVMe; Intel Arc Graphics; màn hình 14 inch 2K Touch. Phù hợp nhu cầu laptop mỏng nhẹ - 2 trong 1. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 39290000, 5, 'Intel Core Ultra 7 258V', '32GB LPDDR5X', '512GB SSD NVMe', 'Intel Arc Graphics', '14 inch 2K Touch', NULL, 1
FROM categories c WHERE c.name = 'Laptop mỏng nhẹ - 2 trong 1' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'hp-omnibook-x-flip-14-ultra7-258v');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'ASUS Vivobook S Flip 14', 'asus-vivobook-s-flip-14-ultra5', 'ASUS', 'Vivobook S Flip 14', 'ASUS Vivobook S Flip 14 - Laptop mỏng nhẹ - 2 trong 1. Cấu hình tham khảo: Intel Core Ultra 5 series; RAM 16GB LPDDR5X; 512GB SSD NVMe; Intel Graphics; màn hình 14 inch OLED Touch. Phù hợp nhu cầu laptop mỏng nhẹ - 2 trong 1. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 27990000, 5, 'Intel Core Ultra 5 series', '16GB LPDDR5X', '512GB SSD NVMe', 'Intel Graphics', '14 inch OLED Touch', NULL, 1
FROM categories c WHERE c.name = 'Laptop mỏng nhẹ - 2 trong 1' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'asus-vivobook-s-flip-14-ultra5');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'Lenovo Yoga 9i 2-in-1 14', 'lenovo-yoga-9i-2-in-1-14-ultra7', 'Lenovo', 'Yoga 9i 2-in-1 14', 'Lenovo Yoga 9i 2-in-1 14 - Laptop mỏng nhẹ - 2 trong 1. Cấu hình tham khảo: Intel Core Ultra 7 series; RAM 32GB LPDDR5X; 1TB SSD NVMe; Intel Arc Graphics; màn hình 14 inch OLED Touch. Phù hợp nhu cầu laptop mỏng nhẹ - 2 trong 1. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 49990000, 5, 'Intel Core Ultra 7 series', '32GB LPDDR5X', '1TB SSD NVMe', 'Intel Arc Graphics', '14 inch OLED Touch', NULL, 1
FROM categories c WHERE c.name = 'Laptop mỏng nhẹ - 2 trong 1' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'lenovo-yoga-9i-2-in-1-14-ultra7');

INSERT INTO products (category_id, name, slug, brand, model, description, price, stock, cpu, ram, storage, gpu, screen_size, image_url, is_active)
SELECT c.id, 'HP Envy x360 14', 'hp-envy-x360-14-r7-8840hs', 'HP', 'Envy x360 14', 'HP Envy x360 14 - Laptop mỏng nhẹ - 2 trong 1. Cấu hình tham khảo: AMD Ryzen 7 8840HS; RAM 16GB LPDDR5X; 1TB SSD NVMe; AMD Radeon 780M; màn hình 14 inch OLED Touch. Phù hợp nhu cầu laptop mỏng nhẹ - 2 trong 1. Vui lòng xác minh đúng mã SKU và cấu hình trước khi kinh doanh.', 32990000, 5, 'AMD Ryzen 7 8840HS', '16GB LPDDR5X', '1TB SSD NVMe', 'AMD Radeon 780M', '14 inch OLED Touch', NULL, 1
FROM categories c WHERE c.name = 'Laptop mỏng nhẹ - 2 trong 1' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = 'hp-envy-x360-14-r7-8840hs');

COMMIT;

-- Kiem tra so luong san pham theo danh muc:
SELECT c.name AS category_name, COUNT(p.id) AS product_count
FROM categories c LEFT JOIN products p ON p.category_id = c.id AND p.is_active = 1
WHERE c.name IN ('Laptop văn phòng - Sinh viên', 'Laptop Gaming', 'Laptop đồ họa - Sáng tạo', 'Laptop doanh nhân - Cao cấp', 'Laptop AI', 'Laptop mỏng nhẹ - 2 trong 1')
GROUP BY c.id, c.name ORDER BY c.name;

-- Tong so san pham moi duoc them se toi da 50; neu slug da ton tai thi bo qua.