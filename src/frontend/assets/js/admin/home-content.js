
/* ==================================================
   ADMIN - QUẢN LÝ BANNER VÀ CHƯƠNG TRÌNH
   ================================================== */

(() => {
    "use strict";

    const {
        $, api, element, button, message, start
    } = window.LaptopAdmin;

    const form = $("homeContentForm");

    let items = [];
    let editingId = null;
    let busy = false;

    // 1. Tải dữ liệu
    async function load() {
        items = await api("/home-content/admin/all");
        render();
    }

    // 2. Trạng thái giao diện
    function setBusy(value) {
        busy = value;
        $("saveHomeContent").disabled = value;
        $("reloadHomeContent").disabled = value;
        $("cancelHomeEdit").disabled = value;
        render();
    }

    // 3. Hiển thị ảnh xem trước
    function previewImage() {
        const url = $("homeImageUrl").value.trim();
        const image = $("homeImagePreview");

        if (!url) {
            image.hidden = true;
            image.removeAttribute("src");
            return;
        }

        try {
            const parsed = new URL(url);

            if (!["http:", "https:"].includes(parsed.protocol)) {
                image.hidden = true;
                return;
            }

            image.src = parsed.href;
            image.hidden = false;
        } catch {
            image.hidden = true;
        }
    }

    $("homeImagePreview").addEventListener("error", () => {
        $("homeImagePreview").hidden = true;
    });

    $("homeImageUrl").addEventListener(
        "change", previewImage
    );

    // 4. Đặt lại form
    function resetForm() {
        editingId = null;
        form.reset();

        $("homeFormTitle").textContent = "Thêm nội dung mới";
        $("saveHomeContent").textContent = "Thêm nội dung";
        $("cancelHomeEdit").hidden = true;
        $("homeImagePreview").hidden = true;
    }

    // 5. Sửa một nội dung
    function edit(item) {
        editingId = Number(item.id);

        $("homeType").value = item.type;
        $("homeTitle").value = item.title;
        $("homeTag").value = item.tag || "";
        $("homeDescription").value = item.description || "";
        $("homeImageUrl").value = item.image_url || "";
        $("homeButtonText").value = item.button_text || "";
        $("homeButtonLink").value = item.button_link;
        $("homeTheme").value = item.theme;
        $("homeSort").value = item.sort_order;
        $("homeActive").value = String(item.is_active);

        $("homeFormTitle").textContent =
            `Sửa nội dung #${item.id}`;

        $("saveHomeContent").textContent = "Lưu thay đổi";
        $("cancelHomeEdit").hidden = false;

        previewImage();
        form.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    // 6. Đọc dữ liệu form
    function getFormData() {
        return {
            type: $("homeType").value,
            title: $("homeTitle").value.trim(),
            tag: $("homeTag").value.trim(),
            description: $("homeDescription").value.trim(),
            image_url: $("homeImageUrl").value.trim(),
            button_text: $("homeButtonText").value.trim(),
            button_link: $("homeButtonLink").value.trim(),
            theme: $("homeTheme").value,
            sort_order: Number($("homeSort").value),
            is_active: Number($("homeActive").value)
        };
    }

    // 7. Hiển thị danh sách
    function render() {
        const table = $("homeContentTable");
        table.replaceChildren();

        for (const item of items) {
            const row = element("tr");

            row.append(
                element("td", item.id),
                element(
                    "td",
                    item.type === "banner"
                        ? "Banner"
                        : "Chương trình"
                ),
                element("td", item.title),
                element("td", item.sort_order)
            );

            const active = Number(item.is_active) === 1;

            const state = element("td");
            state.appendChild(
                element(
                    "span",
                    active ? "Hiển thị" : "Đang ẩn",
                    "stock-badge " +
                    (active ? "stock-ok" : "stock-empty")
                )
            );

            const actions = element(
                "div", "", "admin-actions"
            );

            const editBtn = button(
                "Sửa",
                "admin-action-edit",
                () => edit(item)
            );

            const toggleBtn = button(
                active ? "Ẩn" : "Hiển thị",
                "admin-action-edit",
                () => toggle(item)
            );

            const deleteBtn = button(
                "Xóa",
                "admin-action-delete",
                () => remove(item)
            );

            editBtn.disabled = busy;
            toggleBtn.disabled = busy;
            deleteBtn.disabled = busy;

            actions.append(editBtn, toggleBtn, deleteBtn);

            const actionCell = element("td");
            actionCell.appendChild(actions);

            row.append(state, actionCell);
            table.appendChild(row);
        }

        if (items.length === 0) {
            const row = element("tr");
            const cell = element(
                "td",
                "Chưa có nội dung. Hãy tạo banner hoặc chương trình."
            );

            cell.colSpan = 6;
            row.appendChild(cell);
            table.appendChild(row);
        }
    }

    // 8. Thêm hoặc sửa
    form.addEventListener("submit", async event => {
        event.preventDefault();

        if (busy || !form.reportValidity()) return;

        const data = getFormData();
        const id = editingId;

        setBusy(true);

        try {
            await api(
                id
                    ? `/home-content/${id}`
                    : "/home-content",
                {
                    method: id ? "PUT" : "POST",
                    body: JSON.stringify(data)
                }
            );

            resetForm();
            await load();

            message(
                "homeContentMessage",
                id
                    ? "Đã cập nhật nội dung thành công"
                    : "Đã thêm nội dung thành công"
            );

        } catch (error) {
            message(
                "homeContentMessage",
                error.message,
                true
            );
        } finally {
            setBusy(false);
        }
    });

    // 9. Bật hoặc ẩn nội dung
    async function toggle(item) {
        if (busy) return;

        const next = Number(item.is_active) === 1 ? 0 : 1;

        setBusy(true);

        try {
            await api(`/home-content/${item.id}`, {
                method: "PUT",
                body: JSON.stringify({
                    type: item.type,
                    title: item.title,
                    tag: item.tag,
                    description: item.description,
                    image_url: item.image_url,
                    button_text: item.button_text,
                    button_link: item.button_link,
                    theme: item.theme,
                    sort_order: Number(item.sort_order),
                    is_active: next
                })
            });

            await load();
            message(
                "homeContentMessage",
                next ? "Đã hiển thị nội dung" : "Đã ẩn nội dung"
            );
        } catch (error) {
            message("homeContentMessage", error.message, true);
        } finally {
            setBusy(false);
        }
    }

    // 10. Xóa
    async function remove(item) {
        if (
            busy ||
            !confirm(`Xóa nội dung "${item.title}"?`)
        ) return;

        setBusy(true);

        try {
            await api(`/home-content/${item.id}`, {
                method: "DELETE"
            });

            if (editingId === Number(item.id)) resetForm();

            await load();
            message("homeContentMessage", "Đã xóa nội dung");
        } catch (error) {
            message("homeContentMessage", error.message, true);
        } finally {
            setBusy(false);
        }
    }

    // 11. Sự kiện khác
    $("cancelHomeEdit").addEventListener("click", resetForm);

    $("reloadHomeContent").addEventListener("click", async () => {
        if (busy) return;

        setBusy(true);

        try {
            await load();
            message("homeContentMessage", "Đã làm mới dữ liệu");
        } catch (error) {
            message("homeContentMessage", error.message, true);
        } finally {
            setBusy(false);
        }
    });

    // Kiểm tra quyền Admin và tải dữ liệu
    start(load);
})();
