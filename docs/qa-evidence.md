# QA Evidence — TTFB streaming demo

**Date:** 2026-06-26  
**Result:** PASS

## Environment

- Docker Compose: PHP 8.3-FPM, nginx 1.27, Node SSR :3001
- `CATALOG_DELAY_MS=2000`, `CATALOG_PRODUCT_COUNT=800`

## measure-ttfb.ps1 output

| App | TTFB (ms) | Total (ms) | Body delayed (ms) | First chunk header | First chunk footer |
|-----|-----------|------------|-------------------|--------------------|--------------------|
| blocking | 3640 | 3687 | 47 | yes | no |
| streaming | 1234 | 3671 | 2437 | yes | yes |

## Interpretation

- **Blocking:** TTFB ≈ total time — cała strona (header, React SSR, footer) czeka na pełny render.
- **Streaming:** TTFB ~1.2s (layout shell), pełna strona ~3.7s — body z opóźnieniem ~2.4s po pierwszym chunku.
- Pierwszy chunk streaming zawiera `<header>` i `<footer>` przed body katalogu.

## Commands

```powershell
docker compose up -d
cd shared/react-catalog && npm run build
.\scripts\measure-ttfb.ps1
```

## Manual verification

- http://localhost:8080/catalog — badge „blocking”
- http://localhost:8081/catalog — badge „streaming”, placeholder „Ładowanie katalogu…” znika po body
- DevTools Network: streaming pokazuje wcześniejszy pierwszy chunk response
