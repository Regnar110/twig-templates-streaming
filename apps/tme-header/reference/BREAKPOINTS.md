# TME header breakpoints (extracted from tme.eu/pl via Playwright)

| Viewport | Header height | Stats bar | Top utility bar | Search | Nav menu | Logo size |
|----------|---------------|-----------|-----------------|--------|----------|-----------|
| ≤600px | 140px | hidden | flex | block | hidden | 100×85, offset left |
| 601–767px | ~140px (jak mobile) | hidden | flex | block | hidden | jak mobile |
| 768–1279px | 65px | hidden | flex | block | hidden | 75×65 |
| ≥1280px | 215px | block (38px) | grid | block | flex | 160×139, overlap nav |

## Layout notes (desktop ≥1280)

- Kontener: `max-width 1280px`, margin `0 70px`, padding `0 10px`
- Logo: biały box 160×139, `border-radius 5px`, overlap na niebieską nav (`padding-left nav: 220px`)
- Search: border `2px #cd0004`, radius `5px`, height `45px`, przycisk `45px` szeroki
- Nav: tło `#183884`, wysokość `45px`, pozycje wyśrodkowane w obszarze po logo

## Screenshots

Referencyjne screenshoty nagłówka: `reference/screenshots/{width}px.png`

Ekstrakcja: `node scripts/extract-breakpoints.mjs`
