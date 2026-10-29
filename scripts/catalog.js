const legacyProductNames = {
    "adidas-variant-001": "Adidas Variant 001",
    "alexander-mcqueen-variant-001": "Alexander McQueen Variant 001",
    "converse-variant-001": "Converse Variant 001",
    "crocs-variant-001": "Crocs Variant 001",
    "dior-variant-001": "Dior Variant 001",
    "dr-martens-variant-001": "Dr. Martens Variant 001",
    "ferragamo-variant-001": "Ferragamo Variant 001",
    "gucci-variant-001": "Gucci Variant 001",
    "jordan-variant-001": "Jordan Variant 001",
    "lacoste-variant-001": "Lacoste Variant 001",
};

const productsByName = new Map(
    catalogProducts.map((product) => [product.name, product]),
);

function getProductBrand(product) {
    return product.name.replace(/\s+Variant\s+\d+$/, "");
}

function getProductVariant(product) {
    return product.name.slice(getProductBrand(product).length).trim();
}

function normalizeWishlistIds(ids) {
    return new Set(
        ids
            .filter((id) => typeof id === "string")
            .map((id) => {
                const legacyName = legacyProductNames[id];
                return legacyName ? productsByName.get(legacyName)?.id : id;
            })
            .filter((id) => catalogProducts.some((product) => product.id === id)),
    );
}
