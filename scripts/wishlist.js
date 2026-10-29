const wishlistGrid = document.querySelector("#wishlistGrid");
const wishlistCount = document.querySelector("#wishlistCount");
const wishlistEmpty = document.querySelector("#wishlistEmpty");
const wishlistStatus = document.querySelector("#wishlistStatus");
const wishlistKey = "shoebaru-wishlist";
const themeToggle = document.querySelector("#themeToggle");
const themeIcon = themeToggle.querySelector("i");
const themeLabel = themeToggle.querySelector("span");
const siteLogo = document.querySelector(".site-brand img");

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
        wishlistStatus.textContent =
            "Your theme preference could not be saved in this browser.";
    }
});

function readWishlist() {
    try {
        const storedWishlist = JSON.parse(localStorage.getItem(wishlistKey) || "[]");
        return Array.isArray(storedWishlist)
            ? normalizeWishlistIds(storedWishlist)
            : new Set();
    } catch {
        wishlistStatus.textContent =
            "Your saved shoes could not be loaded from this browser.";
        return new Set();
    }
}

let savedProducts = readWishlist();

function renderWishlist() {
    const savedShoes = catalogProducts.filter((product) =>
        savedProducts.has(product.id),
    );

    wishlistGrid.innerHTML = savedShoes
        .map((product) => {
            const productName = product.name;
            return `
                <article class="product-card">
                    <div class="product-image-frame">
                        <a
                            class="product-image-link"
                            href="product.html?id=${encodeURIComponent(product.id)}"
                            aria-label="View details for ${productName}"
                        >
                            <img src="${product.image}" alt="${productName}" loading="lazy" />
                        </a>
                        <button
                            class="wishlist-toggle"
                            type="button"
                            data-product-id="${product.id}"
                            data-product-name="${productName}"
                            aria-label="Remove ${productName} from saved shoes"
                            title="Remove from saved shoes"
                        >
                            <i class="bi bi-bookmark-fill" aria-hidden="true"></i>
                        </button>
                    </div>
                    <div class="product-card-details">
                        <p class="product-brand">${getProductBrand(product)}</p>
                        <a
                            class="product-detail-card-link"
                            href="product.html?id=${encodeURIComponent(product.id)}"
                        >
                            <h2 class="product-name">${getProductVariant(product)}</h2>
                        </a>
                    </div>
                </article>
            `;
        })
        .join("");

    wishlistCount.textContent = `${savedShoes.length} ${
        savedShoes.length === 1 ? "shoe" : "shoes"
    } saved`;
    wishlistEmpty.hidden = savedShoes.length > 0;
}

renderWishlist();

wishlistGrid.addEventListener("click", (event) => {
    const button = event.target.closest(".wishlist-toggle");
    if (!button) {
        const card = event.target.closest(".product-card");
        if (card && !event.target.closest("a")) {
            const detailLink = card.querySelector(".product-detail-card-link");
            if (detailLink) {
                window.location.href = detailLink.href;
            }
        }
        return;
    }

    const productId = button.dataset.productId;
    const productName = button.dataset.productName;
    const nextWishlist = new Set(savedProducts);
    nextWishlist.delete(productId);

    try {
        localStorage.setItem(wishlistKey, JSON.stringify([...nextWishlist]));
    } catch {
        wishlistStatus.textContent =
            `Could not remove ${productName}; your saved shoes could not be updated.`;
        return;
    }

    savedProducts = nextWishlist;
    wishlistStatus.textContent = `${productName} removed from saved shoes.`;
    renderWishlist();
});

window.addEventListener("storage", (event) => {
    if (event.key === wishlistKey) {
        savedProducts = readWishlist();
        renderWishlist();
    }
});
