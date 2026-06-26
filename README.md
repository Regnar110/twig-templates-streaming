# Twig Templates Streaming Demo

Dwie aplikacje Symfony 7 + Twig + React SSR (Vite + Node renderer) demonstrujące problem **TTFB** w e-commerce i jego rozwiązanie przez **strumieniowanie odpowiedzi HTTP**.

| Aplikacja | URL | Opis |
|-----------|-----|------|
| **blocking** | http://localhost:8080/catalog | Klasyczny `render()` — cały HTML czeka na React SSR w body |
| **streaming** | http://localhost:8081/catalog | `StreamedResponse` — layout (header+footer) leci pierwszy, body później |
| **tme-header** | http://localhost:3000 | Next.js 16.2 — rekreacja nagłówka z tme.eu |

## Wymagania

- Docker + Docker Compose
- Node.js 20+ (do buildu React lokalnie)

## Szybki start

```powershell
# 1. Zbuduj React (client + SSR bundle + serwer Node)
cd shared/react-catalog
npm install
npm run build

# 2. Uruchom stack
cd ../..
docker compose build
docker compose run --rm php composer install -d /app/apps/blocking
docker compose run --rm php composer install -d /app/apps/streaming
docker compose up
```

## Demo TTFB

```powershell
.\scripts\measure-ttfb.ps1
```

Oczekiwane wyniki (przy `CATALOG_DELAY_MS=2000`):

| Metryka | blocking | streaming |
|---------|----------|-----------|
| TTFB | ~2000+ ms | ~50–300 ms |
| Pierwszy chunk | pusty do końca | zawiera `<header` i `<footer` |

## Architektura

```
shared/react-catalog/   → React Catalog + Vite + Node SSR (:3001)
apps/blocking/          → Symfony, port 8080 (problem)
apps/streaming/         → Symfony, port 8081 (rozwiązanie)
apps/tme-header/        → Next.js 16.2, port 3000 (nagłówek TME)
```

### Problem (blocking)

`base.html.twig` renderuje bloki sekwencyjnie: header → body (React SSR + 800 produktów) → footer.
Symfony wysyła odpowiedź dopiero po pełnym renderze → **nagłówek i stopka nie trafiają wcześniej do klienta**.

### Rozwiązanie (streaming)

1. `StreamedResponse` wysyła `streaming_shell.html.twig` (header + footer + placeholder body)
2. `flush()` — pierwszy chunk trafia do przeglądarki
3. Pobranie ciężkich danych + React SSR
4. `streaming_body.html.twig` — reszta HTML w tym samym połączeniu

CSS `flex order` zapewnia wizualną kolejność header → body → footer mimo wire order header → footer → body.

## Konfiguracja

Zmienne w `.env` obu aplikacji:

- `CATALOG_DELAY_MS=2000` — symulacja wolnego API/DB
- `CATALOG_PRODUCT_COUNT=800` — liczba produktów
- `SSR_SERVER_URL=http://node-ssr:3001/render` — Node SSR (jak limenius ServerReactRenderer)

## Endpointy diagnostyczne

- `GET /debug/timing` — JSON z czasami faz + nagłówek `Server-Timing`
- Nagłówek `X-Demo-Mode: blocking|streaming`

## Powiązana dokumentacja

- **[Problem i rozwiązanie (TTFB / streaming Twig)](docs/problem-i-rozwiazanie.md)** — pełny opis problemu produkcyjnego i ścieżki wyjścia
- [ADR-001: Twig streaming](docs/adr-001-twig-streaming.md)
- [QA Evidence](docs/qa-evidence.md)

## Uwagi produkcyjne

- Wyłącz buforowanie nginx (`proxy_buffering off`, `X-Accel-Buffering: no`)
- react-limenius nie wspiera React 18 Streaming SSR — demo streamuje warstwę Twig, co odzwierciedla realny fix w dużym e-commerce
- Integracja SSR używa Node HTTP renderer (wzorowany na `ServerReactRenderer`) z bundlem Vite
