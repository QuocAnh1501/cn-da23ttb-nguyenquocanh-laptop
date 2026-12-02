
const pool = require("../config/database");

function fail(message, statusCode = 400) {
    const error = new Error(message);
    error.statusCode = statusCode;
    throw error;
}

// Tính tiền không dùng số thực khi cộng/trừ.
// Ví dụ 14500000.00 -> BigInt(1450000000).
function cents(value) {
    const raw = String(value ?? "");

    if (!/^\d{1,13}(\.\d{1,2})?$/.test(raw)) {
        fail("Số tiền không hợp lệ");
    }

    const [whole, decimals = ""] = raw.split(".");

    return BigInt(whole) * 100n +
        BigInt(decimals.padEnd(2, "0"));
}

function sqlMoney(value) {
    return `${value / 100n}.` +
        String(value % 100n).padStart(2, "0");
}

function normalizeCode(raw) {
    if (raw == null || raw === "") return "";

    if (typeof raw !== "string") {
        fail("Mã giảm giá không hợp lệ");
    }

    const code = raw.trim().toUpperCase();

    if (!/^[A-Z0-9_-]{3,40}$/.test(code)) {
        fail("Mã phải có 3–40 ký tự không dấu, không khoảng trắng");
    }

    return code;
}

function vnToday() {
    const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Ho_Chi_Minh",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());

    const get = key =>
        parts.find(part => part.type === key).value;

    return `${get("year")}-${get("month")}-${get("day")}`;
}

function dateStr(value) {
    if (value == null || value === "") return null;

    if (
        typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        fail("Ngày phải theo định dạng YYYY-MM-DD");
    }

    const date = new Date(value + "T00:00:00Z");

    if (
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== value
    ) {
        fail("Ngày không tồn tại");
    }

    return value;
}

function positiveAmount(value, label, allowZero = false) {
    const amount = cents(value);

    if (
        (!allowZero && amount === 0n) ||
        amount > 100000000000n
    ) {
        fail(`${label} không hợp lệ`);
    }

    return sqlMoney(amount);
}

function positiveIntOrNull(value) {
    if (value == null || value === "") return null;

    if (
        typeof value !== "number" ||
        !Number.isSafeInteger(value) ||
        value < 1 ||
        value > 1000000
    ) {
        fail("Giới hạn lượt dùng phải từ 1 đến 1.000.000");
    }

    return value;
}

// Tính giảm giá tự động cho từng dòng sản phẩm.
// discountPercent: ví dụ "15.00" nghĩa là 15%.
function calculateAutomaticDiscount(lines, subtotalCents) {
    let originalTotal = 0n;
    let automaticTotal = 0n;

    const productDiscounts = [];

    for (const line of lines) {
        const quantity = Number(line.quantity);

        if (
            !Number.isSafeInteger(quantity) ||
            quantity <= 0
        ) {
            fail("Số lượng sản phẩm không hợp lệ");
        }

        const unitPrice = cents(line.unitPrice);
        const percent = cents(
            line.discountPercent ?? "0"
        );

        // Tối đa 50% theo chính sách Admin.
        if (percent > 5000n) {
            fail("Mức giảm giá sản phẩm không hợp lệ");
        }

        const lineOriginal =
            unitPrice * BigInt(quantity);

        originalTotal += lineOriginal;

        // Làm tròn tiền giảm của từng máy.
        const unitDiscount =
            (unitPrice * percent + 5000n) / 10000n;

        const lineDiscount =
            unitDiscount * BigInt(quantity);

        automaticTotal += lineDiscount;

        if (lineDiscount > 0n) {
            productDiscounts.push({
                product_id: Number(line.productId),
                percent: Number(line.discountPercent),
                quantity,
                discount_amount: sqlMoney(lineDiscount)
            });
        }
    }

    // Chống sai lệch giữa tổng tiền và chi tiết.
    if (
        lines.length > 0 &&
        originalTotal !== subtotalCents
    ) {
        fail(
            "Giá trị sản phẩm không khớp tạm tính",
            409
        );
    }

    return {
        automaticTotal,
        productDiscounts
    };
}

// ==============================================
// TÍNH GIẢM GIÁ + PHÍ VẬN CHUYỂN
// ==============================================


async function calculate(
    db,
    subtotalCents,
    rawCode,
    lock = false,
    lines = []
) {
    const [[settings]] = await db.query(
        `SELECT base_fee, free_shipping_from
         FROM shipping_settings
         WHERE id = 1`
    );

    if (!settings) {
        fail("Chưa cấu hình phí vận chuyển", 500);
    }

    // 1. Giảm tự động theo từng laptop.
    const automatic = calculateAutomaticDiscount(
        lines,
        subtotalCents
    );

    const automaticDiscountCents =
        automatic.automaticTotal;

    // Tiền hàng sau giảm tự động.
    const afterAuto =
        subtotalCents - automaticDiscountCents;

    // 2. Áp dụng mã giảm giá (nếu có).
    const code = normalizeCode(rawCode);

    let promotion = null;
    let couponDiscountCents = 0n;

    if (code) {
        const [[row]] = await db.query(
            `SELECT *
             FROM discount_codes
             WHERE code = ?
             ${lock ? "FOR UPDATE" : ""}`,
            [code]
        );

        if (!row || Number(row.is_active) !== 1) {
            fail("Mã giảm giá không tồn tại hoặc đã tắt");
        }

        const today = vnToday();

        const start = row.start_date
            ? new Date(row.start_date)
                .toISOString().slice(0, 10)
            : null;

        const end = row.end_date
            ? new Date(row.end_date)
                .toISOString().slice(0, 10)
            : null;

        if (start && today < start) {
            fail("Mã giảm giá chưa đến ngày áp dụng");
        }

        if (end && today > end) {
            fail("Mã giảm giá đã hết hạn");
        }

        if (
            row.usage_limit != null &&
            Number(row.used_count) >=
                Number(row.usage_limit)
        ) {
            fail("Mã giảm giá đã hết lượt sử dụng");
        }

        // Đơn tối thiểu tính SAU giảm tự động.
        if (afterAuto < cents(row.min_subtotal)) {
            fail(
                "Đơn hàng chưa đủ mức tối thiểu " +
                "để sử dụng mã giảm giá"
            );
        }

        promotion = row;

        if (row.kind === "percent") {
            couponDiscountCents =
                (
                    afterAuto * cents(row.value) +
                    5000n
                ) / 10000n;

            if (row.max_discount != null) {
                const cap = cents(row.max_discount);

                if (couponDiscountCents > cap) {
                    couponDiscountCents = cap;
                }
            }

        } else if (row.kind === "fixed") {
            couponDiscountCents = cents(row.value);
        }

        // Không giảm nhiều hơn tiền còn lại.
        if (couponDiscountCents > afterAuto) {
            couponDiscountCents = afterAuto;
        }
    }

    // 3. Tổng giảm của cả hai chương trình.
    const discountCents =
        automaticDiscountCents + couponDiscountCents;

    const discountedSubtotal =
        subtotalCents - discountCents;

    // 4. Tính phí vận chuyển.
    let shippingCents = cents(settings.base_fee);

    if (
        settings.free_shipping_from != null &&
        discountedSubtotal >=
            cents(settings.free_shipping_from)
    ) {
        shippingCents = 0n;
    }

    if (promotion?.kind === "free_shipping") {
        shippingCents = 0n;
    }

    const totalCents =
        discountedSubtotal + shippingCents;

    if (totalCents > 999999999999999n) {
        fail("Tổng tiền vượt giới hạn");
    }

    return {
        subtotalCents,
        automaticDiscountCents,
        couponDiscountCents,
        discountCents,
        shippingCents,
        totalCents,

        productDiscounts:
            automatic.productDiscounts,

        promotionId: promotion?.id ?? null,
        promotionCode: promotion?.code ?? null,
        promotionKind: promotion?.kind ?? null
    };
}


function publicQuote(quote) {
    return {
        subtotal_amount:
            sqlMoney(quote.subtotalCents),

        automatic_discount_amount:
            sqlMoney(quote.automaticDiscountCents),

        coupon_discount_amount:
            sqlMoney(quote.couponDiscountCents),

        // Tổng giảm giá, giữ tương thích với code cũ.
        discount_amount:
            sqlMoney(quote.discountCents),

        shipping_fee:
            sqlMoney(quote.shippingCents),

        total_amount:
            sqlMoney(quote.totalCents),

        promotion_code:
            quote.promotionCode,

        promotion_kind:
            quote.promotionKind,

        product_discounts:
            quote.productDiscounts
    };
}

// Chỉ tăng lượt dùng khi tạo đơn thành công.
// Câu UPDATE này phải chạy trong transaction tạo đơn.
async function consume(db, promotionId) {
    if (promotionId == null) return;

    const [result] = await db.query(
        `UPDATE discount_codes
         SET used_count = used_count + 1
         WHERE id = ?
           AND (
               usage_limit IS NULL
               OR used_count < usage_limit
           )`,
        [promotionId]
    );

    if (result.affectedRows !== 1) {
        fail("Mã vừa hết lượt, vui lòng kiểm tra lại đơn", 409);
    }
}

// Khôi phục lượt dùng nếu đơn được hủy hợp lệ.
async function release(db, promotionId) {
    if (promotionId == null) return;

    await db.query(
        `UPDATE discount_codes
         SET used_count = IF(
             used_count > 0,
             used_count - 1,
             0
         )
         WHERE id = ?`,
        [promotionId]
    );
}

// ==============================================
// ADMIN - XEM CẤU HÌNH VÀ MÃ KHUYẾN MÃI
// ==============================================

async function listAdmin() {
    const [settingsRows] = await pool.query(
        `SELECT base_fee, free_shipping_from
         FROM shipping_settings
         WHERE id = 1`
    );

    const [promotions] = await pool.query(
        `SELECT *
         FROM discount_codes
         ORDER BY id DESC`
    );

    return {
        settings: settingsRows[0],
        promotions
    };
}

// ==============================================
// ADMIN - ĐIỀU CHỈNH PHÍ VẬN CHUYỂN
// ==============================================

async function updateSettings(payload) {
    if (!payload || typeof payload !== "object") {
        fail("Dữ liệu không hợp lệ");
    }

    const base = positiveAmount(
        payload.base_fee,
        "Phí vận chuyển",
        true
    );

    if (cents(base) > 100000000n) {
        fail("Phí ship tối đa 1 triệu đồng");
    }

    const free = (
        payload.free_shipping_from == null ||
        payload.free_shipping_from === ""
    )
        ? null
        : positiveAmount(
            payload.free_shipping_from,
            "Ngưỡng miễn phí",
            true
        );

    await pool.query(
        `UPDATE shipping_settings
         SET base_fee = ?,
             free_shipping_from = ?
         WHERE id = 1`,
        [base, free]
    );

    return {
        base_fee: base,
        free_shipping_from: free
    };
}

// ==============================================
// ADMIN - KIỂM TRA DỮ LIỆU MÃ KHUYẾN MÃI
// ==============================================

function normalizePromo(body, isCreate) {
    if (
        !body ||
        typeof body !== "object" ||
        Array.isArray(body)
    ) {
        fail("Dữ liệu khuyến mãi không hợp lệ");
    }

    const kind = body.kind;

    if (
        !["percent", "fixed", "free_shipping"]
            .includes(kind)
    ) {
        fail("Loại khuyến mãi không hợp lệ");
    }

    const code = isCreate
        ? normalizeCode(body.code)
        : null;

    if (isCreate && !code) {
        fail("Vui lòng nhập mã giảm giá");
    }

    const value = kind === "free_shipping"
        ? "0.00"
        : positiveAmount(
            body.value,
            "Giá trị giảm"
        );

    if (
        kind === "percent" &&
        cents(value) > 10000n
    ) {
        fail("Phần trăm không được vượt quá 100%");
    }

    const min = positiveAmount(
        body.min_subtotal ?? 0,
        "Đơn tối thiểu",
        true
    );

    const max = (
        kind === "percent" &&
        body.max_discount != null &&
        body.max_discount !== ""
    )
        ? positiveAmount(
            body.max_discount,
            "Mức giảm tối đa"
        )
        : null;

    const usage = positiveIntOrNull(
        body.usage_limit
    );

    const from = dateStr(body.start_date);
    const to = dateStr(body.end_date);

    if (from && to && from > to) {
        fail("Ngày kết thúc phải từ ngày bắt đầu");
    }

    if (typeof body.is_active !== "boolean") {
        fail("Trạng thái phải là true hoặc false");
    }

    return {
        code,
        kind,
        value,
        min,
        max,
        usage,
        from,
        to,
        active: body.is_active ? 1 : 0
    };
}

// ==============================================
// ADMIN - TẠO MÃ GIẢM GIÁ
// ==============================================

async function createPromo(body) {
    const p = normalizePromo(body, true);

    try {
        const [result] = await pool.query(
            `INSERT INTO discount_codes (
                code,
                kind,
                value,
                min_subtotal,
                max_discount,
                usage_limit,
                start_date,
                end_date,
                is_active
             )
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                p.code,
                p.kind,
                p.value,
                p.min,
                p.max,
                p.usage,
                p.from,
                p.to,
                p.active
            ]
        );

        return { id: result.insertId };

    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            fail("Mã khuyến mãi đã tồn tại", 409);
        }

        throw error;
    }
}

// ==============================================
// ADMIN - SỬA HOẶC BẬT/TẮT MÃ
// ==============================================

async function updatePromo(id, body) {
    const p = normalizePromo(body, false);

    const [result] = await pool.query(
        `UPDATE discount_codes
         SET kind = ?,
             value = ?,
             min_subtotal = ?,
             max_discount = ?,
             usage_limit = ?,
             start_date = ?,
             end_date = ?,
             is_active = ?
         WHERE id = ?
           AND (
               ? IS NULL
               OR used_count <= ?
           )`,
        [
            p.kind,
            p.value,
            p.min,
            p.max,
            p.usage,
            p.from,
            p.to,
            p.active,
            id,
            p.usage,
            p.usage
        ]
    );

    if (result.affectedRows !== 1) {
        fail(
            "Không tìm thấy mã hoặc giới hạn nhỏ hơn lượt đã dùng",
            409
        );
    }

    return { id };
}

module.exports = {
    cents,
    sqlMoney,
    calculate,
    publicQuote,
    consume,
    release,
    listAdmin,
    updateSettings,
    createPromo,
    updatePromo
};
