# Problem TTFB w e-commerce Symfony + Twig + React SSR — i jak z niego wyjść

> Dokumentacja techniczna demo **twig-templates-streaming**  
> Przygotowane przez: **`/software-architect`** (analiza problemu) + **`/backend-architect`** (rozwiązanie)  
> Weryfikacja metryk: **`/evidence-collector`** → [qa-evidence.md](./qa-evidence.md)

---

## 1. Streszczenie

Duży sklep internetowy na stacku **PHP 8 + Symfony + Twig + React SSR (react-limenius / Vite)** cierpiał na słabe **Core Web Vitals**, szczególnie **Time to First Byte (TTFB)**.

Przyczyna: szablon `base.html.twig` składa stronę z bloków `header`, `body`, `footer`, ale **Symfony wysyła odpowiedź dopiero po pełnym wyrenderowaniu całego dokumentu**. Blok `body` — z ciężkimi danymi katalogu i synchronicznym React SSR — **blokuje** nagłówek i stopkę, mimo że same w sobie renderują się szybko.

**Rozwiązanie:** strumieniowanie odpowiedzi HTTP — najpierw layout (header + footer), potem wolne body w tym samym połączeniu.

| | blocking (problem) | streaming (rozwiązanie) |
|---|---|---|
| URL demo | http://localhost:8080/catalog | http://localhost:8081/catalog |
| TTFB (QA) | **3640 ms** | **1234 ms** |
| Pełna strona | 3687 ms | 3671 ms |
| Layout w 1. chunku | tylko header | **header + footer** |

---

## 2. Kontekst produkcyjny

### Stack

- **Backend:** PHP 8, Symfony, Twig
- **Frontend:** React, bundlowany Vite
- **SSR:** react-limenius (`ServerReactRenderer` / Node.js) — synchroniczne renderowanie komponentów w bloku Twig
- **Szablon:** jeden `base.html.twig` z blokami layoutu

### Objaw biznesowy

- Wysoki **TTFB** w PageSpeed / CrUX
- Użytkownik widzi pustą kartę przeglądarki przez kilka sekund
- Nawigacja, logo, stopka prawne — gotowe w kodzie w <50 ms — **nie docierają do klienta**, dopóki nie skończy się katalog produktów + React SSR

---

## 3. Anatomia problemu

### 3.1 Jak wygląda typowy flow (blocking)

```
Kontroler
  └─ pobierz ciężkie dane katalogu (API/DB)     ~2 s
  └─ return $this->render('catalog/index.twig')
       └─ Twig: base.html.twig
            ├─ block header    (~5 ms)   ← gotowy, ale czeka
            ├─ block body
            │    └─ react_catalog(props)  (~1–2 s SSR + duży JSON)
            └─ block footer    (~5 ms)   ← gotowy, ale czeka
  └─ Symfony wysyła CAŁY HTML naraz
       └─ TTFB ≈ suma wszystkich faz
```

### 3.2 Dlaczego header/footer nie „leci wcześniej”

1. **`$this->render()`** buduje pełny string HTML w pamięci (lub buforze wyjściowym) przed wysłaniem odpowiedzi.
2. **Twig** renderuje bloki sekwencyjnie w jednym przebiegu — nawet jeśli header jest szybki, **nic nie jest `flush()`-owane** do klienta.
3. **React SSR w `body`** jest synchroniczny — PHP czeka na odpowiedź z Node (limenius), zanim przejdzie dalej.
4. **Warstwy buforujące** (PHP `output_buffering`, nginx `fastcgi_buffering`, proxy CDN) potrafią dodatkowo opóźnić pierwszy bajt.

### 3.3 Implementacja problemu w demo

Aplikacja **`apps/blocking`** odwzorowuje ten wzorzec:

- [`apps/blocking/src/Controller/CatalogController.php`](../apps/blocking/src/Controller/CatalogController.php) — `getHeavyCatalog()` + `$this->render()`
- [`apps/blocking/templates/catalog/index.html.twig`](../apps/blocking/templates/catalog/index.html.twig) — extends `base.html.twig`, React w bloku `body`
- [`apps/blocking/templates/base.html.twig`](../apps/blocking/templates/base.html.twig) — klasyczna kolejność: header → body → footer

Symulacja opóźnienia: `CatalogDataProvider` + env `CATALOG_DELAY_MS=2000` (800 produktów).

---

## 4. Rozwiązanie: strumieniowanie warstwy Twig

### 4.1 Idea

Zamiast jednego `render()`, używamy **`StreamedResponse`** i **dwóch faz renderowania**:

| Faza | Co wysyłamy | Czas |
|------|-------------|------|
| **1 — layout shell** | `<head>`, header, footer, placeholder body | ~setki ms |
| **flush + padding 4 KB** | pokonanie progów bufora FPM/nginx | natychmiast |
| **2 — body** | fetch danych + React SSR + `<main>` + skrypty | ~2+ s |

To nadal **jeden request HTTP** i **jeden dokument HTML** — tylko dostarczany w chunkach.

### 4.2 Diagram przepływu (streaming)

```
StreamedResponse callback
  │
  ├─ FAZA 1: streaming_shell.html.twig
  │     ├─ <header> …
  │     ├─ <footer> …
  │     └─ {% flush %}
  ├─ echo 4096 spacji + flush()     ← pierwszy bajt trafia do klienta
  │
  ├─ FAZA 2: getHeavyCatalog()      ← dopiero teraz wolne dane
  ├─ react_catalog(props)           ← React SSR
  └─ streaming_body.html.twig
        ├─ <main> …
        └─ zamknięcie </body></html>
```

### 4.3 Kolejność wire vs wizualna

Wymaganie biznesowe demo: **header + footer razem (layout), potem body**.

Na **wire** (kolejność bajtów HTTP): `header → footer → body`  
Wizualnie (dzięki CSS flex `order`): `header → body → footer`

```css
/* apps/streaming/public/css/demo.css */
body.stream-layout { display: flex; flex-direction: column; min-height: 100vh; }
.stream-layout .site-header { order: 1; }
.stream-layout .site-main   { order: 2; flex: 1; }
.stream-layout .site-footer { order: 3; }
```

> **Uwaga produkcyjna:** footer przed body w wire order to kompromis demo. W produkcji często wystarczy: header → skeleton main → body → footer (naturalna kolejność HTML).

### 4.4 Kluczowe pliki rozwiązania

| Plik | Rola |
|------|------|
| [`apps/streaming/src/Controller/CatalogController.php`](../apps/streaming/src/Controller/CatalogController.php) | `StreamedResponse`, dwie fazy, `flush()` |
| [`apps/streaming/templates/catalog/streaming_shell.html.twig`](../apps/streaming/templates/catalog/streaming_shell.html.twig) | Layout bez ciężkich danych + `{% flush %}` |
| [`apps/streaming/templates/catalog/streaming_body.html.twig`](../apps/streaming/templates/catalog/streaming_body.html.twig) | React SSR + zamknięcie dokumentu |
| [`docker/nginx/default.conf`](../docker/nginx/default.conf) | `fastcgi_buffering off`, `proxy_buffering off` |
| [`docker/php/zz-streaming.ini`](../docker/php/zz-streaming.ini) | `output_buffering=Off` |

### 4.5 API Twig 3.18+

Zamiast `$twig->display()` (buforuje cały szablon), używamy:

```php
foreach ($this->twig->load('catalog/streaming_shell.html.twig')->stream($context) as $chunk) {
    echo $chunk;
}
```

Tag `{% flush %}` w szablonie wymusza wysyłkę chunka w miejscu podziału.

---

## 5. React SSR w tym demo

### Wzorzec limenius bez pełnego bundle

Produkcja używa **react-limenius** + **Vite**. W demo:

- [`shared/react-catalog/`](../shared/react-catalog/) — komponent `Catalog`, build Vite (client + SSR)
- **Node SSR server** (`:3001`) — odpowiednik `ServerReactRenderer`
- [`ReactSsrRenderer`](../apps/streaming/src/Service/ReactSsrRenderer.php) — HTTP POST z propsami, zwrot HTML
- [`AppExtension`](../apps/streaming/src/Twig/AppExtension.php) — funkcja Twig `react_catalog()`

### Co świadomie NIE streamujemy

**React 18 Streaming SSR** (`renderToPipeableStream`) — react-limenius tego nie wspiera. W demo (i typowej migracji produkcyjnej) streamujemy **warstwę Twig**, a React SSR w body pozostaje synchroniczny. To i tak daje duży zysk TTFB, bo layout trafia wcześniej.

---

## 6. Dowody — że rozwiązanie działa

### Metryki QA ([`docs/qa-evidence.md`](./qa-evidence.md))

```
blocking:  TTFB 3640 ms | total 3687 ms | gap body 47 ms
streaming: TTFB 1234 ms | total 3671 ms | gap body 2437 ms
```

**Interpretacja:**

- **blocking:** TTFB ≈ total → użytkownik czeka na całość
- **streaming:** TTFB o **~2.4 s wcześniej** niż pełna strona → layout widoczny / parsowalny wcześniej
- Pierwszy chunk streaming zawiera `<header>` **i** `<footer>`

### Jak zmierzyć lokalnie

```powershell
docker compose up -d
cd shared/react-catalog && npm run build
.\scripts\measure-ttfb.ps1
```

Endpointy diagnostyczne: `/debug/timing` (JSON + nagłówek `Server-Timing`).

---

## 7. Wdrożenie w produkcji — checklist

### Kod aplikacji

- [ ] Identyfikacja tras z ciężkim `body` (katalog, PDP, koszyk)
- [ ] Podział szablonu na **shell** (layout) i **body** (dane + React)
- [ ] Zamiana `render()` na `StreamedResponse` + `twig->load()->stream()`
- [ ] `{% flush %}` w shellu + `flush()` w PHP po paddingu 4 KB
- [ ] Nagłówek `X-Accel-Buffering: no`

### Infrastruktura

- [ ] nginx: `fastcgi_buffering off`, `fastcgi_request_buffering off`
- [ ] PHP-FPM: `output_buffering = Off`
- [ ] CDN / reverse proxy: wyłączenie buforowania dla HTML (lub reguła per-route)
- [ ] Brak `Content-Length` na strumieniowanych odpowiedziach (chunked transfer)

### UX

- [ ] Placeholder / skeleton w `<main>` do momentu body
- [ ] CSS flex `order` jeśli wire order ≠ wizualny
- [ ] Test hydration React po dołączeniu body

---

## 8. Ograniczenia i trade-offy

| Ograniczenie | Opis |
|--------------|------|
| Brak React 18 stream SSR | Body nadal blokuje się wewnętrznie na SSR — poprawiamy TTFB layoutu, nie time-to-hydration |
| Złożoność szablonów | Dwa partialne szablony zamiast jednego `extends base` |
| Buforowanie CDN | Wymaga świadomej konfiguracji; cache HTML może łamać streaming |
| SEO / a11y | Wire order footer→body w demo; w produkcji rozważ naturalną kolejność |
| Dev vs prod TTFB | W dev Symfony/Twig compile dodaje ~1 s; w prod z cache znacznie szybciej |

---

## 9. Powiązane dokumenty

| Dokument | Zawartość |
|----------|-----------|
| [README.md](../README.md) | Szybki start, uruchomienie demo |
| [adr-001-twig-streaming.md](./adr-001-twig-streaming.md) | Krótka decyzja architektoniczna (ADR) |
| [qa-evidence.md](./qa-evidence.md) | PASS/FAIL z pomiarami TTFB |

---

## 10. Mapowanie demo → produkcja

| Demo | Produkcja |
|------|-----------|
| `apps/blocking` | Obecny `base.html.twig` + `$this->render()` |
| `apps/streaming` | Docelowy wzorzec z `StreamedResponse` |
| `CatalogDataProvider` + `CATALOG_DELAY_MS` | Wolne zapytania API/DB do katalogu |
| `ReactSsrRenderer` + Node :3001 | limenius `ServerReactRenderer` + Vite SSR bundle |
| `react_catalog()` w Twig | `react_component()` / tag limenius |
| `:8080` / `:8081` | Ta sama aplikacja — feature flag lub stopniowa migracja tras |

---

*Ostatnia aktualizacja: 2026-06-26 — pipeline `/orchestrator`, faza dokumentacji po implementacji demo.*
