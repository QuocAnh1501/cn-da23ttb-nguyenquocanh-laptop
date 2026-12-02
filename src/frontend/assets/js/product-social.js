
/* ==================================================
   LAPTOP STORE - YÊU THÍCH & BÌNH LUẬN SẢN PHẨM
   ================================================== */

(() => {
    "use strict";

    const API = "http://localhost:3000/api";

    const favoriteCounts = new Map();
    const myFavorites = new Set();

    let currentUser = null;
    let detailProductId = null;

    const section = document.getElementById(
        "productSocialSection"
    );

    const commentForm = document.getElementById(
        "socialCommentForm"
    );

    const commentInput = document.getElementById(
        "socialCommentInput"
    );

    const commentList = document.getElementById(
        "socialCommentsList"
    );
    // Các thành phần đánh giá 5 sao
const ratingForm =
    document.getElementById("productRatingForm");

const ratingSummaryElement =
    document.getElementById("productRatingSummary");

const ratingNotice =
    document.getElementById("productRatingNotice");

const commentRestriction =
    document.getElementById("socialCommentRestriction");

const ratingMessage =
    document.getElementById("productRatingMessage");

const saveRatingButton =
    document.getElementById("saveProductRating");

    // ==========================================
    // 1. GỌI API
    // ==========================================``

    async function request(path, options = {}, auth = false) {
        const headers = {
            ...(options.headers || {})
        };

        if (auth) {
            const token = sessionStorage.getItem(
                "laptop_token"
            );

            if (!token) {
                throw new Error("Bạn cần đăng nhập");
            }

            headers.Authorization = `Bearer ${token}`;
        }

        const response = await fetch(`${API}${path}`, {
            ...options,
            headers
        });

        if (response.status === 401 && auth) {
            sessionStorage.removeItem("laptop_token");
            throw new Error("Phiên đăng nhập đã hết hạn");
        }

        const result = await response.json();

        if (!response.ok || result.success === false) {
            throw new Error(
                result.message || "Yêu cầu thất bại"
            );
        }

        return result.data;
    }

    function goToLogin() {
        const page =
            location.pathname.split("/").pop() +
            location.search;

        location.href =
            "login.html?return=" +
            encodeURIComponent(page);
    }

    function setMessage(id, text, error = false) {
        const node = document.getElementById(id);
        if (!node) return;

        node.textContent = text;
        node.style.color = error
            ? "#dc2626"
            : "#15803d";
    }

    // ==========================================
    // 2. CẬP NHẬT NÚT TIM
    // ==========================================

    function refreshButtons() {
        document.querySelectorAll(
            "[data-social-like]"
        ).forEach(button => {
            const id = Number(
                button.dataset.productId
            );

            if (!Number.isSafeInteger(id) || id <= 0) {
                return;
            }

            const liked = myFavorites.has(id);
            const count = favoriteCounts.get(id) || 0;

            button.textContent =
                `${liked ? "♥" : "♡"} ${count}`;

            button.classList.toggle(
                "is-liked", liked
            );

            button.setAttribute(
                "aria-pressed",
                String(liked)
            );

            button.title = liked
                ? "Bỏ yêu thích"
                : "Thêm vào yêu thích";
        });
    }

    // Để main.js có thể gọi sau khi lọc sản phẩm
    window.LaptopSocial = { refreshButtons };

    // ==========================================
    // 3. TẢI TỔNG LƯỢT TIM
    // ==========================================

    async function loadFavoriteCounts() {
        try {
            const rows = await request(
                "/social/favorites/counts"
            );

            favoriteCounts.clear();

            for (const row of rows) {
                favoriteCounts.set(
                    Number(row.product_id),
                    Number(row.likes_count)
                );
            }
        } catch (error) {
            console.error(
                "Không tải được lượt tim:", error
            );
        }

        refreshButtons();
    }

    // ==========================================
    // 4. LẤY TRẠNG THÁI YÊU THÍCH CỦA USER
    // ==========================================

    async function loadUserState() {
        if (!sessionStorage.getItem("laptop_token")) {
            return;
        }

        try {
            const [user, favorites] = await Promise.all([
                request("/auth/me", {}, true),
                request("/social/favorites/mine", {}, true)
            ]);

            currentUser = user;

            myFavorites.clear();

            for (const id of favorites.product_ids) {
                myFavorites.add(Number(id));
            }
        } catch (error) {
            console.warn(
                "Không tải được trạng thái yêu thích:",
                error.message
            );
        }

        refreshButtons();
    }

    // ==========================================
    // 5. NHẤN NÚT THẢ TIM
    // ==========================================

    document.addEventListener("click", async event => {
        const button = event.target.closest(
            "[data-social-like]"
        );

        if (!button || button.disabled) return;

        const id = Number(button.dataset.productId);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return;
        }

        if (!sessionStorage.getItem("laptop_token")) {
            goToLogin();
            return;
        }

        const currentlyLiked = myFavorites.has(id);

        button.disabled = true;

        try {
            const data = await request(
                `/social/products/${id}/favorite`,
                {
                    method: currentlyLiked
                        ? "DELETE"
                        : "POST"
                },
                true
            );

            if (data.liked) {
                myFavorites.add(id);
            } else {
                myFavorites.delete(id);
            }

            favoriteCounts.set(
                id,
                Number(data.likes_count)
            );

            refreshButtons();

            // Thông báo cho khu vực sản phẩm nổi bật
            // cập nhật lại thứ hạng từ MariaDB
            window.dispatchEvent(
                new Event("laptop:favorites-changed")
            );

            setMessage(
                "socialLikeMessage",
                data.liked
                    ? "Đã thêm laptop vào yêu thích."
                    : "Đã bỏ yêu thích laptop."
            );
        } catch (error) {
            setMessage(
                "socialLikeMessage",
                error.message,
                true
            );

            if (!section) {
                alert(error.message);
            }
        } finally {
            button.disabled = false;
        }
    });

    // ==========================================
    // 6. HIỂN THỊ BÌNH LUẬN
    // ==========================================

    function renderComments(comments) {
        if (!commentList) return;

        commentList.replaceChildren();

        if (!comments.length) {
            const empty = document.createElement("p");
            empty.textContent =
                "Chưa có bình luận nào. Hãy là người đầu tiên!";
            commentList.appendChild(empty);
            return;
        }

        for (const comment of comments) {
            const card = document.createElement("article");
            card.className = "social-comment-card";

            const header = document.createElement("div");
            header.className = "social-comment-header";

            const author = document.createElement("strong");
            author.textContent = comment.author_name;

            const date = document.createElement("small");
            const parsedDate = new Date(comment.created_at);

            date.textContent = Number.isNaN(
                parsedDate.getTime()
            )
                ? ""
                : parsedDate.toLocaleString("vi-VN", {
                    timeZone: "Asia/Ho_Chi_Minh"
                });

            header.append(author, date);

            const content = document.createElement("p");

            // Không sử dụng innerHTML để tránh XSS
            content.textContent = comment.content;

            card.append(header, content);

            // Chỉ chủ bình luận hoặc Admin được xóa
            const canDelete = currentUser && (
                Number(currentUser.id) ===
                    Number(comment.author_id) ||
                currentUser.role === "admin"
            );

            if (canDelete) {
                const removeButton =
                    document.createElement("button");

                removeButton.type = "button";
                removeButton.className = "social-comment-delete";
                removeButton.textContent = "Xóa bình luận";

                removeButton.addEventListener("click", () => {
                    deleteComment(comment.id);
                });

                card.appendChild(removeButton);
            }

            commentList.appendChild(card);
        }
    }

    // ==========================================
    // 7. TẢI BÌNH LUẬN
    // ==========================================

    async function loadComments() {
        if (!detailProductId || !commentList) return;

        commentList.textContent =
            "Đang tải bình luận...";

        try {
            const comments = await request(
                `/social/products/${detailProductId}/comments`
            );

            renderComments(comments);
        } catch (error) {
            commentList.textContent = error.message;
        }
    }

    // ==========================================
    // 8. GỬI BÌNH LUẬN
    // ==========================================

    commentForm?.addEventListener(
        "submit",
        async event => {
            event.preventDefault();

            if (!detailProductId) return;

            if (!sessionStorage.getItem("laptop_token")) {
                goToLogin();
                return;
            }

            const content = commentInput.value.trim();

            if (content.length < 2 || content.length > 1000) {
                setMessage(
                    "socialCommentMessage",
                    "Bình luận phải từ 2 đến 1000 ký tự.",
                    true
                );
                return;
            }

            const submitButton = document.getElementById(
                "socialCommentSubmit"
            );

            submitButton.disabled = true;

            try {
                await request(
                    `/social/products/${detailProductId}/comments`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({ content })
                    },
                    true
                );

                commentInput.value = "";

                setMessage(
                    "socialCommentMessage",
                    "Đã gửi bình luận thành công."
                );

                await loadComments();
            } catch (error) {
                setMessage(
                    "socialCommentMessage",
                    error.message,
                    true
                );
            } finally {
                submitButton.disabled = false;
            }
        }
    );

    // ==========================================
    // 9. XÓA BÌNH LUẬN
    // ==========================================

    async function deleteComment(commentId) {
        if (!confirm("Bạn có chắc muốn xóa bình luận?")) {
            return;
        }

        try {
            await request(
                `/social/comments/${commentId}`,
                { method: "DELETE" },
                true
            );

            setMessage(
                "socialCommentMessage",
                "Đã xóa bình luận."
            );

            await loadComments();
        } catch (error) {
            setMessage(
                "socialCommentMessage",
                error.message,
                true
            );
        }
    }

// ==================================================
// 10A. HIỂN THỊ ĐIỂM ĐÁNH GIÁ TRUNG BÌNH
// ==================================================

async function loadRatingSummary() {
    if (!detailProductId || !ratingSummaryElement) return;

    ratingSummaryElement.textContent =
        "Đang tải điểm đánh giá...";

    try {
        const data = await request(
            `/social/products/${detailProductId}/rating-summary`
        );

        const count = Number(data.review_count);
        const average = Number(data.average_rating);

        if (count === 0) {
            ratingSummaryElement.textContent =
                "☆☆☆☆☆ Chưa có đánh giá nào.";
            return;
        }

        const rounded = Math.round(average);

        const stars =
            "★".repeat(rounded) +
            "☆".repeat(5 - rounded);

        ratingSummaryElement.textContent =
            `${stars}  ${average.toFixed(1)}/5 ` +
            `(${count} lượt đánh giá)`;

    } catch (error) {
        ratingSummaryElement.textContent =
            "Không tải được đánh giá: " + error.message;
    }
}


// ==================================================
// 10B. TÔ MÀU CÁC SAO ĐÃ CHỌN
// ==================================================

function updateSelectedStars() {
    if (!ratingForm) return;

    const checked = ratingForm.querySelector(
        'input[name="rating"]:checked'
    );

    const value = checked ? Number(checked.value) : 0;

    ratingForm.querySelectorAll(
        ".rating-choice"
    ).forEach(label => {

        const input = label.querySelector("input");

        label.classList.toggle(
            "active",
            Number(input.value) <= value
        );
    });
}

ratingForm?.addEventListener(
    "change",
    updateSelectedStars
);


// ==================================================
// 10C. KIỂM TRA KHÁCH ĐÃ MUA LAPTOP HAY CHƯA
// ==================================================

async function loadReviewAccess() {
    if (!ratingForm || !commentForm || !detailProductId) {
        return;
    }

    // Mặc định khóa cả hai chức năng
    ratingForm.hidden = true;
    commentForm.hidden = true;

    // Chưa đăng nhập
    if (!sessionStorage.getItem("laptop_token")) {

        const text =
            "Bạn cần đăng nhập và mua sản phẩm thành công " +
            "trước khi được đánh giá hoặc bình luận.";

        ratingNotice.textContent = text;
        commentRestriction.textContent = text;

        return;
    }

    try {
        // Backend xác minh lịch sử mua hàng
        const data = await request(
            `/social/products/${detailProductId}/review-access`,
            {},
            true
        );

        const canReview = data.can_review === true;

        // Không đủ điều kiện
        if (!canReview) {
            const text =
                "Chỉ khách hàng đã mua, nhận hàng và " +
                "thanh toán thành công mới được đánh giá " +
                "hoặc bình luận sản phẩm này.";

            ratingNotice.textContent = text;
            commentRestriction.textContent = text;

            return;
        }

        // Đủ điều kiện: mở cả hai form
        ratingForm.hidden = false;
        commentForm.hidden = false;

        ratingNotice.textContent =
            "✅ Đã xác minh mua hàng. " +
            "Bạn có thể đánh giá sản phẩm.";

        commentRestriction.textContent =
            "✅ Bạn đã mua sản phẩm này và có thể bình luận.";

        // Nếu đã đánh giá trước đó, khôi phục số sao
        if (data.my_rating !== null &&
            data.my_rating !== undefined) {

            const input = ratingForm.querySelector(
                `input[name="rating"][value="${Number(data.my_rating)}"]`
            );

            if (input) {
                input.checked = true;
            }

            saveRatingButton.textContent =
                "Cập nhật đánh giá";
        } else {
            ratingForm.querySelectorAll(
                'input[name="rating"]'
            ).forEach(input => {
                input.checked = false;
            });

            saveRatingButton.textContent =
                "Gửi đánh giá";
        }

        updateSelectedStars();

    } catch (error) {
        ratingNotice.textContent =
            "Không thể xác minh mua hàng: " +
            error.message;

        commentRestriction.textContent =
            "Chưa thể mở bình luận. " +
            "Vui lòng thử tải lại trang.";
    }
}


// ==================================================
// 10D. GỬI HOẶC CẬP NHẬT ĐÁNH GIÁ
// ==================================================

ratingForm?.addEventListener(
    "submit",
    async event => {

        event.preventDefault();

        if (!detailProductId) return;

        const selected = ratingForm.querySelector(
            'input[name="rating"]:checked'
        );

        if (!selected) {
            ratingMessage.textContent =
                "Vui lòng chọn từ 1 đến 5 sao.";
            return;
        }

        const rating = Number(selected.value);

        if (!Number.isInteger(rating) ||
            rating < 1 || rating > 5) {
            ratingMessage.textContent =
                "Số sao không hợp lệ.";
            return;
        }

        saveRatingButton.disabled = true;
        ratingMessage.textContent =
            "Đang lưu đánh giá...";

        try {
            await request(
                `/social/products/${detailProductId}/rating`,
                {
                    method: "PUT",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({ rating })
                },
                true
            );

            ratingMessage.textContent =
                `Đã lưu đánh giá ${rating}/5 sao thành công.`;

            ratingMessage.style.color = "#15803d";

            saveRatingButton.textContent =
                "Cập nhật đánh giá";

            // Cập nhật điểm trung bình
            await loadRatingSummary();

        } catch (error) {

            ratingMessage.textContent =
                error.message;

            ratingMessage.style.color = "#dc2626";

        } finally {
            saveRatingButton.disabled = false;
        }
    }
);

    // ==========================================
    // 10. KHỞI TẠO
    // ==========================================

    const initialization = Promise.all([
        loadFavoriteCounts(),
        loadUserState()
    ]);

    // Chờ product-detail.js tải xong sản phẩm
    window.addEventListener(
        "laptop:product-ready",
        async event => {
            detailProductId = Number(event.detail.id);

            if (!section || !detailProductId) return;

            document.getElementById(
                "productDetailLike"
            ).dataset.productId = String(detailProductId);

            section.hidden = false;

            await initialization;

            refreshButtons();

            // Tải bình luận công khai
            // đồng thời kiểm tra quyền và tải đánh giá
            await Promise.all([
                loadComments(),
                loadReviewAccess(),
                loadRatingSummary()
            ]);
        }
    );
})();
