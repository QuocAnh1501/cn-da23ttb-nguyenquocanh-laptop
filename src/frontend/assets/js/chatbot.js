
"use strict";

(() => {
    const API = "http://localhost:3000/api";

    const root = document.getElementById(
        "chatbot-root"
    );

    if (!root) return;

    // ==========================================
    // 1. TẠO GIAO DIỆN CHATBOT
    // ==========================================

    root.innerHTML = `
        <button
            id="chatToggle"
            class="ls-chat-toggle"
            type="button"
            aria-expanded="false"
            aria-controls="chatPanel">
            🤖 Tư vấn AI
        </button>

        <section
            id="chatPanel"
            class="ls-chat-panel"
            aria-label="Tư vấn laptop AI"
            hidden>

            <div class="ls-chat-header">
                <strong>🤖 Laptop Store AI</strong>

                <div>
                    <button
                        id="newChat"
                        type="button"
                        title="Cuộc trò chuyện mới">
                        + Mới
                    </button>

                    <button
                        id="closeChat"
                        type="button"
                        title="Đóng chatbot">
                        ✕
                    </button>
                </div>
            </div>

            <div
                id="chatMessages"
                class="ls-chat-messages"
                aria-live="polite">
            </div>

            <p
                id="chatStatus"
                class="ls-chat-status"
                role="status">
            </p>

            <form
                id="chatForm"
                class="ls-chat-form">

                <input
                    id="chatInput"
                    type="text"
                    maxlength="1000"
                    placeholder="Hỏi về laptop..."
                    aria-label="Nhập câu hỏi"
                    required>

                <button id="chatSend" type="submit">
                    Gửi
                </button>
            </form>
        </section>
    `;

    const toggle =
        document.getElementById("chatToggle");

    const panel =
        document.getElementById("chatPanel");

    const messages =
        document.getElementById("chatMessages");

    const form =
        document.getElementById("chatForm");

    const input =
        document.getElementById("chatInput");

    const sendButton =
        document.getElementById("chatSend");

    const newButton =
        document.getElementById("newChat");

    const status =
        document.getElementById("chatStatus");

    let sessionId = null;
    let sessionKey = null;

    let sending = false;
    let sourcingBusy = false;

    // ==========================================
    // 2. HÀM HỖ TRỢ
    // ==========================================

    const money = value =>
        new Intl.NumberFormat("vi-VN", {
            style: "currency",
            currency: "VND",
            maximumFractionDigits: 0
        }).format(Number(value) || 0);

    function setStatus(text = "", color = "") {
        status.textContent = text;
        status.style.color = color;
    }

    function setSending(value) {
        sending = value;

        sendButton.disabled = value;
        newButton.disabled = value;
    }

    function scrollToBottom() {
        messages.scrollTop = messages.scrollHeight;
    }

    // ==========================================
    // 3. GỌI API BACKEND VỚI JWT
    // ==========================================

    async function apiRequest(path, options = {}) {
        const token = sessionStorage.getItem(
            "laptop_token"
        );

        if (!token) {
            throw new Error(
                "Bạn cần đăng nhập để sử dụng chatbot AI."
            );
        }

        const response = await fetch(
            `${API}${path}`,
            {
                ...options,

                headers: {
                    "Content-Type": "application/json",

                    Authorization: `Bearer ${token}`,

                    ...(options.headers || {})
                }
            }
        );

        let result;

        try {
            result = await response.json();

        } catch {
            const error = new Error(
                "Máy chủ trả dữ liệu không hợp lệ."
            );

            error.status = response.status;
            throw error;
        }

        if (response.status === 401) {
            sessionStorage.removeItem("laptop_token");

            const error = new Error(
                "Phiên đăng nhập đã hết hạn. " +
                "Vui lòng đăng nhập lại."
            );

            error.status = 401;
            throw error;
        }

        if (
            !response.ok ||
            result.success === false
        ) {
            const error = new Error(
                result.message ||
                "Yêu cầu không thành công."
            );

            error.status = response.status;
            throw error;
        }

        return result.data;
    }

    // ==========================================
    // 4. HIỂN THỊ TIN NHẮN VÀ SẢN PHẨM
    // ==========================================

    function addMessage(content, role, data = {}) {
        const bubble = document.createElement("div");

        bubble.className =
            `ls-chat-bubble ls-chat-${
                role === "user" ? "user" : "assistant"
            }`;

        // Hiển thị văn bản an toàn
        // Không đưa nội dung AI vào innerHTML
        const contentText =
            document.createElement("div");

        contentText.textContent = String(
            content ?? ""
        );

        bubble.appendChild(contentText);

        // Chỉ tin nhắn AI mới có thẻ sản phẩm
        if (role === "assistant") {
            const products = Array.isArray(
                data.recommended_products
            )
                ? data.recommended_products
                : [];

            if (products.length > 0) {
                const list =
                    document.createElement("div");

                list.className = "ls-chat-products";

                const title =
                    document.createElement("strong");

                title.textContent =
                    "🛒 Sản phẩm có tại cửa hàng";

                list.appendChild(title);

                for (const product of products) {
                    const id = Number(product.id);

                    if (
                        !Number.isSafeInteger(id) ||
                        id <= 0
                    ) {
                        continue;
                    }

                    const card =
                        document.createElement("div");

                    card.className =
                        "ls-chat-product-card";

                    // Tên laptop
                    const name =
                        document.createElement("strong");

                    name.textContent =
                        product.name || "Laptop";

                    // Cấu hình laptop
                    const specs =
                        document.createElement("p");

                    specs.textContent = [
                        product.cpu,
                        product.ram,
                        product.storage,
                        product.gpu
                    ]
                        .filter(Boolean)
                        .join(" • ");

                    // Giá laptop
                    const price =
                        document.createElement("p");

                    price.className =
                        "ls-chat-product-price";

                    const percent = Number(
                        product.auto_discount_percent || 0
                    );

                    const original = Number(
                        product.price
                    );

                    const sale =
                        Number.isFinite(percent) &&
                        percent > 0 &&
                        percent <= 100
                            ? original * (1 - percent / 100)
                            : original;

                    price.textContent =
                        percent > 0 && percent <= 100
                            ? `${money(sale)} ` +
                              `(giảm ${percent}% từ ${money(original)})`
                            : money(original);

                    // Link chi tiết sản phẩm có trong DB
                    const link =
                        document.createElement("a");

                    link.href =
                        `product-detail.html?id=${
                            encodeURIComponent(id)
                        }`;

                    link.className =
                        "ls-chat-buy-link";

                    link.textContent =
                        "🛒 Xem chi tiết / Mua hàng";

                    card.append(
                        name,
                        specs,
                        price,
                        link
                    );

                    list.appendChild(card);
                }

                bubble.appendChild(list);
            }

            // Nếu đây là kết quả Google Search
            renderExternalResources(bubble, data);
        }

        messages.appendChild(bubble);

        scrollToBottom();
    }

    // ==========================================
    // 5. HIỂN THỊ LINK NGUỒN NGOÀI
    // ==========================================

    function renderExternalResources(bubble, data) {
        if (!data?.is_external) return;

        const box = document.createElement("div");

        box.className = "ls-chat-external";

        const title =
            document.createElement("strong");

        title.textContent =
            "🌐 Nguồn tham khảo bên ngoài";

        box.appendChild(title);

        const sources = Array.isArray(
            data.external_sources
        )
            ? data.external_sources
            : [];

        for (const source of sources) {
            try {
                const url = new URL(source.url);

                if (
                    url.protocol !== "https:" ||
                    url.username ||
                    url.password
                ) {
                    continue;
                }

                // Link nguồn web
                const link =
                    document.createElement("a");

                link.href = url.href;
                link.target = "_blank";

                link.rel =
                    "noopener noreferrer";

                link.textContent =
                    source.title || url.hostname;

                // Nút gửi đề nghị từ nguồn này
                const request =
                    document.createElement("button");

                request.type = "button";

                request.textContent =
                    "📩 Đề nghị nhập từ nguồn này";

                request.addEventListener(
                    "click",
                    () => {
                        submitSourcingRequest(
                            data.search_query,
                            url.href
                        );
                    }
                );

                box.append(
                    link,
                    request
                );

            } catch {
                // Bỏ qua URL sai
            }
        }

        // Gửi đề nghị thủ công
        const manual =
            document.createElement("button");

        manual.type = "button";

        manual.textContent =
            "📩 Đề nghị nhập laptop khác";

        manual.addEventListener("click", () => {
            submitSourcingRequest(
                data.search_query,
                null
            );
        });

        box.appendChild(manual);

        bubble.appendChild(box);
    }

    // ==========================================
    // 6. GỬI ĐỀ NGHỊ NHẬP LAPTOP CHO ADMIN
    // ==========================================

    async function submitSourcingRequest(
        searchQuery,
        sourceUrl = null
    ) {
        if (sourcingBusy) return;

        const proposed = window.prompt(
            "Nhập chính xác tên laptop muốn cửa hàng nhập:",
            String(searchQuery || "").slice(0, 200)
        );

        // Khách nhấn Hủy
        if (proposed === null) return;

        const modelName = proposed.trim();

        if (
            modelName.length < 3 ||
            modelName.length > 200
        ) {
            setStatus(
                "Tên laptop phải từ 3 đến 200 ký tự.",
                "#dc2626"
            );
            return;
        }

        const confirmed = window.confirm(
            `Gửi đề nghị nhập "${modelName}" cho Admin? ` +
            "Đây chưa phải đơn đặt mua."
        );

        if (!confirmed) return;

        sourcingBusy = true;

        try {
            const result = await apiRequest(
                "/sourcing-requests",
                {
                    method: "POST",

                    body: JSON.stringify({
                        model_name: modelName,

                        customer_note:
                            "Yêu cầu từ chatbot AI. Nhu cầu: " +
                            String(searchQuery || "")
                                .slice(0, 800),

                        source_url: sourceUrl
                    })
                }
            );

            // Gửi thành công
            setStatus(
                `Đã gửi yêu cầu #${result.id} đến Admin.`,
                "#15803d"
            );

            addMessage(
                `📩 Đã ghi nhận đề nghị nhập "${modelName}" ` +
                `(mã #${result.id}). ` +
                "Admin sẽ xem xét; đây chưa phải đơn đặt hàng.",
                "assistant"
            );

        } catch (error) {
            // Gửi thất bại
            setStatus(
                error.message ||
                "Không thể gửi yêu cầu nhập laptop.",
                "#dc2626"
            );

        } finally {
            sourcingBusy = false;
        }
    }

    // ==========================================
    // 7. NÚT TÌM THÊM LAPTOP NGOÀI CỬA HÀNG
    // ==========================================

    function showOutsideSearchButton(question) {
        const box =
            document.createElement("div");

        box.className =
            "ls-chat-outside-action";

        const button =
            document.createElement("button");

        button.type = "button";

        button.textContent =
            "🌐 Tìm thêm laptop ngoài cửa hàng";

        button.addEventListener(
            "click",
            async () => {
                if (sending) return;

                button.disabled = true;

                try {
                    await searchOutside(question);

                } finally {
                    button.disabled = false;
                }
            }
        );

        box.appendChild(button);

        messages.appendChild(box);

        scrollToBottom();
    }

    // ==========================================
    // 8. NÚT GỬI YÊU CẦU KHI GEMINI HẾT QUOTA
    // ==========================================

    function showManualRequestButton(question) {
        const box =
            document.createElement("div");

        box.className =
            "ls-chat-outside-action";

        const notice =
            document.createElement("p");

        notice.textContent =
            "Chưa thể tìm được nguồn tham khảo. " +
            "Bạn vẫn có thể gửi đề nghị nhập laptop " +
            "để Admin xem xét.";

        const button =
            document.createElement("button");

        button.type = "button";

        button.textContent =
            "📩 Gửi đề nghị nhập laptop";

        button.addEventListener(
            "click",
            async () => {
                button.disabled = true;

                try {
                    await submitSourcingRequest(
                        question,
                        null
                    );

                } finally {
                    button.disabled = false;
                }
            }
        );

        box.append(
            notice,
            button
        );

        messages.appendChild(box);

        scrollToBottom();
    }

    // ==========================================
    // 9. TÌM KIẾM NGOÀI QUA GEMINI SEARCH
    // ==========================================

    async function searchOutside(question) {
        if (sending) return;

        setSending(true);

        setStatus(
            "Gemini đang tìm thông tin từ web..."
        );

        try {
            const body = {
                query: question
            };

            if (sessionId !== null) {
                body.session_id = sessionId;
            }

            const data = await apiRequest(
                "/chatbot/external-search",
                {
                    method: "POST",
                    body: JSON.stringify(body)
                }
            );

            sessionId = data.session_id;

            if (sessionKey && sessionId) {
                sessionStorage.setItem(
                    sessionKey,
                    String(sessionId)
                );
            }

            // Hiển thị câu hỏi tìm web
            addMessage(
                "Tìm thêm laptop bên ngoài: " + question,
                "user"
            );

            // Hiển thị kết quả và nguồn Google Search
            addMessage(
                data.answer,
                "assistant",
                data
            );

            setStatus("");

        } catch (error) {
            // Gemini bị lỗi 429 hoặc lỗi khác
            setStatus(
                error.message ||
                "Chưa thể tìm kiếm laptop bên ngoài.",
                "#dc2626"
            );

            // Vẫn cho khách gửi đề nghị trực tiếp
            showManualRequestButton(question);

        } finally {
            setSending(false);
        }
    }

    // ==========================================
    // 10. KHÔI PHỤC LỊCH SỬ CHAT
    // ==========================================

    async function restoreChat() {
        if (
            !sessionStorage.getItem("laptop_token")
        ) {
            return;
        }

        try {
            const user = await apiRequest(
                "/auth/me"
            );

            sessionKey =
                `laptop_chat_${user.id}`;

            const saved = Number(
                sessionStorage.getItem(sessionKey)
            );

            if (
                !Number.isSafeInteger(saved) ||
                saved <= 0
            ) {
                return;
            }

            const data = await apiRequest(
                `/chatbot/sessions/${saved}`
            );

            sessionId = saved;

            messages.replaceChildren();

            let lastQuestion = null;

            for (const item of data.messages || []) {
                // Khôi phục tin nhắn cũ
                addMessage(
                    item.content,
                    item.role,
                    item
                );

                if (item.role === "user") {
                    lastQuestion = item.content;
                }

                if (item.role === "assistant") {
                    // Khôi phục nút tìm bên ngoài
                    // cho câu trả lời nội bộ
                    if (
                        lastQuestion &&
                        !item.is_external &&
                        !lastQuestion.startsWith(
                            "Tìm thêm laptop bên ngoài:"
                        )
                    ) {
                        showOutsideSearchButton(
                            lastQuestion
                        );
                    }

                    lastQuestion = null;
                }
            }

        } catch (error) {
            console.warn(
                "Không thể khôi phục hội thoại:",
                error.message
            );

            sessionId = null;

            if (sessionKey) {
                sessionStorage.removeItem(
                    sessionKey
                );
            }

            showWelcome();
        }
    }

    // ==========================================
    // 11. GIAO DIỆN CHÀO MỪNG VÀ MỞ ĐÓNG
    // ==========================================

    function showWelcome() {
        messages.replaceChildren();

        addMessage(
            "Xin chào! 👋 Mình có thể giúp bạn " +
            "tìm laptop theo ngân sách và nhu cầu.",
            "assistant"
        );
    }

    function setOpen(open) {
        panel.hidden = !open;

        toggle.setAttribute(
            "aria-expanded",
            String(open)
        );

        if (open) {
            input.focus();
        }
    }

    // Mở hoặc đóng chatbot
    toggle.addEventListener("click", () => {
        setOpen(panel.hidden);
    });

    document.getElementById("closeChat")
        .addEventListener(
            "click",
            () => setOpen(false)
        );

    // Tạo cuộc trò chuyện mới
    newButton.addEventListener("click", () => {
        if (sending) return;

        sessionId = null;

        if (sessionKey) {
            sessionStorage.removeItem(
                sessionKey
            );
        }

        setStatus("");

        showWelcome();
    });

    // ==========================================
    // 12. GỬI CÂU HỎI CHO GEMINI TƯ VẤN
    // ==========================================

    form.addEventListener(
        "submit",
        async event => {
            event.preventDefault();

            if (sending) return;

            const question = input.value.trim();

            if (
                !question ||
                question.length > 1000
            ) {
                return;
            }

            if (
                !sessionStorage.getItem(
                    "laptop_token"
                )
            ) {
                setStatus(
                    "Vui lòng đăng nhập trước khi hỏi AI.",
                    "#dc2626"
                );
                return;
            }

            setSending(true);

            setStatus(
                "AI đang trả lời..."
            );

            // Hiển thị câu hỏi của khách
            addMessage(
                question,
                "user"
            );

            input.value = "";

            try {
                const body = {
                    message: question
                };

                if (sessionId !== null) {
                    body.session_id = sessionId;
                }

                const data = await apiRequest(
                    "/chatbot/message",
                    {
                        method: "POST",
                        body: JSON.stringify(body)
                    }
                );

                sessionId = data.session_id;

                if (sessionKey && sessionId) {
                    sessionStorage.setItem(
                        sessionKey,
                        String(sessionId)
                    );
                }

                // Hiển thị lời tư vấn và thẻ laptop
                addMessage(
                    data.answer,
                    "assistant",
                    data
                );

                // Cho khách chọn tìm thêm bên ngoài
                showOutsideSearchButton(
                    question
                );

                setStatus("");

            } catch (error) {
                setStatus(
                    error.message ||
                    "Không thể gửi câu hỏi.",
                    "#dc2626"
                );

                // Giữ câu hỏi để khách có thể gửi lại
                input.value = question;

            } finally {
                setSending(false);
            }
        }
    );

    // ==========================================
    // 13. KHỞI TẠO CHATBOT
    // ==========================================

    showWelcome();

    restoreChat();

})();