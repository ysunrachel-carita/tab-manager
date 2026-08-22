async function moveTabToWindow(tabId, windowId){

    try {

        await chrome.tabs.move(
            tabId,
            {
                windowId: windowId,
                index: -1
            }
        );

        console.log(
            `Moved tab ${tabId} to window ${windowId}`
        );

    } catch(error){

        console.error(
            "Failed to move tab:",
            error
        );

    }
}

async function moveTabToNewWindow(tabId) {
    try {
        await chrome.windows.create({ tabId });
        console.log(`Moved tab ${tabId} to a new window`);
    } catch (error) {
        console.error("Failed to move tab to new window:", error);
    }
}
