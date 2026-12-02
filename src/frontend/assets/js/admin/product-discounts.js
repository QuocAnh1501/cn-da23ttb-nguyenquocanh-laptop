
(() => {
    "use strict";

    const { $, api, element, message } =
        window.LaptopAdmin;

    let products = [];

    function money(value) {
        return new Intl.NumberFormat("vi-VN", {
            style: "currency",
            currency: "VND",
            maximumFractionDigits: 0
        }).format(Number(value));
    }

    function normalize(value) {
        return String(value ?? "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/đ/g, "d");
    }

    // Hiển thị danh sách laptop.
    function render() {
        const body = $("autoDiscountTable");
        const query = normalize(
            $("autoDiscountSearch").value.trim()
        );

        body.replaceChildren();

        const filtered = products.filter(product =>
            normalize([
                product.name,
                product.brand
            ].join(" ")).includes(query)
        );

        for (const product of filtered) {
            const row = element("tr");

            const name = element("td", product.name);
            const price = element(
                "td",
                money(product.price)
            );

            const percentCell = element("td");
            const input = document.createElement("input");

            input.type = "number";
            input.min = "0";
            input.max = "50";
            input.step = "0.01";
            input.required = true;

            input.value =
                Number(product.auto_discount_percent);

            input.style.width = "100px";
            input.style.padding = "9px";
            input.style.border = "1px solid #cbd5e1";
            input.style.borderRadius = "8px";

            percentCell.appendChild(input);

            const finalPriceCell = element("td");

            function updatePreview() {
                const rate = Number(input.value);
                const valid = Number.isFinite(rate) &&
                    rate >= 0 &&
                    rate <= 50;

                finalPriceCell.textContent = valid
                    ? money(
                        Number(product.price) *
                        (1 - rate / 100)
                    )
                    : "Không hợp lệ";
            }

            input.addEventListener(
                "input",
                updatePreview
            );

            updatePreview();

            const actionCell = element("td");

            const save = document.createElement("button");
            save.type = "button";
            save.className = "admin-primary-btn";
            save.textContent = "Lưu giảm giá";

            save.addEventListener("click", async () => {
                const percent = Number(input.value);

                if (
                    !input.value.trim() ||
                    !Number.isFinite(percent) ||
                    percent < 0 ||
                    percent > 50 ||
                    !Number.isInteger(
                        Math.round(percent * 100)
                    ) ||
                    Math.abs(
                        percent * 100 -
                        Math.round(percent * 100)
                    ) > 0.000001
                ) {
                    message(
                        "autoDiscountMessage",
                        "Tỷ lệ phải từ 0 đến 50%, " +
                        "tối đa 2 chữ số thập phân.",
                        true
                    );
                    return;
                }

                save.disabled = true;
                save.textContent = "Đang lưu...";

                try {
                    await api(
                        `/admin/pricing/product-discounts/${product.id}`,
                        {
                            method: "PUT",
                            body: JSON.stringify({
                                percent
                            })
                        }
                    );

                    message(
                        "autoDiscountMessage",
                        `Đã lưu mức giảm ${percent}% ` +
                        `cho ${product.name}.`
                    );

                    await load();

                } catch (error) {
                    message(
                        "autoDiscountMessage",
                        error.message,
                        true
                    );

                    save.disabled = false;
                    save.textContent = "Lưu giảm giá";
                }
            });

            actionCell.appendChild(save);

            row.append(
                name,
                price,
                percentCell,
                finalPriceCell,
                actionCell
            );

            body.appendChild(row);
        }

        if (filtered.length === 0) {
            const row = element("tr");

            const cell = element(
                "td",
                "Không có laptop phù hợp."
            );

            cell.colSpan = 5;

            row.appendChild(cell);
            body.appendChild(row);
        }
    }

    async function load() {
        products = await api(
            "/admin/pricing/product-discounts"
        );

        if (!Array.isArray(products)) {
            throw new Error(
                "Dữ liệu laptop không hợp lệ"
            );
        }

        render();
    }

    $("autoDiscountSearch").addEventListener(
        "input",
        render
    );

    $("autoDiscountReload").addEventListener(
        "click",
        () => {
            load().catch(error => {
                message(
                    "autoDiscountMessage",
                    error.message,
                    true
                );
            });
        }
    );

    load().catch(error => {
        message(
            "autoDiscountMessage",
            error.message,
            true
        );
    });

})();
