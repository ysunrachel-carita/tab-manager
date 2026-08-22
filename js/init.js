
setBackgroundPhoto();
renderTabs();
renderReadingList();
getLocationAndWeather();
applyUserName();

document.addEventListener("visibilitychange", async () => {

    if (document.visibilityState === "visible") {

        console.log("Tab Manager visible, refreshing");

        await renderTabs();

    }

});