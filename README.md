# KOMORE — Matcha & Coffee House

A static digital café menu built with HTML, CSS and vanilla JavaScript. It has no backend, no database and no framework.

> **Demo content.** The café, menu items, prices, hours and location are fictional. The site takes no orders or payments and collects no customer data.

## Run locally

Python (already installed on this machine):

```sh
cd C:\Users\USER\komore-cafe
python -m http.server 5184 --bind 127.0.0.1
```

Then open **http://127.0.0.1:5184/** (or http://localhost:5184/).

Any static server works. For example, with Node: `npx serve -l 5184`.

## Files

```text
komore-cafe/
├── index.html           Page structure (sections, modal, navigation)
├── styles.css           All styling, mobile-first. Theme colours at the top (:root)
├── script.js            Menu rendering, filters, search, modal, favourites, mobile nav
├── menu-data.js         ★ The file to edit: brand, theme, menu, hours, location, socials
├── README.md
├── qa-screenshots/      Screenshots + results.json from the browser test run
└── assets/
    ├── images/          Optimised WebP photos (NAME-800.webp, NAME-1600.webp)
    │   ├── credits.js   Photographer + Unsplash/Pexels ID for each image (shown in the footer)
    │   └── CREDITS.md   Licence notes and sources
    ├── icons/favicon.svg
    └── fonts/           Empty. Fonts load from Google Fonts (see below)
```

## Customising for a real café

Almost everything is in **`menu-data.js`**.

| What | Where in `menu-data.js` |
|---|---|
| Café name, subtitle, tagline, hero line, story text | `brand` |
| Logo image | `brand.logo` (e.g. `"assets/icons/logo.svg"`). Leave empty to use the text wordmark |
| Theme colours | `theme`. These override the CSS variables in `styles.css` |
| Currency | `currency.prefix` (e.g. `"RM"`, `"$"`), `currency.decimals` |
| Categories | `categories`. Each `id` must match the items' `category` |
| Menu items | `items`: name, price, description, notes, badge (`"BESTSELLER"` / `"NEW"` / `null`), availability label, image |
| Hot / iced | `items[].serve`: drinks only, `["hot"]`, `["iced"]` or `["hot", "iced"]`. Leave it out for food. It drives the Hot / Iced tags on photos, the modal label and the Hot / Iced filter |
| Customer favourites | Automatic: items with `badge: "BESTSELLER"` (up to 4, excluding the featured item) are listed under the Featured special |
| Featured special | `featuredItemId`. Its "View details" button opens that item |
| Location + map | `location`. The **Open in Maps** button appears only when both `address` and an `https://` `mapUrl` are set |
| Opening hours | `hours.label` and `hours.rows` |
| Social links | `social`. A link appears only when its `url` starts with `https://`; the whole block stays hidden until one does |

### Adding or replacing a product photo

1. Prepare the photo in two widths: **800px** and **1600px** wide, WebP, roughly 60–75% quality. Use a photo at least 1600px wide; don't upscale a small one.
2. Save them as `assets/images/my-drink-800.webp` and `assets/images/my-drink-1600.webp`.
3. In `menu-data.js`, set the item's `image: "my-drink"` and write a meaningful `alt` text.
4. In `assets/images/credits.js`, add an entry with the 1600px file's `w` and `h`. The site uses these to pick a sharp size for cropped frames. For your own photos, `id`, `by` and `user` can be left as empty strings, and the footer credit list skips entries without an Unsplash `id`.
5. Use `image: null` to show the styled "Photo coming soon" placeholder.

Cards are cropped to 4:5 (portrait). Portrait or square photos give the best results.

### Fonts

The site loads Cormorant Garamond, DM Sans and Noto Sans JP from Google Fonts. To self-host them, place the font files in `assets/fonts/`, add `@font-face` rules at the top of `styles.css`, and remove the Google Fonts `<link>` in `index.html`.

### Japanese accents

Used sparingly, each with its meaning:

- 木漏れ日 (*komorebi*): sunlight filtering through leaves. This is the origin of the name. Shown in the hero.
- お品書き (*oshinagaki*): menu. Used on the menu section label.
- 一服 (*ippuku*): a short pause for a cup of tea. Used in Our Story.

## Features

- Built for QR-code visitors on phones: the "Explore our menu" button is in the first screen, and the category bar sticks under the header while browsing. Tapping a category deep in the list jumps back to the top of the results
- Category filter (All / Matcha / Coffee / Tea / Pastries / Desserts), scrollable chips on mobile
- Hot / Iced: every drink shows a tag on its photo, and a Hot / Iced filter appears whenever the chosen category has drinks
- Search-as-you-type over name, description, ingredients, category and hot/iced (e.g. "oat", "nuts", "iced matcha"). It is case- and accent-insensitive, matches all words, and combines with the other filters. It has a clear button, Escape to clear, and an empty state
- Product detail dialog with a large image, notes, price and availability. It closes with the close button, Escape or a click outside. Focus is trapped and restored, and the background doesn't scroll
- Favourites (heart on each card and in the dialog). They are saved to `localStorage`, and the header heart shows the saved items. If storage is blocked, favourites still work for the visit and a note explains they won't be kept
- Mobile navigation: opaque full-screen panel, Escape closes, background scroll locked
- Entrance and scroll-reveal animations, all disabled under `prefers-reduced-motion`
- Lazy-loaded responsive images (`srcset`) with crop-aware `sizes` to keep photos sharp

## Publishing on GitHub Pages

All paths are relative, so the site works at a repository subpath such as `https://USERNAME.github.io/komore-cafe/`. In the repository go to **Settings → Pages → Deploy from a branch → `main` / root**. The empty `.nojekyll` file tells Pages to serve the files as they are.

## Not included (by design)

No ordering, checkout, payments, admin dashboard or customer data collection.
