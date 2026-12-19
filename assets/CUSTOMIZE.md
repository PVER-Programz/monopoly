# Nerd-Level Customisation & Theme Modding Guide

Everything that gives **Monsoon Millionaires** its personality lives inside this `assets/` directory. You can transform the entire game into **Cyberpunk 2099**, **Hogwarts**, **Tokyo Drift**, **Space Colony**, or **Your Hometown** without touching a single line of core game logic in `js/`.

> **Works offline!** Assets use standard `.js` config modules (loaded via `<script src="assets/...">`), `.css`, and `.svg`, so double-clicking `index.html` works with zero CORS errors or build steps.

---

## Directory Map

| File | What you can customise |
| --- | --- |
| `assets/theme.js` | Game title, subtitle, tagline, currency symbol/locale, starting cash, Pass GO bonus, jail fine, color palette, typography, deck labels, quick rules, and button copy. |
| `assets/properties/places.js` | All **40 board stops** (indices `0–39`, clockwise from bottom-right). Place names, short board labels, regions/states, colour group names & hex colours, prices, 6-tier rent ladders, icons, descriptions, and optional custom `image` paths. |
| `assets/tokens/characters.js` | **Playable characters** selectable in the lobby. Character names, taglines, emoji/glyph icon, colour/accent gradients, CPU names, and optional custom `image` paths. |
| `assets/cards/decks.js` | **Chance** and **Community Chest** decks. Titles, rarity badges, icons, descriptions, and game effects (`money`, `collect`, `payEach`, `move`, `steps`, `jail`, `repairs`, `bailCard`). |
| `assets/board/board-theme.css` | Tabletop backdrop gradients, wood/brass board frame, dashed inner inlay, corner rivets, and center felt surface. |
| `assets/board/center-emblem.svg` | Decorative artwork rendered behind the title in the center of the board. Replace with any SVG! |
| `assets/board/hero-skyline.svg` | Full-bleed illustration on the start/setup screen. Replace with any SVG/PNG! |
| `assets/sounds/sound-pack.js` | Procedural Web Audio synth sound effects (frequencies, durations, waveforms) — OR set `file: 'assets/sounds/my-sfx.mp3'` to use real audio files! |

---

## Fast Workflow: Live Theme Lab

1. Open the game and click the **Theme Lab** (`🎨`) button in the top bar.
2. Click **Export Theme JSON** to download your entire current theme (`theme`, `places`, `characters`, `cards`) as one clean JSON file.
3. Edit it in your editor (swap names, colours, currency, cards, etc.).
4. Click **Import Theme JSON** to preview it live right in the browser!
5. When you love it, copy your changes into `assets/` to make them permanent for everyone.

---

## Recipe: Making a New Theme (Example: "Neon Kyoto")

1. **`assets/theme.js`**
   - Set `brand.title: 'NEON'`, `brand.titleAccent: 'KYOTO'`.
   - Set `economy.currencySymbol: '¥'`, `startingCash: 150000`, `passGoBonus: 20000`.
   - Change `palette.tableBg: '#0b0b1d'`, `tableGlow: '#2b1854'`, `boardFrame: '#16162e'`, `boardFrameTrim: '#00f0ff'`, `primary: '#ff2e93'`.
2. **`assets/properties/places.js`**
   - Rename each of the 40 stops to Kyoto/Tokyo districts and update each group's `color` hex and `groupName`.
   - Keep `type: 'go'` at index `0`, `jail` at `10`, `free` at `20`, and `gojail` at `30`.
3. **`assets/tokens/characters.js`**
   - Replace Tiger/Peacock/Lotus/Elephant with Kitsune, Mech, Ramen Cart, Bullet Train, etc.
4. **`assets/cards/decks.js`**
   - Write themed events using any supported effect (`money`, `move`, `steps`, `collect`, `payEach`, `jail`, `repairs`, `bailCard`).
5. **`assets/board/`**
   - Drop in your own `center-emblem.svg` and `hero-skyline.svg` (or change the paths in `theme.artwork`).
   - Tweak `board-theme.css` for neon borders, dark tiles, or custom CSS textures.

---

## Security & Validation Rules (for Imported Themes)

To keep the game safe when sharing/importing theme JSON files:
- Maximum JSON import size: **512 KB**.
- Colours must be valid CSS hex (`#rgb`, `#rrggbb`, `#rrggbbaa`) or `rgb()/rgba()`.
- Asset `image` / `file` paths must be relative inside `assets/` (no `../`, no `http://`, no `javascript:` URLs).
- Text is always rendered via safe DOM APIs (`textContent`), never injected as raw HTML.
