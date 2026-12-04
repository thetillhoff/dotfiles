# Performance & Core Web Vitals

Perceived speed is a UX property, not just an engineering one - a slow interface
reads as broken (SKILL.md section 5) and users leave. Optimize against the metrics users feel,
not synthetic scores. Verify the premise before optimizing: measure the real
bottleneck (a trace, a Lighthouse/WebPageTest run) before assuming one.

Targets: the "good" thresholds of [Core Web Vitals](https://web.dev/articles/vitals)
(LCP, INP, CLS).

## LCP - make the important thing paint fast

- **Never lazy-load the LCP image** (see web-implementation.md). Mark it eager +
  `fetchpriority="high"`; `preload` it if the URL is known at request time.
- **Eliminate render-blocking resources.** Inline critical CSS; defer the rest.
  `<script>` at end of body or `defer`/`type=module`; `async` only for
  independent scripts.
- **TTFB first** - a slow server or redirect chain caps LCP no matter what the
  front end does. Cache, CDN, avoid redirect hops.
- **Unhashed assets need `Cache-Control: no-cache`** (the browser revalidates by
  ETag, a 304 costs one tiny request). Without a header the browser reuses a
  file by heuristic, so a visitor gets the old `app.js` with the new `i18n.js`
  and sees raw text keys such as `ocr.cover`. A CDN invalidation does not clear
  browser caches. Long `immutable` caching is for content-hashed file names only.
- Serve modern image formats at the right size (AVIF/WebP, `srcset`).

## CLS - reserve space for everything that arrives late

- **Every image/video/iframe/ad slot has reserved dimensions** - `width`+`height`
  attributes or `aspect-ratio`. The single biggest CLS source.
- **Fonts**: use `font-display: swap` (or `optional`) to avoid invisible text,
  and set `size-adjust` / `ascent-override` on the `@font-face` so the fallback
  metrics match the web font - otherwise the swap itself shifts layout. `preload`
  the critical font.
- Don't inject content above existing content (cookie bars, "you have 1 new…"
  banners) without reserving its space; insert at the top only in already-empty
  reserved regions.
- Animate only `transform`/`opacity` (compositor-only) - never animate layout
  properties (`top`, `height`, `margin`) which reflow and can shift neighbors.

## INP - keep the main thread free

- **Break up long tasks** (> 50 ms). Chunk work, `requestIdleCallback`, or move
  heavy compute to a Web Worker so input can be handled between chunks.
- **Debounce/throttle** high-frequency handlers (input, scroll, resize, pointer);
  guard non-trivial DOM writes behind `requestAnimationFrame` (one paint/frame).
- Give instant visual acknowledgment on click (SKILL.md section 5) even if the result is async -
  optimistic UI beats a frozen frame.
- Ship less JS: hydration and large re-renders are the usual INP culprits.
  Server-rendered HTML + light enhancement (htmx) sidesteps most of this.

## Perceived performance

- **Optimistic UI** - show the result of the action at once, and roll back
  visibly on failure.
- Skeletons and spinners: `design-patterns.md`. Progress of long jobs:
  `operator-ui.md`.

## Budgets

Set a budget and hold the line - performance regresses silently. A rough
starting point for a content/app page: JS ≤ ~150-200 KB gzipped, total ≤ ~1 MB,
LCP image appropriately sized (not a 4000px hero scaled to 800px). Enforce in CI
(Lighthouse CI, bundle-size checks) - a budget nobody measures is a wish.
