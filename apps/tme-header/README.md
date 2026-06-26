# TME Header — Next.js 16.2

Rekreacja nagłówka [tme.eu/pl](https://www.tme.eu/pl/) z ekstrakcją tokenów, assetów SVG i layoutu przez Playwright.

## Uruchomienie

```powershell
cd apps/tme-header
npm install
npm run dev
```

→ http://localhost:3000

## Ekstrakcja referencji (z żywej strony TME)

```powershell
npm run extract:reference   # screenshoty + breakpoint-report.json
node scripts/extract-reference.mjs
node scripts/extract-sprite-symbols.mjs
```

Pliki: `reference/`, `src/data/tme-sprites.json`, `public/assets/`

## QA wizualne

```powershell
npm run build
npm run visual:report   # layout metrics PASS + raport pixel diff
```

- **Layout metrics** (`tests/header-layout.spec.ts`): wysokości nagłówka 140 / 65 / 215 px — **PASS** (zgodne z tme.eu)
- **Pixel diff** (`reference/QA-VISUAL-REPORT.md`): struktura i wymiary OK; różnice pikselowe ~81% desktop (fonty, antyaliasing, subpixel) — wymaga dalszego tuningu CSS

## Breakpointy

Zobacz [reference/BREAKPOINTS.md](reference/BREAKPOINTS.md).

| Zakres | Wysokość | Układ |
|--------|----------|-------|
| ≤767px | 140px | logo + menu/koszyk + search |
| 768–1279px | 65px | logo + search + panel boczny |
| ≥1280px | 215px | stats + utility + logo overlap + nav |

## Struktura

```
reference/           — screenshoty tme.eu, tokeny, QA raport
src/components/header/
  header.css         — pixel-critical CSS per breakpoint
  SpriteDefs.tsx     — SVG sprite z tme.eu
  TmeIcon.tsx
  StatsBar, ContactStrip, MainHeader, MobileSidePanel, NavBar
tests/
  header-layout.spec.ts
  header-visual-report.spec.ts
```
