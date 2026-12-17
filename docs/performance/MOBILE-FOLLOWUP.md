# Mobile loading follow-up — footer fixed, LCP target unresolved

[Latest follow-up: Brotli improves comparable local LCP to 2.26s; the 1.53s target remains unresolved](BROTLI-LCP.md).

Measured 17 December 2026. All changes remain local; nothing was committed, pushed or deployed.

**The remaining blank footer logo is fixed. The requested 1.53s local LCP target is not restored.** Fresh local median LCP is 2.410s versus 2.412s before this task: effectively unchanged. The current live deployment is measured separately below.

[Local production preview](http://127.0.0.1:3000/) · [Menu](http://127.0.0.1:3000/cafe-menu) · [Machine-readable results](current-results.json)

## Comparable Lighthouse runs

Lighthouse 13.8.0, headless Chrome 159 on Windows, mobile 412 × 823, DPR 1.75, default **simulated** throttling: 4× CPU, 150ms RTT, approximately 1.6Mbps. Browser storage resets each navigation. All nine audits ran sequentially, with functional checks and applied-throttle traces stopped. Both local sets used `next build` + `next start`, with a server restart after rebuilding. The unchanged starting checkout was clean.

Every run is retained, including the slower first runs. Scores and metric medians are calculated independently. These are laboratory results, not field Core Web Vitals.

| Environment | Run | Performance | LCP | TBT | CLS | Full reports |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| Live, current deployed site | 1 | 91 | 2.383s | 118.0ms | 0 | [HTML](current-live-1.html) / [JSON](current-live-1.json) |
| Live | 2 | 99 | 1.798s | 39.5ms | 0 | [HTML](current-live-2.html) / [JSON](current-live-2.json) |
| Live | 3 | 100 | 1.520s | 62.0ms | 0 | [HTML](current-live-3.html) / [JSON](current-live-3.json) |
| **Live median** | | **99** | **1.798s** | **62.0ms** | **0** | |
| Local production baseline | 1 | 98 | 2.421s | 57.5ms | 0 | [HTML](current-baseline-1.html) / [JSON](current-baseline-1.json) |
| Local baseline | 2 | 99 | 2.263s | 44.5ms | 0 | [HTML](current-baseline-2.html) / [JSON](current-baseline-2.json) |
| Local baseline | 3 | 98 | 2.412s | 30.0ms | 0 | [HTML](current-baseline-3.html) / [JSON](current-baseline-3.json) |
| **Local baseline median** | | **98** | **2.412s** | **44.5ms** | **0** | |
| Local final production build | 1 | 96 | 2.410s | 149.5ms | 0 | [HTML](current-final-1.html) / [JSON](current-final-1.json) |
| Local final | 2 | 98 | 2.335s | 34.5ms | 0 | [HTML](current-final-2.html) / [JSON](current-final-2.json) |
| Local final | 3 | 98 | 2.410s | 32.5ms | 0 | [HTML](current-final-3.html) / [JSON](current-final-3.json) |
| **Local final median** | | **98** | **2.410s** | **34.5ms** | **0** | |

Accessibility, best practices and SEO each scored 100 in every run. Local baseline CPU benchmarks were 2488, 2454.5 and 2599; final benchmarks were 2056.5, 2547.5 and 2594. The first final run had higher blocking time and remains included. The historical 95 score used a slower host; the fresh 98 score does not establish a gain from these changes.

Median audited transfer: live 672,230 bytes; local baseline 668,027; local final 668,098. Total local transfer is effectively unchanged. Lighthouse script-transfer medians fell by only 501 bytes after accounting for the new logo loading code. There is no meaningful overall payload or LCP improvement to claim.

## Actual LCP and phase measurements

The LCP element is the opening Vada image, selected from `/images/responsive/hero-circle-vada-698f32a7a18d/288.webp`, rendered inside `[data-vada="0"]`. Three Vada pieces reuse the same request. At the audited size the image slot is about 163 CSS pixels; rotation expands its bounding rectangle without scaling its texture. The 288px source remains lossless, 76,148 bytes, with unchanged source artwork.

Lighthouse's phase insight describes its **observed unthrottled trace**, not its simulated headline LCP. Adding those phases and comparing them with the simulated number would be misleading. To measure the slow connection directly, three additional cold-cache runs per local version used CDP **applied** throttling: 150ms latency, 200,000 bytes/s download, 93,000 bytes/s upload, 4× CPU, 412 × 823 / DPR 1.75. These results are a separate series, not replacements for the Lighthouse runs.

| Applied local series | LCP runs | Median TTFB | Median resource load delay | Median download | Median render delay |
| --- | --- | ---: | ---: | ---: | ---: |
| Before | 2.196 / 2.168 / 2.176s | 151.7ms | 54.6ms | 1958.6ms | 11.4ms |
| Final | 2.164 / 2.180 / 2.200s | 151.8ms | 63.5ms | 1941.7ms | 19.6ms |

Independent phase medians need not sum to the median LCP. Resource load delay is resource `startTime` minus navigation `responseStart`; download includes scheduling/network wait through `responseEnd`. Render delay is the final LCP timestamp minus the image's `responseEnd`.

[Before resource timings, LCP entries and decode events](current-before-timing.json) · [Final timing evidence](current-after-timing.json)

For completeness, the live Lighthouse observed traces have the following breakdowns. They reflect real network variability and are distinct from the simulated live scores above.

| Live run | Observed LCP | TTFB | Load delay | Download | Render delay |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 | 4310ms | 3267ms | 328ms | 696ms | 19ms |
| 2 | 1357ms | 47ms | 42ms | 959ms | 309ms |
| 3 | 352ms | 103ms | 27ms | 76ms | 145ms |

The first live TTFB warrants infrastructure investigation; these client traces cannot identify an origin/CDN/TLS cause. No live fix or live after result is claimed.

## Waterfall, decoding, fonts and animation

The first applied baseline run shows why decode/hydration scheduling changes did not resolve the regression:

| Resource | Start → finish after navigation | Encoded/transfer evidence |
| --- | --- | --- |
| Preloaded Geist Latin | 202 → 1063ms | 29,588 transferred bytes |
| Header logo | 204 → 699ms | 12,200 transferred bytes |
| LCP Vada | 205 → 2183ms | 76,448 transferred bytes including overhead |
| Main stylesheet | 206 → 938ms | 22,119 transferred bytes |
| Scene stylesheet | 207 → 480ms | 4,147 transferred bytes |
| Initial JavaScript group | 208 → 2396ms | 219,862 encoded bytes for script-initiated entries |
| Additional font subset | 1269 → 1987ms | 16,840 transferred bytes |
| Chaaya warming requests | From 2871ms | Both begin after LCP |

The opening image paints at 2196ms, about 13ms after its response ends, before the last initial JavaScript response completes. Image decode events are approximately 1ms or less in the captured runs. Font loading and CSS contribute network contention, but finish before this image; they are not a hidden multi-second post-download render gate. Chaaya warming is not stealing bandwidth from this applied-throttle LCP.

The opening Vada has a static scroll-zero pose. It does not wait for a timer-driven entrance animation. Scroll hold/reverse and reduced-motion scene selection passed after the changes. The remaining dominant cost under applied throttling is the image response sharing the connection with initial assets, not decoding or a deliberate animation delay.

## Retained fixes and rejected experiment

- A strict cold-cache menu scroll discovered two blank samples of the **footer logo** at scroll positions 12,600px and 12,900px. Unlike food artwork, it used native lazy loading alone. [Failure evidence](current-cold-scroll-before.json).
- Extracted the existing shared 2,000px observer into `src/lib/use-ahead-image.ts` and reused it for the footer wordmark. A tiny lossless inline preview covers download delays. Header loading, original artwork, responsive URLs, dimensions and caching remain intact. The generator now includes the logo preview in its small independent manifest; informational routes still avoid importing the food manifest. The no-JavaScript footer removes the preview background and retains native lazy loading.
- Switched homepage motion from `domAnimation` to the installed `domMin` bundle. This removes unused hover/tap/focus gesture feature code while retaining the renderer and animation support. No scene timing, controls or animations were removed. React's delegated pointer events remain; their presence is not evidence of an active desktop pointer animation.
- Tested explicit Next Image `preload` instead of eager/high-priority loading. It measured 2.429s LCP, score 98, with no demonstrated improvement. Inspection confirmed React already emitted an early image preload. Reverted the experiment. [Exploratory report](preload-experiment-1.html) / [JSON](preload-experiment-1.json).

Before coding, reviewed [REPORT](REPORT.md), [LCP](LCP.md), [READINESS](READINESS.md), diagnostic results and the installed Next Image/Link guides. Critical-CSS extraction, font subsetting, deferred hydration/animation islands, inline hero images, synchronous decoding, shadow changes and reduced-quality encodes were not repeated. Existing rejected experiments remain rejected.

## Verification and screenshots

- Production build, lint, both lossless image checks and all four existing menu tests pass. Originals, hashes, lossless encoding and decoded-pixel comparisons remain intact. Node's existing module-type warning in the menu tests is unchanged.
- Fresh functional checks cover all six public pages and both design previews at 390px and 1440px, plus all public routes at 320, 360, 768 and 1024px. Navigation, search, empty/reset results, four filters, all eight portion groups, all 23 image viewers, close/Escape, scroll restoration, contact destinations, FAQs, redirects and 404 behavior pass.
- Cold-cache applied-throttle scrolling covers all six public routes: **113 samples, zero blank visible images, broken images, console errors, layout shifts or horizontal overflow**. Full images are explicitly awaited and decoded after scrolling; samples during scrolling still use the original strict 300px / 600ms cadence. A preview can be visible while sharp artwork is downloading. The initial test's `networkidle` wait did not reliably await late observer-started requests; an explicit final decode wait was added without relaxing blank-image assertions.
- Hero hold/reverse, all reduced-motion scene controls, no-JavaScript menu/footer images, internal anchors and immutable image caching pass. Screenshots were reviewed for text/image clipping; opening desktop and mobile screenshots are pixel-identical to this task's baseline.

[Functional results](current-functional-verification.json) · [All-route cold scrolling](current-cold-scroll.json) · [Hero, anchors, cache and no-JS checks](current-scroll-smoke.json) · [Pixel comparison](current-visual-comparison.json)

| View | Before this task | Final local build |
| --- | --- | --- |
| Mobile, 412 × 823 / DPR 1.75 | [Before](current-before-mobile.png) | [After](current-after-mobile.png) |
| Desktop, 1440 × 1000 | [Before](current-before-desktop.png) | [After](current-after-desktop.png) |
| Menu | | [Mobile](current-verified-mobile-cafe-menu.png) / [Desktop](current-verified-desktop-cafe-menu.png) |
| Image viewer | | [Mobile](current-verified-mobile-image-viewer.png) / [Desktop](current-verified-desktop-image-viewer.png) |

The other fresh page screenshots use `current-verified-mobile-*` and `current-verified-desktop-*` in this directory. Testing uses Chrome desktop/mobile emulation, not physical iOS/Safari hardware.

The cold-scroll regression check is retained at `scripts/performance/cold-scroll.mjs`. With the production preview running, execute `node scripts/performance/cold-scroll.mjs`. It uses the existing optional `.perf-tools` Playwright installation; on a fresh checkout install it with `npm install --prefix .perf-tools --no-save playwright@1.66.0`. Chrome defaults to the Windows installation path; `CHROME_PATH` can override it. Local audit/timing harnesses remain in `.perf-tools/audit.mjs` and `.perf-tools/measure-current.mjs`.

## Remaining options

The 1.53s historical baseline used a 27,872-byte runtime lossy hero; the required current lossless image is 76,148 bytes. That explains part of the extra transfer, but does not prove the target impossible. Current measurements do not justify claiming a fix or weakening image quality.

Further work should isolate transport contention using the identical production build behind a local HTTP/2/Brotli proxy, reported as a separate diagnostic rather than replacing the comparable `next start` baseline. Production's variable initial TTFB also needs infrastructure evidence. Route-specific unused CSS removal and package-level elimination of unused JavaScript could reduce competing bytes while preserving behavior; these require coverage and visual verification. They are different from postponing essential bootstrap or the rejected critical-CSS experiments, and no predicted gain is claimed.

**The loading correction is verified. Release readiness on the requested LCP criterion remains unresolved. Publication still requires explicit approval.**
