
(() => {
    "use strict";

    const {
        $,
        api,
        element,
        button,
        message,
        start
    } = window.LaptopAdmin;

    let promotions = [];
    let editingId = null;
    let busy = false;

    function money(value) {
        return new Intl.NumberFormat("vi-VN", {
            maximumFractionDigits: 2
        }).format(Number(value || 0)) + " đ";
    }

    function iso(value) {
        if (value == null) return "";

        if (value instanceof Date) {
            return value.toISOString().slice(0, 10);
        }

        return String(value).slice(0, 10);
    }

    // ==========================================
    // HIỂN THỊ DANH SÁCH MÃ
    // ==========================================

    function render() {
        const tbody = $("promoTable");
        tbody.replaceChildren();

        $("pricingNote").textContent =
            `Có ${promotions.length} mã khuyến mãi.`;

        const labels = {
            percent: "Giảm %",
            fixed: "Giảm tiền",
            free_shipping: "Miễn phí ship"
        };

        for (const promo of promotions) {
            const row = element("tr");

            const valueText =
                promo.kind === "percent"
                    ? `${promo.value}% (tối đa ${
                        promo.max_discount == null
                            ? "không giới hạn"
                            : money(promo.max_discount)
                    })`
                    : promo.kind === "fixed"
                        ? money(promo.value)
                        : "Miễn phí ship";

            const values = [
                promo.code,
                labels[promo.kind] || promo.kind,
                valueText,
                money(promo.min_subtotal),
                `${promo.used_count}/${promo.usage_limit ?? "∞"}`,
                `${iso(promo.start_date) || "Bất kỳ"} → ${
                    iso(promo.end_date) || "Bất kỳ"
                }`,
                Number(promo.is_active) === 1
                    ? "Đang bật"
                    : "Đã tắt"
            ];

            for (const value of values) {
                row.appendChild(element("td", value));
            }

            const actionCell = element("td");
            const actions = element(
                "div",
                "",
                "admin-actions"
            );

            const editButton = button(
                "Sửa",
                "admin-action-edit",
                () => beginEdit(promo)
            );

            const toggleButton = button(
                Number(promo.is_active) === 1
                    ? "Tắt"
                    : "Bật",

                "admin-orders-btn",

                () => togglePromo(promo)
            );

            editButton.disabled = busy;
            toggleButton.disabled = busy;

            actions.append(
                editButton,
                toggleButton
            );

            actionCell.appendChild(actions);
            row.appendChild(actionCell);

            tbody.appendChild(row);
        }

        if (!promotions.length) {
            const row = element("tr");
            const cell = element(
                "td",
                "Chưa có mã giảm giá."
            );

            cell.colSpan = 8;
            row.appendChild(cell);
            tbody.appendChild(row);
        }
    }

    // ==========================================
    // ĐỌC DỮ LIỆU FORM
    // ==========================================

    function payload() {
        const kind = $("promoKind").value;

        return {
            code: $("promoCode").value
                .trim().toUpperCase(),

            kind,

            value: kind === "free_shipping"
                ? "0"
                : $("promoValue").value,

            min_subtotal: $("promoMin").value,

            max_discount: kind === "percent"
                ? ($("promoCap").value || null)
                : null,

            usage_limit: $("promoLimit").value
                ? Number($("promoLimit").value)
                : null,

            start_date:
                $("promoStart").value || null,

            end_date:
                $("promoEnd").value || null,

            is_active:
                $("promoActive").value === "1"
        };
    }

    // ==========================================
    // BẮT ĐẦU SỬA MÃ
    // ==========================================

    function beginEdit(promo) {
        editingId = Number(promo.id);

        $("promoCode").value = promo.code;
        $("promoCode").disabled = true;

        $("promoKind").value = promo.kind;
        $("promoValue").value = promo.value;
        $("promoMin").value = promo.min_subtotal;

        $("promoCap").value =
            promo.max_discount ?? "";

        $("promoLimit").value =
            promo.usage_limit ?? "";

        $("promoStart").value =
            iso(promo.start_date);

        $("promoEnd").value =
            iso(promo.end_date);

        $("promoActive").value =
            Number(promo.is_active) === 1
                ? "1"
                : "0";

        $("promoSave").textContent =
            "Lưu chỉnh sửa";

        $("promoFormTitle").textContent =
            `Sửa mã ${promo.code}`;

        $("promoCancel").hidden = false;

        updateKind();

        $("promoForm").scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    function resetForm() {
        editingId = null;

        $("promoForm").reset();
        $("promoCode").disabled = false;

        $("promoSave").textContent = "Tạo mã";

        $("promoFormTitle").textContent =
            "Tạo mã giảm giá mới";

        $("promoCancel").hidden = true;

        updateKind();
    }

    function updateKind() {
        const kind = $("promoKind").value;

        $("promoValue").disabled =
            kind === "free_shipping";

        $("promoCap").disabled =
            kind !== "percent";

        if (kind === "free_shipping") {
            $("promoValue").value = "0";
        }
    }

    // ==========================================
    // TẢI DỮ LIỆU
    // ==========================================

    async function load() {
        const data = await api("/admin/pricing");

        promotions = data.promotions;

        $("baseFee").value =
            data.settings.base_fee;

        $("freeFrom").value =
            data.settings.free_shipping_from ?? "";

        render();
    }

    // ==========================================
    // BẬT / TẮT MÃ
    // ==========================================

    async function togglePromo(promo) {
        if (busy) return;

        busy = true;
        render();

        try {
            await api(
                `/admin/pricing/promotions/${promo.id}`,
                {
                    method: "PUT",

                    body: JSON.stringify({
                        kind: promo.kind,
                        value: promo.value,

                        min_subtotal:
                            promo.min_subtotal,

                        max_discount:
                            promo.max_discount,

                        usage_limit:
                            promo.usage_limit,

                        start_date:
                            iso(promo.start_date) || null,

                        end_date:
                            iso(promo.end_date) || null,

                        is_active:
                            Number(promo.is_active) !== 1
                    })
                }
            );

            await load();

            message(
                "pricingMessage",
                "Đã thay đổi trạng thái mã khuyến mãi."
            );

        } catch (error) {
            message(
                "pricingMessage",
                error.message,
                true
            );

        } finally {
            busy = false;
            render();
        }
    }

    // ==========================================
    // SỰ KIỆN GIAO DIỆN
    // ==========================================

    $("promoKind").addEventListener(
        "change",
        updateKind
    );

    $("promoCancel").addEventListener(
        "click",
        resetForm
    );

    $("pricingReload").addEventListener(
        "click",
        async () => {
            try {
                await load();

                message(
                    "pricingMessage",
                    "Đã làm mới dữ liệu."
                );

            } catch (error) {
                message(
                    "pricingMessage",
                    error.message,
                    true
                );
            }
        }
    );

    // ==========================================
    // LƯU PHÍ SHIP
    // ==========================================

    $("shippingForm").addEventListener(
        "submit",
        async event => {
            event.preventDefault();

            try {
                await api(
                    "/admin/pricing/shipping",
                    {
                        method: "PUT",

                        body: JSON.stringify({
                            base_fee:
                                $("baseFee").value,

                            free_shipping_from:
                                $("freeFrom").value || null
                        })
                    }
                );

                message(
                    "pricingMessage",
                    "Đã lưu phí ship cho các đơn hàng mới."
                );

                await load();

            } catch (error) {
                message(
                    "pricingMessage",
                    error.message,
                    true
                );
            }
        }
    );

    // ==========================================
    // TẠO HOẶC SỬA MÃ
    // ==========================================

    $("promoForm").addEventListener(
        "submit",
        async event => {
            event.preventDefault();

            if (busy) return;

            busy = true;
            $("promoSave").disabled = true;

            try {
                const isNew = editingId === null;

                const path = isNew
                    ? "/admin/pricing/promotions"
                    : `/admin/pricing/promotions/${editingId}`;

                await api(path, {
                    method: isNew ? "POST" : "PUT",
                    body: JSON.stringify(payload())
                });

                resetForm();
                await load();

                message(
                    "pricingMessage",
                    "Đã lưu mã khuyến mãi thành công."
                );

            } catch (error) {
                message(
                    "pricingMessage",
                    error.message,
                    true
                );

            } finally {
                busy = false;
                $("promoSave").disabled = false;
                render();
            }
        }
    );

    updateKind();
    start(load);

})();
