const searchForm = document.querySelector(".shoebaru-header-middle-section");
const searchInput = searchForm.querySelector(".search-bar");
const initialSearch = new URLSearchParams(window.location.search).get("search");

if (initialSearch) {
    searchInput.value = initialSearch;
}

searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const searchTerm = searchInput.value.trim();
    if (!searchTerm) {
        searchInput.focus();
        return;
    }

    window.location.href = `index.html?search=${encodeURIComponent(searchTerm)}#browse-home-shoes`;
});
