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

let savedTheme = "light";
try {
savedTheme = localStorage.getItem("shoebaru-theme") || "light";
} catch {
savedTheme = "light";
}
applyTheme(savedTheme === "dark" ? "dark" : "light");

themeToggle.addEventListener("click", () => {
const nextTheme =
    document.documentElement.getAttribute("data-bs-theme") === "dark"
    ? "light"
    : "dark";
applyTheme(nextTheme);
try {
    localStorage.setItem("shoebaru-theme", nextTheme);
} catch {
    // Theme still switches for this page view when storage is unavailable.
}
});

function recommendedList() {
    const styleTypes = [
        "Running shoes",
        "Basketball shoes",
        "Gym shoes",
        "Loafers",
        "Dress shoes",
        "Hiking boots",
        "Casual sandals",
        "Casual sneakers",
    ].filter((type) =>
        catalogProducts.some((product) => product.type === type),
    );
    const choices = ["Recommended for you", ...styleTypes];
    return choices
        .map((choice) => {
            const type = choice === "Recommended for you" ? "" : choice;
            return `<li>
                <a
                    href="#browse-home-shoes"
                    class="link-secondary link-underline-opacity-0"
                    data-shoe-type="${type}"
                    aria-current="${selectedShoeType === type ? "true" : "false"}"
                >
                    <span>${choice}</span>
                    <i class="ms-3 bi bi-chevron-right"></i>
                </a>
            </li>`;
        })
        .join("");
}
let selectedShoeType = "";
document.querySelector(".choiceUl").innerHTML = recommendedList();

const productGrid = document.querySelector("#productGrid");
const catalogTitle = document.querySelector("#catalogTitle");
let savedProducts = new Set();
try {
    const storedWishlist = JSON.parse(
        localStorage.getItem("shoebaru-wishlist") || "[]",
    );
    if (Array.isArray(storedWishlist)) {
        savedProducts = normalizeWishlistIds(storedWishlist);
        localStorage.setItem(
            "shoebaru-wishlist",
            JSON.stringify([...savedProducts]),
        );
    }
} catch {
    savedProducts = new Set();
}

const productsPerView = 30;
let previouslyShownProducts = new Set();

function shuffleProducts(products) {
    const shuffledProducts = [...products];
    for (let index = shuffledProducts.length - 1; index > 0; index -= 1) {
        const randomIndex = Math.floor(Math.random() * (index + 1));
        [shuffledProducts[index], shuffledProducts[randomIndex]] = [
            shuffledProducts[randomIndex],
            shuffledProducts[index],
        ];
    }
    return shuffledProducts;
}

function renderProducts() {
    const matchingProducts = catalogProducts.filter(
        (product) => !selectedShoeType || product.type === selectedShoeType,
    );
    let remainingProducts = matchingProducts.filter(
        (product) => !previouslyShownProducts.has(product.id),
    );
    if (remainingProducts.length === 0) {
        previouslyShownProducts = new Set();
        remainingProducts = matchingProducts;
    }
    const visibleProducts = shuffleProducts(remainingProducts).slice(
        0,
        productsPerView,
    );
    visibleProducts.forEach((product) =>
        previouslyShownProducts.add(product.id),
    );
    catalogTitle.textContent = selectedShoeType || "Find your pair";

    productGrid.innerHTML = visibleProducts
    .map((product) => {
        const productName = product.name;
        const isSaved = savedProducts.has(product.id);
        return `
            <article class="product-card">
                <div class="product-image-frame">
                    <a
                        class="product-image-link"
                        href="${product.image}"
                        target="_blank"
                        rel="noopener"
                        aria-label="View ${productName} image"
                    >
                        <img src="${product.image}" alt="${productName}" loading="lazy" />
                    </a>
                    <button
                        class="wishlist-toggle"
                        type="button"
                        data-product-id="${product.id}"
                        data-product-name="${productName}"
                        aria-label="${isSaved ? "Remove" : "Add"} ${productName} ${isSaved ? "from" : "to"} wishlist"
                        aria-pressed="${isSaved}"
                        title="${isSaved ? "Remove from" : "Add to"} wishlist"
                    >
                        <i class="bi ${isSaved ? "bi-bookmark-fill" : "bi-bookmark"}" aria-hidden="true"></i>
                    </button>
                </div>
                <div class="product-card-details">
                    <p class="product-brand">${getProductBrand(product)}</p>
                    <h3 class="product-name">${getProductVariant(product)}</h3>
                </div>
            </article>
        `;
    })
    .join("") + `
        <div class="catalog-refresh-card">
            <button class="catalog-refresh-button" type="button">
                <i class="bi bi-arrow-clockwise" aria-hidden="true"></i>
                <span>Show 30 more shoes</span>
            </button>
        </div>
    `;
}

renderProducts();

productGrid.addEventListener("click", (event) => {
    if (event.target.closest(".catalog-refresh-button")) {
        renderProducts();
        document.querySelector("#browse-home-shoes").scrollIntoView({
            behavior: "smooth",
            block: "start",
        });
        return;
    }

    const button = event.target.closest(".wishlist-toggle");
    if (!button) {
        return;
    }

    const isSaved = button.getAttribute("aria-pressed") !== "true";
    const productId = button.dataset.productId;
    const productName = button.dataset.productName;
    button.setAttribute("aria-pressed", String(isSaved));
    button.setAttribute(
        "aria-label",
        `${isSaved ? "Remove" : "Add"} ${productName} ${isSaved ? "from" : "to"} wishlist`,
    );
    button.title = `${isSaved ? "Remove from" : "Add to"} wishlist`;
    button.querySelector("i").className = isSaved
        ? "bi bi-bookmark-fill"
        : "bi bi-bookmark";

    if (isSaved) {
        savedProducts.add(productId);
    } else {
        savedProducts.delete(productId);
    }

    try {
        localStorage.setItem(
            "shoebaru-wishlist",
            JSON.stringify([...savedProducts]),
        );
    } catch {
        // The wishlist remains interactive for this page view if storage is unavailable.
    }
});

document.querySelector(".preference-list").addEventListener("click", (event) => {
    const styleLink = event.target.closest("[data-shoe-type]");
    if (!styleLink) {
        return;
    }

    event.preventDefault();
    selectedShoeType = styleLink.dataset.shoeType;
    previouslyShownProducts = new Set();
    document
        .querySelectorAll(".preference-list [data-shoe-type]")
        .forEach((link) => {
            link.setAttribute(
                "aria-current",
                String(link.dataset.shoeType === selectedShoeType),
            );
        });
    renderProducts();
    document.querySelector("#browse-home-shoes").scrollIntoView({
        behavior: "smooth",
        block: "start",
    });
});