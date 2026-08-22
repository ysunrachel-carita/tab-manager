# Vista

A visual tab manager and personal dashboard for Chrome. Replaces the default new-tab experience with a dashboard showing all open tabs grouped by window, your Chrome Reading List, live weather, a rotating wallpaper, and a name you can personalize.

## Features

- **Personalized dashboard** — Click the brand title to set your name; it's saved locally and shown in the title bar and header. Defaults to "My Dashboard".
- **Open Tabs view** — All tabs from every open Chrome window, grouped into cards. Drag a tab into another window's card to move it. Close, bookmark (★), or send to Reading List (📚) directly from each row.
- **Reading List view** — Browse unread and already-read entries. Mark read/unread or remove entries.
- **Live weather** — Geolocation + Open-Meteo API shows current temperature and an SVG weather icon for your city.
- **Background switcher** — Rotate through a bundled set of landscape wallpapers with the 🔄 button.
- **Live search** — Filter open tabs or reading list entries by title or URL as you type.

## Install (load unpacked)

1. Download or clone this repo.
2. Open `chrome://extensions` in Chrome.
3. Enable **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select this project folder.
5. Pin the extension and click its icon to open the dashboard.

## Project structure

```
.
├── manifest.json          # MV3 manifest
├── background.js          # Service worker — opens dashboard on icon click
├── index.html             # Dashboard UI
├── css/
│   ├── base.css           # Fonts, resets, fullscreen wallpaper
│   ├── components.css     # Weather, nav, search, buttons
│   ├── manager-layout.css
│   ├── manager-cards.css
│   ├── manager-buttons.css
│   └── manager-tooltips.css
├── js/
│   ├── config.js          # DOM references, weather icon SVG map
│   ├── window-manager.js  # Move tabs between windows
│   ├── services.js        # Rendering, weather, bookmarks, reading list
│   ├── components.js      # Event listeners, view toggling, search filtering
│   └── init.js            # Bootstraps the dashboard on load
├── assets/
│   ├── icon.svg            # Icon source
│   ├── icon-16.png         # Toolbar icon
│   ├── icon-48.png         # Extensions page icon
│   ├── icon-128.png        # Store icon
│   ├── backgrounds.json    # Wallpaper manifest
│   └── backgrounds/        # Bundled .webp wallpapers
└── archived/              # Earlier CSS drafts (not loaded)
```

## Chrome permissions

| Permission     | Why it's needed                                      |
| -------------- | ---------------------------------------------------- |
| `tabs`         | List, close, activate, and move tabs across windows  |
| `bookmarks`    | Check if a URL is bookmarked and create new bookmarks|
| `readingList`  | Read, add, update, and remove Reading List entries   |
| `storage`      | Remember the last background photo                    |
| `favicon`      | Render site favicons next to each tab                |
| `geolocation`* | Look up local weather (requested at runtime)         |

\* Geolocation is a browser API, not a manifest permission — Chrome prompts the user the first time.

## Data sources

- Weather: [Open-Meteo](https://open-meteo.com/) (no key required)
- Reverse geocoding: [BigDataCloud](https://www.bigdatacloud.net/) (no key required)
- Wallpapers: bundled locally in `assets/backgrounds/`
