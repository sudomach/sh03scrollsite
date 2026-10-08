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
const choiceList = [
    "Recommended for you",
    "Running shoes",
    "Basketball shoes",
    "Gym shoes",
    "Loafers",
    "Dress shoes",
    "Hiking boots",
    "knee-high boots",
    "Casual sandals",
    "High heels",
    "Women's loafers",
    "Football boots",
    "Kid's sneakers",
];
choiceHtml = "";
choiceList.forEach((choice) => {
    choiceHtml += `<li>
            <a href="#" class="link-secondary link-underline-opacity-0" style="font-size:12px"
                ><span>${choice}</span>
                <i class="ms-3 bi bi-chevron-right "></i
            ></a>
            </li>`;
});
return choiceHtml;
}
document.querySelector(".choiceUl").innerHTML = recommendedList();

const catalogProducts = [
    {
        id: "adidas-variant-001",
        brand: "Adidas",
        name: "Variant 001",
        image: "images/products/organized_shoes_by_brand/renamed_shoes/Adidas/Adidas_Variant_001.jpg",
    },
    {
        id: "alexander-mcqueen-variant-001",
        brand: "Alexander McQueen",
        name: "Variant 001",
        image: "images/products/organized_shoes_by_brand/renamed_shoes/Alexander_McQueen/Alexander_McQueen_Variant_001.jpg",
    },
    {
        id: "converse-variant-001",
        brand: "Converse",
        name: "Variant 001",
        image: "images/products/organized_shoes_by_brand/renamed_shoes/Converse/Converse_Variant_001.jpg",
    },
    {
        id: "crocs-variant-001",
        brand: "Crocs",
        name: "Variant 001",
        image: "images/products/organized_shoes_by_brand/renamed_shoes/Crocs/Crocs_Variant_001.jpg",
    },
    {
        id: "dior-variant-001",
        brand: "Dior",
        name: "Variant 001",
        image: "images/products/organized_shoes_by_brand/renamed_shoes/Dior/Dior_Variant_001.jpg",
    },
    {
        id: "dr-martens-variant-001",
        brand: "Dr. Martens",
        name: "Variant 001",
        image: "images/products/organized_shoes_by_brand/renamed_shoes/Dr_Martens/Dr_Martens_Variant_001.jpg",
    },
    {
        id: "ferragamo-variant-001",
        brand: "Ferragamo",
        name: "Variant 001",
        image: "images/products/organized_shoes_by_brand/renamed_shoes/Ferragamo/Ferragamo_Variant_001.jpg",
    },
    {
        id: "gucci-variant-001",
        brand: "Gucci",
        name: "Variant 001",
        image: "images/products/organized_shoes_by_brand/renamed_shoes/Gucci/Gucci_Variant_001.jpg",
    },
    {
        id: "jordan-variant-001",
        brand: "Jordan",
        name: "Variant 001",
        image: "images/products/organized_shoes_by_brand/renamed_shoes/Jordan/Jordan_Variant_001.jpg",
    },
    {
        id: "lacoste-variant-001",
        brand: "Lacoste",
        name: "Variant 001",
        image: "images/products/organized_shoes_by_brand/renamed_shoes/Lacoste/Lacoste_Variant_001.jpg",
    },
];

const productGrid = document.querySelector("#productGrid");
let savedProducts = new Set();
try {
    const storedWishlist = JSON.parse(
        localStorage.getItem("shoebaru-wishlist") || "[]",
    );
    if (Array.isArray(storedWishlist)) {
        savedProducts = new Set(storedWishlist);
    }
} catch {
    savedProducts = new Set();
}

productGrid.innerHTML = catalogProducts
    .map((product) => {
        const productName = `${product.brand} ${product.name}`;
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
                    <p class="product-brand">${product.brand}</p>
                    <h3 class="product-name">${product.name}</h3>
                </div>
            </article>
        `;
    })
    .join("");

productGrid.addEventListener("click", (event) => {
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