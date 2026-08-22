const backgroundContainer = document.getElementById("background-container");
const today = new Date().toDateString();

const skipBackgroundButton = document.getElementById("skip-background-button");

const toggleTabsButton = document.getElementById("toggle-tabs");
const toggleReadinglistButton = document.getElementById("toggle-readinglist");

const tabsView = document.getElementById("tabs-view");
const readinglistView = document.getElementById("readinglist-view");

const tabSearchInput = document.getElementById("tabs-search");
const readinglistSearchInput = document.getElementById("readinglist-search");

const windowsContainer = document.getElementById("windows-container");
const readlaterContainer = document.getElementById("readlater-container");
const readContainer = document.getElementById("read-container");
const brandTitle = document.querySelector(".brand-title");


//translate weather code to text 
const weatherIconMap = {
  0: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>`, // Clear Sun
  
  1: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2v2M4.22 4.22l1.42 1.42M1 12h2M21 12h2M18.36 5.64l1.42-1.42"/><path d="M18.1 14.5a3.5 3.5 0 0 0-6.8-1.2 5 5 0 0 0-7.3 4.7c0 2.8 2.2 5 5 5h9.1a4.2 4.2 0 0 0 .1-8.5z"/></svg>`, // Mainly Clear
  2: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2v2M4.22 4.22l1.42 1.42M1 12h2M21 12h2M18.36 5.64l1.42-1.42"/><path d="M18.1 14.5a3.5 3.5 0 0 0-6.8-1.2 5 5 0 0 0-7.3 4.7c0 2.8 2.2 5 5 5h9.1a4.2 4.2 0 0 0 .1-8.5z"/></svg>`, // Partly Cloudy
  3: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M18 10a4 4 0 0 0-7.5-2 5.5 5.5 0 0 0-8 5 5 5 0 0 0 5 5h10.5a4.5 4.5 0 0 0 0-9z"/></svg>`, // Overcast Cloud
  
  45: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 8h16M2 12h20M5 16h14"/></svg>`, // Fog
  48: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 8h16M2 12h20M5 16h14"/></svg>`, // Depositing Rime Fog
  
  51: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M18 10a4 4 0 0 0-7.5-2 5.5 5.5 0 0 0-8 5 5 5 0 0 0 5 5h10.5a4.5 4.5 0 0 0 0-9zM8 20v2M12 20v2M16 20v2"/></svg>`, // Light Drizzle
  53: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M18 10a4 4 0 0 0-7.5-2 5.5 5.5 0 0 0-8 5 5 5 0 0 0 5 5h10.5a4.5 4.5 0 0 0 0-9zM8 20v2M12 20v2M16 20v2"/></svg>`, // Moderate Drizzle
  55: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M18 10a4 4 0 0 0-7.5-2 5.5 5.5 0 0 0-8 5 5 5 0 0 0 5 5h10.5a4.5 4.5 0 0 0 0-9zM8 19l-1 3M12 19l-1 3M16 19l-1 3"/></svg>`, // Dense Drizzle
  
  61: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M18 10a4 4 0 0 0-7.5-2 5.5 5.5 0 0 0-8 5 5 5 0 0 0 5 5h10.5a4.5 4.5 0 0 0 0-9zM8 19l-1 3M12 19l-1 3M16 19l-1 3"/></svg>`, // Slight Rain
  63: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M18 10a4 4 0 0 0-7.5-2 5.5 5.5 0 0 0-8 5 5 5 0 0 0 5 5h10.5a4.5 4.5 0 0 0 0-9zM8 19l-1 3M12 19l-1 3M16 19l-1 3"/></svg>`, // Moderate Rain
  65: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M18 10a4 4 0 0 0-7.5-2 5.5 5.5 0 0 0-8 5 5 5 0 0 0 5 5h10.5a4.5 4.5 0 0 0 0-9zM8 19l-1 3M12 19l-1 3M16 19l-1 3"/></svg>`, // Heavy Rain
  
  71: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M18 10a4 4 0 0 0-7.5-2 5.5 5.5 0 0 0-8 5 5 5 0 0 0 5 5h10.5a4.5 4.5 0 0 0 0-9zM8 19h.01M12 19h.01M16 19h.01M10 21h.01M14 21h.01"/></svg>`, // Slight Snow
  73: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M18 10a4 4 0 0 0-7.5-2 5.5 5.5 0 0 0-8 5 5 5 0 0 0 5 5h10.5a4.5 4.5 0 0 0 0-9zM8 19h.01M12 19h.01M16 19h.01M10 21h.01M14 21h.01"/></svg>`, // Moderate Snow
  75: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M18 10a4 4 0 0 0-7.5-2 5.5 5.5 0 0 0-8 5 5 5 0 0 0 5 5h10.5a4.5 4.5 0 0 0 0-9zM8 19h.01M12 19h.01M16 19h.01M10 21h.01M14 21h.01"/></svg>`, // Heavy Snow
  
  80: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M18 10a4 4 0 0 0-7.5-2 5.5 5.5 0 0 0-8 5 5 5 0 0 0 5 5h10.5a4.5 4.5 0 0 0 0-9zM8 19l-1 3M12 19l-1 3M16 19l-1 3"/></svg>`, // Slight Showers
  81: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M18 10a4 4 0 0 0-7.5-2 5.5 5.5 0 0 0-8 5 5 5 0 0 0 5 5h10.5a4.5 4.5 0 0 0 0-9zM8 19l-1 3M12 19l-1 3M16 19l-1 3"/></svg>`, // Moderate Showers
  82: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M19 10.9A5.5 5.5 0 0 0 13.5 5a6 6 0 0 0-11 3.5 6 6 0 0 0 6 6h10.5A4.4 4.4 0 0 0 19 10.9zM13 14l-2 4h3l-2 4"/></svg>`, // Violent Showers
  
  95: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M19 10.9A5.5 5.5 0 0 0 13.5 5a6 6 0 0 0-11 3.5 6 6 0 0 0 6 6h10.5A4.4 4.4 0 0 0 19 10.9zM13 14l-2 4h3l-2 4"/></svg>`, // Thunderstorm
  96: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M19 10.9A5.5 5.5 0 0 0 13.5 5a6 6 0 0 0-11 3.5 6 6 0 0 0 6 6h10.5A4.4 4.4 0 0 0 19 10.9zM13 14l-2 4h3l-2 4"/></svg>`, // Thunderstorm with Hail
  99: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M19 10.9A5.5 5.5 0 0 0 13.5 5a6 6 0 0 0-11 3.5 6 6 0 0 0 6 6h10.5A4.4 4.4 0 0 0 19 10.9zM13 14l-2 4h3l-2 4"/></svg>`  // Severe Thunderstorm
};