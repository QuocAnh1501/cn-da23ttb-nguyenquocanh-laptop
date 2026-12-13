
/* ==================================================
   ADMIN - QUẢN LÝ BANNER VÀ CHƯƠNG TRÌNH
   Hỗ trợ:
   - Chọn ảnh từ máy tính và tải lên backend
   - Nhập link ảnh HTTP/HTTPS
   - Xem trước ảnh
   - Thêm, sửa, ẩn, xóa nội dung
   ================================================== */

(() => {
    "use strict";

    const {
        $, api, element, button, message, start
    } = window.LaptopAdmin;

    const API_BASE = "http://localhost:3000/api";

    const form = $("homeContentForm");

    let items = [];
    let editingId = null;
    let busy = false;
    let previewObjectUrl = null;

    // ==================================================
    // 1. TẢI DANH SÁCH
    // ==================================================

    async function load() {
        items = await api("/home-content/admin/all");
        render();
    }

    // ==================================================
    // 2. TRẠNG THÁI
    // ==================================================

    function setBusy(value) {
        busy = value;

        $("saveHomeContent").disabled = value;
        $("reloadHomeContent").disabled = value;
        $("cancelHomeEdit").disabled = value;

        render();
    }

    // ==================================================
    // 3. XEM TRƯỚC ẢNH
    // ==================================================

    function clearPreviewObjectUrl() {
        if (previewObjectUrl) {
            URL.revokeObjectURL(previewObjectUrl);
            previewObjectUrl = null;
        }
    }

    function showPreview(url) {
        const image = $("homeImagePreview");

        clearPreviewObjectUrl();

        if (!url) {
            image.hidden = true;
            image.removeAttribute("src");
            return;
        }

        image.onerror = () => {
            image.hidden = true;
        };

        image.onload = () => {
            image.hidden = false;
        };

        image.src = url;
    }

    function previewImage() {
        const file = $("homeImageFile").files[0];

        // Ưu tiên ảnh vừa chọn từ máy tính
        if (file) {
            if (!file.type.startsWith("image/")) {
                message(
                    "homeContentMessage",
                    "File đã chọn không phải ảnh hợp lệ",
                    true
                );
                return;
            }

            clearPreviewObjectUrl();

            previewObjectUrl = URL.createObjectURL(file);

            showPreviewWithoutRevoke(previewObjectUrl);
            return;
        }

        // Nếu không chọn file thì xem trước link ảnh
        const url = $("homeImageUrl").value.trim();

        if (!url) {
            showPreview("");
            return;
        }

        try {
            const parsed = new URL(url);

            if (!["http:", "https:"].includes(parsed.protocol)) {
                showPreview("");
                return;
            }

            showPreview(parsed.href);
        } catch {
            showPreview("");
        }
    }

    function showPreviewWithoutRevoke(url) {
        const image = $("homeImagePreview");

        image.onerror = () => {
            image.hidden = true;
        };

        image.onload = () => {
            image.hidden = false;
        };

        image.src = url;
        image.hidden = false;
    }

    $("homeImageFile").addEventListener("change", previewImage);

    $("homeImageUrl").addEventListener("input", () => {
        if (!$("homeImageFile").files.length) {
            previewImage();
        }
    });

    // ==================================================
    // 4. TẢI ẢNH LÊN BACKEND
    // ==================================================

    async function uploadImage(file) {
        if (!file) return "";

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            throw new Error("Chỉ hỗ trợ ảnh JPG, PNG hoặc WebP");
        }

        if (file.size > 5 * 1024 * 1024) {
            throw new Error("Ảnh không được vượt quá 5MB");
        }

        const token = sessionStorage.getItem("laptop_token");

        if (!token) {
            throw new Error("Phiên đăng nhập đã hết hạn");
        }

        const formData = new FormData();
        formData.append("image", file);

        const response = await fetch(
            `${API_BASE}/home-content/upload-image`,
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`
                },
                body: formData
            }
        );

        const result = await response.json().catch(() => null);

        if (response.status === 401) {
            sessionStorage.removeItem("laptop_token");
            location.replace("../login.html");
            throw new Error("Phiên đăng nhập đã hết hạn");
        }

        if (!response.ok || !result?.success) {
            throw new Error(
                result?.message || "Không tải được ảnh lên máy chủ"
            );
        }

        if (!result.data?.image_url) {
            throw new Error("Máy chủ không trả về đường dẫn ảnh");
        }

        return result.data.image_url;
    }

    // ==================================================
    // 5. ĐẶT LẠI FORM
    // ==================================================

    function resetForm() {
        editingId = null;
        form.reset();

        $("homeFormTitle").textContent = "Thêm nội dung mới";
        $("saveHomeContent").textContent = "Thêm nội dung";
        $("cancelHomeEdit").hidden = true;

        $("homeImageFile").value = "";

        showPreview("");
        clearPreviewObjectUrl();
    }

    // ==================================================
    // 6. SỬA NỘI DUNG
    // ==================================================

    function edit(item) {
        editingId = Number(item.id);

        $("homeType").value = item.type;
        $("homeTitle").value = item.title;
        $("homeTag").value = item.tag || "";
        $("homeDescription").value = item.description || "";

        $("homeImageUrl").value = item.image_url || "";
        $("homeImageFile").value = "";

        $("homeButtonText").value = item.button_text || "";
        $("homeButtonLink").value = item.button_link || "#products";

        $("homeTheme").value = item.theme || "blue";
        $("homeSort").value = item.sort_order ?? 0;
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

    // ==================================================
    // 7. LẤY DỮ LIỆU FORM
    // ==================================================

    function getFormData(imageUrl) {
        return {
            type: $("homeType").value,
            title: $("homeTitle").value.trim(),
            tag: $("homeTag").value.trim(),
            description: $("homeDescription").value.trim(),

            image_url: imageUrl,

            button_text: $("homeButtonText").value.trim(),
            button_link: $("homeButtonLink").value.trim(),

            theme: $("homeTheme").value,
            sort_order: Number($("homeSort").value),
            is_active: Number($("homeActive").value)
        };
    }

    // ==================================================
    // 8. HIỂN THỊ DANH SÁCH
    // ==================================================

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

    // ==================================================
    // 9. THÊM HOẶC SỬA NỘI DUNG
    // ==================================================

    form.addEventListener("submit", async event => {
        event.preventDefault();

        if (busy || !form.reportValidity()) return;

        const file = $("homeImageFile").files[0];
        const id = editingId;

        setBusy(true);

        try {
            let imageUrl = $("homeImageUrl").value.trim();

            // Nếu chọn ảnh từ máy tính thì tải ảnh lên trước
            if (file) {
                message(
                    "homeContentMessage",
                    "Đang tải ảnh lên máy chủ..."
                );

                imageUrl = await uploadImage(file);
            }

            const data = getFormData(imageUrl);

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

    // ==================================================
    // 10. BẬT / ẨN NỘI DUNG
    // ==================================================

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
                    tag: item.tag || "",
                    description: item.description || "",
                    image_url: item.image_url || "",
                    button_text: item.button_text || "",
                    button_link: item.button_link || "#products",
                    theme: item.theme || "blue",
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

    // ==================================================
    // 11. XÓA NỘI DUNG
    // ==================================================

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

            if (editingId === Number(item.id)) {
                resetForm();
            }

            await load();

            message("homeContentMessage", "Đã xóa nội dung");

        } catch (error) {
            message("homeContentMessage", error.message, true);
        } finally {
            setBusy(false);
        }
    }

    // ==================================================
    // 12. SỰ KIỆN
    // ==================================================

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

    // ==================================================
    // 13. KHỞI CHẠY
    // ==================================================

    start(load);

})();