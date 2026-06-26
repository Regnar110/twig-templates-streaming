# ADR-001: Twig layout streaming vs blocking render

## Status

Accepted — demo implementation 2026-06-26

## Context

E-commerce `base.html.twig` renders `header`, `body` (React SSR + heavy catalog data), `footer` sequentially.
Symfony buffers the full HTML response — header/footer cannot reach the client until body completes, hurting TTFB.

## Decision

1. **Blocking app** — standard `$this->render()` with extends `base.html.twig`; data fetched in controller before render.
2. **Streaming app** — `StreamedResponse` with two phases:
   - Phase 1: `streaming_shell.html.twig` (header + footer) + 4KB padding + `flush()`
   - Phase 2: fetch catalog data + React SSR via Node (`ReactSsrRenderer`) + `streaming_body.html.twig`
3. **Wire order** header → footer → body; **visual order** via CSS flex `order` on `.stream-layout`.
4. **SSR** — Vite client bundle + Node HTTP renderer (pattern equivalent to limenius `ServerReactRenderer`).

## Consequences

- Requires nginx `fastcgi_buffering off`, `X-Accel-Buffering: no`, PHP `output_buffering=Off`.
- Footer-before-body in wire order is demo-only; production may prefer header → skeleton → body → footer.
- React 18 pipeable stream SSR is out of scope; Twig layer streaming matches production stack constraints.
