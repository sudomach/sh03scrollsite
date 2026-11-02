const query = new URLSearchParams(window.location.search);
const product = catalogProducts.find((item) => item.id === query.get("id"));
const productDetailMain = document.querySelector("main");
const themeToggle = document.querySelector("#themeToggle");
const themeIcon = themeToggle.querySelector("i");
const themeLabel = themeToggle.querySelector("span");
const siteLogo = document.querySelector(".site-brand img");
const wishlistKey = "shoebaru-wishlist";

function applyTheme(theme) {
    const isDark = theme === "dark";
    document.documentElement.setAttribute("data-bs-theme", theme);
    siteLogo.src = isDark
        ? "images/shoebaruDarkthemed.png"
        : "images/shoebaru logo.png";
    themeToggle.setAttribute("aria-pressed", String(isDark));
    themeToggle.setAttribute(
        "aria-label",
        `Switch to ${isDark ? "light" : "dark"} mode`,
    );
    themeToggle.title = `Switch to ${isDark ? "light" : "dark"} mode`;
    themeLabel.textContent = isDark ? "Light mode" : "Dark mode";
    themeIcon.className = isDark ? "bi bi-sun" : "bi bi-moon-stars";
}

try {
    applyTheme(localStorage.getItem("shoebaru-theme") === "dark" ? "dark" : "light");
} catch {
    applyTheme("light");
}

themeToggle.addEventListener("click", () => {
    const nextTheme =
        document.documentElement.getAttribute("data-bs-theme") === "dark"
            ? "light"
            : "dark";
    applyTheme(nextTheme);
    try {
        localStorage.setItem("shoebaru-theme", nextTheme);
    } catch {
        document.querySelector("#reviewStatus").textContent =
            "Your theme preference could not be saved in this browser.";
    }
});

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
        };
        return entities[character];
    });
}

function formatPrice(priceCents) {
    return `Approx. KSh ${new Intl.NumberFormat("en-KE", {
        maximumFractionDigits: 0,
    }).format(priceCents / 100)}`;
}

function readStoredArray(key) {
    try {
        const value = JSON.parse(localStorage.getItem(key) || "[]");
        return Array.isArray(value) ? value : [];
    } catch {
        return [];
    }
}

function renderMissingProduct() {
    document.title = "Shoe not found | Shoebaru";
    productDetailMain.innerHTML = `
        <section class="product-detail-section">
            <div class="detail-content container-fluid px-3 px-lg-5">
                <div class="product-not-found">
                    <p class="tailored-eyebrow">THE COLLECTION</p>
                    <h1>We couldn't find that shoe.</h1>
                    <p>It may have moved. Browse the collection to find another favorite.</p>
                    <a class="btn btn-primary" href="index.html#browse-home-shoes">Explore shoes</a>
                </div>
            </div>
        </section>`;
}

function getReviews() {
    const reviewsByProduct = readStoredArray(`shoebaru-reviews:${product.id}`);
    return reviewsByProduct.filter(
        (review) =>
            review &&
            typeof review.name === "string" &&
            typeof review.text === "string" &&
            Number.isInteger(review.rating) &&
            review.rating >= 1 &&
            review.rating <= 5 &&
            typeof review.createdAt === "string" &&
            Number.isFinite(Date.parse(review.createdAt)),
    );
}

function renderReviews() {
    const reviews = getReviews();
    const reviewList = document.querySelector("#reviewList");
    const emptyReviews = document.querySelector("#emptyReviews");
    reviewList.innerHTML = reviews
        .map(
            (review) => `
                <article class="detail-review-card">
                    <div class="detail-review-card-heading">
                        <h3>${escapeHtml(review.name)}</h3>
                        <span class="review-stars" aria-label="${review.rating} out of 5 stars">
                            ${"★".repeat(review.rating)}${"☆".repeat(5 - review.rating)}
                        </span>
                    </div>
                    <p>${escapeHtml(review.text).replace(/\n/g, "<br>")}</p>
                    <time datetime="${escapeHtml(review.createdAt)}">${new Date(review.createdAt).toLocaleDateString()}</time>
                </article>
            `,
        )
        .join("");
    emptyReviews.hidden = reviews.length > 0;
}

function makeRelatedCard(relatedProduct) {
    return `
        <article class="product-card">
            <a
                class="detail-related-image"
                href="product.html?id=${encodeURIComponent(relatedProduct.id)}"
                aria-label="View details for ${escapeHtml(relatedProduct.name)}"
            >
                <img src="${escapeHtml(relatedProduct.image)}" alt="${escapeHtml(relatedProduct.name)}" loading="lazy" />
            </a>
            <div class="product-card-details">
                <p class="product-brand">${escapeHtml(getProductBrand(relatedProduct))}</p>
                <a class="product-detail-card-link" href="product.html?id=${encodeURIComponent(relatedProduct.id)}">
                    <h3 class="product-name">${escapeHtml(getProductVariant(relatedProduct))}</h3>
                </a>
                <p class="detail-related-price">${formatPrice(relatedProduct.priceCents)}</p>
            </div>
        </article>`;
}

function renderRelatedProducts() {
    const otherProducts = catalogProducts.filter((item) => item.id !== product.id);
    const sameType = otherProducts.filter((item) => item.type === product.type);
    const differentType = otherProducts.filter((item) => item.type !== product.type);
    const viewedTypes = readStoredArray("shoebaru-recently-viewed")
        .map((id) => catalogProducts.find((item) => item.id === id)?.type)
        .filter(Boolean);
    const browsingRecommendations = otherProducts.filter((item) =>
        viewedTypes.includes(item.type),
    );
    const trending = [...otherProducts]
        .sort((left, right) => right.rating.count - left.rating.count)
        .slice(0, 4);
    const popular = [...otherProducts]
        .sort((left, right) => right.rating.stars - left.rating.stars)
        .slice(0, 4);

    document.querySelector("#browsingGrid").innerHTML = browsingRecommendations
        .slice(0, 4)
        .map(makeRelatedCard)
        .join("");
    const browsingIds = new Set(
        browsingRecommendations.slice(0, 4).map((item) => item.id),
    );
    document.querySelector("#recommendedGrid").innerHTML = sameType
        .filter((item) => !browsingIds.has(item.id))
        .slice(0, 4)
        .map(makeRelatedCard)
        .join("");
    document.querySelector("#trendingGrid").innerHTML = trending
        .map(makeRelatedCard)
        .join("");
    document.querySelector("#popularGrid").innerHTML = popular
        .map(makeRelatedCard)
        .join("");
    document.querySelector("#alsoLikeGrid").innerHTML = [
        ...popular.slice(0, 2),
        ...differentType.slice(0, 2),
    ]
        .map(makeRelatedCard)
        .join("");
}

document.addEventListener("click", (event) => {
    const card = event.target.closest(".detail-product-grid .product-card");
    if (card && !event.target.closest("a")) {
        const detailLink = card.querySelector("a");
        if (detailLink) {
            window.location.href = detailLink.href;
        }
    }
});

function initializeProduct() {
    if (!product) {
        renderMissingProduct();
        return;
    }

    document.title = `${product.name} | Shoebaru`;
    document.querySelector("#detailImage").src = product.image;
    document.querySelector("#detailImage").alt = product.name;
    document.querySelector("#detailBrand").textContent = getProductBrand(product);
    document.querySelector("#detailName").textContent = product.name;
    document.querySelector("#detailType").textContent = product.type;
    document.querySelector("#detailRating").innerHTML = `
        <span class="review-stars" aria-label="${product.rating.stars} out of 5 stars">
            ${"★".repeat(Math.round(product.rating.stars))}${"☆".repeat(5 - Math.round(product.rating.stars))}
        </span>
        <span><strong>${product.rating.stars.toFixed(1)}</strong> (${product.rating.count.toLocaleString()} ratings)</span>`;
    document.querySelector("#detailPrice").textContent = formatPrice(
        product.priceCents,
    );
    const purchaseButton = document.querySelector("#initiatePurchase");
    const purchaseContact = document.querySelector(
        ".more-info [data-whatsapp-number]",
    ).dataset.whatsappNumber;
    const purchaseMessage =
        `Hi Shoebaru, I'd like to initiate a purchase for ${product.name} ` +
        `(${formatPrice(product.priceCents)}). Please confirm availability, ` +
        "size, delivery, and payment options.";
    purchaseButton.href =
        `https://wa.me/${purchaseContact}?text=${encodeURIComponent(purchaseMessage)}`;
    document.querySelector("#detailDescription").textContent =
        `${product.name} is a ${product.type.toLowerCase()} style from ${getProductBrand(product)}. Explore the details and share your take with other shoe lovers.`;

    try {
        const viewedProducts = readStoredArray("shoebaru-recently-viewed")
            .filter((id) => typeof id === "string" && id !== product.id);
        localStorage.setItem(
            "shoebaru-recently-viewed",
            JSON.stringify([product.id, ...viewedProducts].slice(0, 20)),
        );
    } catch {
        document.querySelector("#reviewStatus").textContent =
            "Your recent views could not be saved in this browser.";
    }

    const saveButton = document.querySelector("#detailSave");
    const updateSaveButton = () => {
        const isSaved = readStoredArray(wishlistKey).includes(product.id);
        saveButton.setAttribute("aria-pressed", String(isSaved));
        saveButton.setAttribute(
            "aria-label",
            `${isSaved ? "Remove" : "Save"} ${product.name} ${isSaved ? "from" : "to"} saved shoes`,
        );
        saveButton.title = isSaved ? "Remove from saved shoes" : "Save shoe";
        saveButton.querySelector("i").className = isSaved
            ? "bi bi-bookmark-fill"
            : "bi bi-bookmark";
        saveButton.querySelector("span").textContent = isSaved ? "Saved" : "Save";
    };
    updateSaveButton();
    saveButton.addEventListener("click", () => {
        const savedIds = new Set(readStoredArray(wishlistKey));
        if (savedIds.has(product.id)) {
            savedIds.delete(product.id);
        } else {
            savedIds.add(product.id);
        }
        try {
            localStorage.setItem(wishlistKey, JSON.stringify([...savedIds]));
            updateSaveButton();
        } catch {
            document.querySelector("#reviewStatus").textContent =
                "This shoe could not be saved in your browser.";
        }
    });

    renderReviews();
    renderRelatedProducts();

    document.querySelector("#reviewForm").addEventListener("submit", (event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const newReview = {
            name: String(formData.get("name")).trim(),
            rating: Number(formData.get("rating")),
            text: String(formData.get("review")).trim(),
            createdAt: new Date().toISOString(),
        };
        if (
            !newReview.name ||
            !newReview.text ||
            !Number.isInteger(newReview.rating) ||
            newReview.rating < 1 ||
            newReview.rating > 5
        ) {
            document.querySelector("#reviewStatus").textContent =
                "Please enter your name, a rating, and a review.";
            return;
        }

        try {
            const reviews = getReviews();
            reviews.unshift(newReview);
            localStorage.setItem(
                `shoebaru-reviews:${product.id}`,
                JSON.stringify(reviews),
            );
            event.currentTarget.reset();
            renderReviews();
            document.querySelector("#reviewStatus").textContent =
                "Thanks for sharing your review.";
        } catch {
            document.querySelector("#reviewStatus").textContent =
                "Your review could not be saved in this browser. Please try again.";
        }
    });
}

initializeProduct();
