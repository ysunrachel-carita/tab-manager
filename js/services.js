async function setBackgroundPhoto(excludePhoto = null) {

// Function to fetch a random photo from background.js
    try{
        const response = await fetch("assets/backgrounds.json");
        if (!response.ok){
            throw new Error(`Background JSON Error: ${response.status}`);
        }
        let photos = await response.json();

        // Remove current photo if provided
        if (excludePhoto) {
            photos = photos.filter(
                photo => photo.image !== excludePhoto
            );
        }

        const randomPhoto =
            photos[Math.floor(Math.random() * photos.length)];

            backgroundContainer.style.backgroundImage =
            `url(${randomPhoto.image})`;

        await chrome.storage.local.set({
            backgroundPhotoUrl: randomPhoto.image
        });
    }
    catch(error){
        console.log(error);
        backgroundContainer.style.backgroundImage = `url(assets/backgrounds/02-mt-everest.webp)`;
}
}


function getCoordinates() {
    return new Promise((resolve, reject) => {

        if (!navigator.geolocation) {
            reject(new Error("Geolocation is not supported by your browser."));
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                resolve(position.coords);
            },
            (error) => {
                reject(error);
            },
            {
                enableHighAccuracy: true,
                timeout: 5000,
                maximumAge: 0
            }
        );

    });
}

async function fetchWeather(latitude, longitude) {
    try {
        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=weather_code&hourly=temperature_2m&timezone=auto`;
        const response = await fetch(weatherUrl);
        if (!response.ok){
            throw new Error(`API Error: ${response.status}`);
        }
        const data = await response.json();
        const temperature = Math.round(data.hourly.temperature_2m[0]);
        document.getElementById("temperature").textContent = `${temperature}°`;

        const codeNumber = data.daily.weather_code[0];
        const weatherIcon = weatherIconMap[codeNumber] || "Unknown weather condition";
        document.getElementById("weather-icon").innerHTML = `${weatherIcon}`;
    }
    catch(error){
        console.log(error)
    }
}

async function reverseGeocodingCity(latitute, longitude) {
    const geocodingUrl = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitute}&longitude=${longitude}&localityLanguage=en`;
    try{
        const response = await fetch(geocodingUrl);
        if (!response.ok){
            throw new Error(`API Error: ${response.status}`);
        }
        const data = await response.json();
        document.getElementById("weather-location").textContent = `${data.city}`;
    }
    catch(error){
        console.log(error)
    }
}

async function getLocationAndWeather() {
    const coordinates  = await getCoordinates();
    const latitude = coordinates.latitude;
    const longitude = coordinates.longitude;
    await fetchWeather(latitude, longitude);
    await reverseGeocodingCity(latitude, longitude);
}
function getFavicon(url, favIconUrl) {

    if (
        url.startsWith("chrome://") ||
        url.startsWith("chrome-extension://")
    ) {
        return `chrome-extension://${chrome.runtime.id}/_favicon/?pageUrl=${encodeURIComponent(url)}&size=32`;
    }

    if (favIconUrl) {
        return favIconUrl;
    }

    try {
        const domain = new URL(url).origin;
        return `${domain}/favicon.ico`;

    } catch {
        return null;
    }
}

 

function createSectionCard(title, count, windowId,currentWindowId) {

    const card = document.createElement("div");
    card.className = "window-card";
    card.dataset.windowId = windowId;

    if (Number(windowId) === currentWindowId) {
    card.classList.add("current-window");
}

    // Allow dropping
    card.addEventListener(
        "dragover",
        (event)=>{
            event.preventDefault();
        }
    );

    // Handle drop
    card.addEventListener(
        "drop",
        async(event)=>{
            event.preventDefault();
            const tabId =
                event.dataTransfer.getData("tabId");
            if (!tabId) {
                return;
            }
            await moveTabToWindow(
                Number(tabId),
                Number(windowId)
            );
            await renderTabs();
        }
    );

    const header = document.createElement("h2");
    header.className = "section-title";
    header.textContent = `${title} (${count})`;


    const listWrapper = document.createElement("ul");
    listWrapper.className = "tab-list";

    card.appendChild(header);
    card.appendChild(listWrapper);

    return {
        card,
        header,
        listWrapper
    };
}

async function createTabRow(
    tab,
    listWrapper,
    windowHeader,
    titleText,
    windowCard
)       {
            const listItem = document.createElement("li");
            listItem.className = "tab-item";
            listItem.draggable = true;
            listItem.dataset.tabId = tab.id;

            listItem.addEventListener(
                "dragstart",
                (event)=>{

                    event.dataTransfer.setData(
                        "tabId",
                        tab.id
                    );

                });

            // ---------- Left Side ----------
            const linkGroup = document.createElement("div");
            linkGroup.className = "tab-link-group";

            const faviconImg = document.createElement("img");
            faviconImg.className = "tab-favicon";

            const faviconUrl = getFavicon(tab.url, tab.favIconUrl);

            if (faviconUrl) {
                faviconImg.src = faviconUrl;
            }

            const anchorLink = document.createElement("a");
            anchorLink.href = tab.url;
            anchorLink.textContent = tab.title || new URL(tab.url).hostname;
            anchorLink.title = tab.url;

            anchorLink.addEventListener("click", async (event) => {
                event.preventDefault();
                try {
                    await chrome.windows.update(tab.windowId, { focused: true });
                    await chrome.tabs.update(tab.id, { active: true });
                } catch (error) {
                    console.error("Failed to activate tab:", error);
                }
            });

            linkGroup.appendChild(faviconImg);
            linkGroup.appendChild(anchorLink);

            // ---------- Right Side ----------
            const actionGroup = document.createElement("div");
            actionGroup.className = "tab-actions";
            const readinglistBtn = document.createElement("button");
            readinglistBtn.className = "readinglist-btn";
            const alreadySaved = await isInReadingList(tab.url);
            if (alreadySaved) {
                readinglistBtn.disabled = true;
                readinglistBtn.textContent = "📚";
                readinglistBtn.dataset.tooltip = "In Reading List";
            }
            else {
                readinglistBtn.textContent = "📖";
                readinglistBtn.dataset.tooltip = "Add to Reading List";
            }

                  // ---------- Save to Reading List ----------
            readinglistBtn.addEventListener("click", async (event) => {
                event.stopPropagation();

                try {
                    await chrome.readingList.addEntry({
                        title: tab.title,
                        url: tab.url,
                        hasBeenRead: false
                    });

                    await chrome.tabs.remove(tab.id);

                    listItem.remove();
                    readinglistBtn.disabled = true;

                    const remainingCount = listWrapper.children.length;
                    windowHeader.textContent = `${titleText} (${remainingCount})`;

                    if (remainingCount === 0) {
                        windowCard.remove();
                    }

                } catch (error) {
                    console.error("Failed to save to Reading List: ${tab.url}", error);
                }
            });
        
          const bookmarkBtn = await createBookmarkButton(tab.title, tab.url);
                       
          
            const closeBtn = document.createElement("button");
            closeBtn.className = "close-tab-btn";
            closeBtn.dataset.tooltip = "Close";
            closeBtn.textContent = "×";

            // ---------- Close Tab ----------
            closeBtn.addEventListener("click", async (event) => {
                event.stopPropagation();

                await chrome.tabs.remove(tab.id);

                listItem.remove();

                const remainingCount = listWrapper.children.length;
                windowHeader.textContent = `${titleText} (${remainingCount})`;

                if (remainingCount === 0) {
                    windowCard.remove();
                }
            });

            actionGroup.appendChild(bookmarkBtn);
            actionGroup.appendChild(readinglistBtn);
            actionGroup.appendChild(closeBtn);

            listItem.appendChild(linkGroup);
            listItem.appendChild(actionGroup);

            return listItem;
        };

async function isBookmarked(url) {

    const results = await chrome.bookmarks.search({
        url: url
    });

    return results.length > 0;
}

async function isInReadingList(url) {
    const entries = await chrome.readingList.query({});
    return entries.some(entry => entry.url === url);
}

async function createBookmark(title, url) {
    if (await isBookmarked(url)) {
        return false;
    }

    try {
        await chrome.bookmarks.create({
            title,
            url
        });
        return true;

    } catch (error) {
        console.error("Failed to create bookmark:", error);
        return false;
    }
}

async function createBookmarkButton(title, url) {
    const bookmarkBtn = document.createElement("button");
    bookmarkBtn.className = "bookmark-btn";

    const alreadyBookmarked = await isBookmarked(url);

    if (alreadyBookmarked) {
        bookmarkBtn.disabled = true;
        bookmarkBtn.textContent = "✦";
        bookmarkBtn.dataset.tooltip = "Already bookmarked";
    } else {
        bookmarkBtn.textContent = "✧";
        bookmarkBtn.dataset.tooltip = "Bookmark";

        bookmarkBtn.addEventListener("click", async (event) => {
            event.stopPropagation();

            const success = await createBookmark(title, url);

            if (success) {
                bookmarkBtn.textContent = "✦";
                bookmarkBtn.disabled = true;
                bookmarkBtn.dataset.tooltip = "Already bookmarked";
            }
        });
    }

    return bookmarkBtn;
}
async function renderTabs() {
    const currentTab = await chrome.tabs.getCurrent();
    const currentWindowId = currentTab.windowId;

    const allTabs = await chrome.tabs.query({});


    windowsContainer.innerHTML = "";
    // Group tabs by window
    const windowsMap = {};
    allTabs.forEach(tab => {
        if (!windowsMap[tab.windowId]) {
            windowsMap[tab.windowId] = [];
        }
        windowsMap[tab.windowId].push(tab);
    });

    let windowCounter = 1;

    for (const windowId in windowsMap) {

        const windowTabs = windowsMap[windowId];
        const titleText = `🌐 Window ${windowCounter++}`;

        const section = createSectionCard(titleText, windowTabs.length, windowId, currentWindowId);
        const windowCard = section.card;
        const windowHeader = section.header;
        const listWrapper = section.listWrapper;

                console.log(
            "Current window:",
            currentWindowId
        );

        for (const tab of windowTabs) {
                const row = await createTabRow(
                tab,
                listWrapper,
                windowHeader,
                titleText,
                windowCard
            );
            listWrapper.appendChild(row);
        }

        windowCard.appendChild(windowHeader);
        windowCard.appendChild(listWrapper);

        windowsContainer.appendChild(windowCard);
    }
};

async function renderReadingList() {
    
    readContainer.innerHTML = "";
    readlaterContainer.innerHTML = "";

    const unreadList = document.createElement("ul");
    unreadList.className = "tab-list";

    const readList = document.createElement("ul");
    readList.className = "tab-list";

    const entries = await chrome.readingList.query({});

    for (const entry of entries) {
        const listItem = document.createElement("li");
        listItem.className = "tab-item";
        


        // Left side (favicon + title)
        const linkGroup = document.createElement("li");
        linkGroup.className = "tab-link-group";

        const anchorLink = document.createElement("a");
        anchorLink.href = entry.url;
        anchorLink.target = "_blank";
        anchorLink.textContent = entry.title || entry.url;

        linkGroup.appendChild(anchorLink);

        // Right side buttons
        const actionGroup = document.createElement("div");
        actionGroup.className = "tab-actions";

        const bookmarkBtn = await createBookmarkButton(entry.title, entry.url);

        const markReadBtn = document.createElement("button");
        markReadBtn.className = "readinglist-btn";
            if (entry.hasBeenRead) {
                markReadBtn.textContent = "↩";
                markReadBtn.dataset.tooltip = "Mark as Unread";
            } else {
                markReadBtn.textContent = "✓";
                markReadBtn.dataset.tooltip = "Mark as Read";
            }

        const removeBtn = document.createElement("button");
        removeBtn.className = "close-tab-btn";
        removeBtn.dataset.tooltip = "Remove";
        removeBtn.textContent = "×";

        // Event listeners

        markReadBtn.addEventListener("click", async (event) => {
            event.stopPropagation();
            const newStatus = !entry.hasBeenRead;

            await chrome.readingList.updateEntry({
                url: entry.url,
                hasBeenRead: newStatus
            });

            entry.hasBeenRead = newStatus;
            if (newStatus) {
                readList.appendChild(listItem);
                markReadBtn.textContent = "↩";
                markReadBtn.dataset.tooltip = "Mark as Unread";
            } else {
                unreadList.appendChild(listItem);
                markReadBtn.textContent = "✓";
                markReadBtn.dataset.tooltip = "Mark as Read";
            }

        });

        removeBtn.addEventListener("click", async (event) => {
            event.stopPropagation();
            await chrome.readingList.removeEntry({
            url: entry.url
            });
            listItem.remove();
        });

        actionGroup.appendChild(bookmarkBtn);
        actionGroup.appendChild(markReadBtn);
        actionGroup.appendChild(removeBtn);

        listItem.appendChild(linkGroup);
        listItem.appendChild(actionGroup);

        if (entry.hasBeenRead) {
            readList.appendChild(listItem);
        } else {
            unreadList.appendChild(listItem);
        }

        readlaterContainer.appendChild(unreadList);
        readContainer.appendChild(readList);

    };

}

async function renderBookmark() {

}

async function applyUserName() {
    const { userName } = await chrome.storage.local.get("userName");
    brandTitle.textContent = userName ? `${userName}'s Dashboard` : "My Dashboard";
    document.title = userName ? `${userName} · Vista` : "Vista";
}

async function setUserName(name) {
    const trimmed = (name || "").trim();
    if (trimmed) {
        await chrome.storage.local.set({ userName: trimmed });
    } else {
        await chrome.storage.local.remove("userName");
    }
    await applyUserName();
}


