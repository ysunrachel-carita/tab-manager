skipBackgroundButton.addEventListener("click", async () => {
    const result = await chrome.storage.local.get(["backgroundPhotoUrl"])
    setBackgroundPhoto(result.backgroundPhotoUrl)
});

toggleTabsButton.addEventListener("click", function() {
    toggleTabsButton.classList.add("active");
    toggleReadinglistButton.classList.remove("active");

    tabsView.classList.remove("hidden-view");
    tabsView.classList.add("active-view");

    readinglistView.classList.remove("active-view");
    readinglistView.classList.add("hidden-view");

    if (tabSearchInput) {
        tabSearchInput.value = "";
        tabSearchInput.focus();
    }
});


toggleReadinglistButton.addEventListener("click", async () => {
    toggleReadinglistButton.classList.add("active");
    toggleTabsButton.classList.remove("active");

    readinglistView.classList.remove("hidden-view");
    readinglistView.classList.add("active-view");

    tabsView.classList.remove("active-view");
    tabsView.classList.add("hidden-view");

    await renderReadingList();

    if (readinglistSearchInput) {
        readinglistSearchInput.value = "";
        readinglistSearchInput.focus();
    }
});

function filterListItems(container, query) {
    const q = query.trim().toLowerCase();
    const items = container.querySelectorAll(".tab-item");
    items.forEach(item => {
        const anchor = item.querySelector("a");
        const text = (anchor?.textContent || "").toLowerCase();
        const url = (anchor?.getAttribute("href") || "").toLowerCase();
        item.style.display = (!q || text.includes(q) || url.includes(q)) ? "" : "none";
    });
}

tabSearchInput.addEventListener("input", () => {
    filterListItems(windowsContainer, tabSearchInput.value);
});

readinglistSearchInput.addEventListener("input", () => {
    filterListItems(readinglistView, readinglistSearchInput.value);
});