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
let selectedShoeCategory = "";
let activeSearchTerm = new URLSearchParams(window.location.search)
    .get("search")
    ?.trim() || "";
const shoeCategories = {
    casual: {
        label: "Casual Rack",
        types: ["Casual sneakers", "Casual sandals"],
    },
    sports: {
        label: "Sports Rack",
        types: ["Running shoes", "Basketball shoes", "Gym shoes", "Hiking boots"],
    },
    official: {
        label: "Official Rack",
        types: ["Loafers", "Dress shoes"],
    },
};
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

function normalizeSearchText(text) {
    return text.toLocaleLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

const searchTypeAliases = {
    open: ["Casual sandals"],
    toe: ["Casual sandals"],
    sandal: ["Casual sandals"],
    sandals: ["Casual sandals"],
    slides: ["Casual sandals"],
    casual: ["Casual sneakers", "Casual sandals"],
    everyday: ["Casual sneakers", "Casual sandals"],
    sneaker: ["Casual sneakers"],
    sneakers: ["Casual sneakers"],
    sport: ["Running shoes", "Basketball shoes", "Gym shoes", "Hiking boots"],
    sports: ["Running shoes", "Basketball shoes", "Gym shoes", "Hiking boots"],
    athletic: ["Running shoes", "Basketball shoes", "Gym shoes", "Hiking boots"],
    running: ["Running shoes"],
    run: ["Running shoes"],
    jogging: ["Running shoes"],
    basketball: ["Basketball shoes"],
    gym: ["Gym shoes"],
    training: ["Gym shoes"],
    workout: ["Gym shoes"],
    hiking: ["Hiking boots"],
    trail: ["Hiking boots"],
    boots: ["Hiking boots"],
    official: ["Loafers", "Dress shoes"],
    formal: ["Loafers", "Dress shoes"],
    office: ["Loafers", "Dress shoes"],
    dress: ["Dress shoes"],
};

function matchesSearch(product, searchTerm) {
    const searchableTerms = [
        product.name,
        product.type,
        ...(Array.isArray(product.keywords) ? product.keywords : []),
    ].map(normalizeSearchText);
    const searchWords = normalizeSearchText(searchTerm)
        .split(/\s+/)
        .filter(Boolean);

    return searchWords.every((word) =>
        searchableTerms.some((term) => term.includes(word)) ||
        searchTypeAliases[word]?.includes(product.type),
    );
}

function renderProducts() {
    const matchingProducts = catalogProducts.filter(
        (product) => {
            if (activeSearchTerm) {
                return matchesSearch(product, activeSearchTerm);
            }
            if (selectedShoeType) {
                return product.type === selectedShoeType;
            }
            if (selectedShoeCategory) {
                return shoeCategories[selectedShoeCategory].types.includes(
                    product.type,
                );
            }
            return true;
        },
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
    const totalMatchingProducts = matchingProducts.length;
    visibleProducts.forEach((product) =>
    previouslyShownProducts.add(product.id),
    );
    catalogTitle.textContent = activeSearchTerm
    ? `Search results for "${activeSearchTerm}"`
    : selectedShoeType ||
      shoeCategories[selectedShoeCategory]?.label ||
      "Find your pair";
    const catalogSummary = document.querySelector("#catalogSummary");
    const clearSearchButton = document.querySelector("#clearSearch");
    if (activeSearchTerm) {
    const shownCount = previouslyShownProducts.size;
    catalogSummary.textContent =
        totalMatchingProducts === 0
            ? `No shoes found for "${activeSearchTerm}". Try another brand, style, or keyword.`
            : `Showing ${shownCount} of ${totalMatchingProducts} matching shoes.`;
    clearSearchButton.hidden = false;
    searchInput.value = activeSearchTerm;
    } else {
    catalogSummary.textContent = "Distinctive shoes, selected across the brands you love.";
    clearSearchButton.hidden = true;
    }

    productGrid.innerHTML = (visibleProducts.length
    ? visibleProducts
    .map((product) => {
        const productName = product.name;
        const isSaved = savedProducts.has(product.id);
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
                        aria-label="${isSaved ? "Remove" : "Add"} ${productName} ${isSaved ? "from" : "to"} wishlist"
                        aria-pressed="${isSaved}"
                        title="${isSaved ? "Remove from" : "Add to"} wishlist"
                    >
                        <i class="bi ${isSaved ? "bi-bookmark-fill" : "bi-bookmark"}" aria-hidden="true"></i>
                    </button>
                </div>
                <div class="product-card-details">
                    <p class="product-brand">${getProductBrand(product)}</p>
                    <a
                        class="product-detail-card-link"
                        href="product.html?id=${encodeURIComponent(product.id)}"
                    >
                        <h3 class="product-name">${getProductVariant(product)}</h3>
                    </a>
                </div>
            </article>
        `;
    })
    .join("")
        : `
            <p class="catalog-no-results" role="status">
                No shoes match this selection. Try another search or category.
            </p>
        `) + (visibleProducts.length < totalMatchingProducts
        ? `
        <div class="catalog-refresh-card">
            <button class="catalog-refresh-button" type="button">
                <i class="bi bi-arrow-clockwise" aria-hidden="true"></i>
                <span>${activeSearchTerm ? "Show more results" : "Show 30 more shoes"}</span>
            </button>
        </div>
        `
        : "");
}

renderProducts();

document.querySelector("#clearSearch").addEventListener("click", () => {
    window.location.href = "index.html#browse-home-shoes";
});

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
        const card = event.target.closest(".product-card");
        if (card && !event.target.closest("a")) {
            const detailLink = card.querySelector(".product-detail-card-link");
            if (detailLink) {
                window.location.href = detailLink.href;
            }
        }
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
    activeSearchTerm = "";
    searchInput.value = "";
    window.history.replaceState(null, "", "#browse-home-shoes");
    selectedShoeType = styleLink.dataset.shoeType;
    selectedShoeCategory = "";
    previouslyShownProducts = new Set();
    document
        .querySelectorAll(".category-links [data-shoe-category]")
        .forEach((link) => link.removeAttribute("aria-current"));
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

document.querySelector(".category-links").addEventListener("click", (event) => {
    const categoryLink = event.target.closest("[data-shoe-category]");
    if (!categoryLink) {
        return;
    }

    event.preventDefault();
    activeSearchTerm = "";
    searchInput.value = "";
    window.history.replaceState(null, "", "#browse-home-shoes");
    selectedShoeCategory = categoryLink.dataset.shoeCategory;
    selectedShoeType = "";
    previouslyShownProducts = new Set();

    document
        .querySelectorAll(".category-links [data-shoe-category]")
        .forEach((link) => {
            if (link === categoryLink) {
                link.setAttribute("aria-current", "page");
            } else {
                link.removeAttribute("aria-current");
            }
        });
    document
        .querySelectorAll(".preference-list [data-shoe-type]")
        .forEach((link) => link.setAttribute("aria-current", "false"));

    renderProducts();
    document.querySelector("#browse-home-shoes").scrollIntoView({
        behavior: "smooth",
        block: "start",
    });
    window.history.replaceState(null, "", "#browse-home-shoes");
    bootstrap.Collapse.getOrCreateInstance(
        document.querySelector("#main-nav"),
    ).hide();
});