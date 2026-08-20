
setBackgroundPhoto();
renderTabs();
renderReadingList();
getLocationAndWeather();

document.addEventListener("visibilitychange", async () => {

    if (document.visibilityState === "visible") {

        console.log("Tab Manager visible, refreshing");

        await renderTabs();

    }

});