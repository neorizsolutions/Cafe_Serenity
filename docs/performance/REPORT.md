# Café Serenity — local performance review

[Latest follow-up: current live/local audits, footer loading fix and unresolved LCP target](MOBILE-FOLLOWUP.md). The measurements below are historical.

[See the final readiness check and three new mobile audits](READINESS.md).

[See the latest LCP follow-up and its three mobile audits](LCP.md). The review below records the first optimization round.

Changes are local. Nothing has been committed, pushed or deployed. The live website is unchanged.

[Open the production preview](http://127.0.0.1:3000/) · [Menu](http://127.0.0.1:3000/cafe-menu)

Measured on 17 December 2026 (Asia/Kolkata). The starting local build included the earlier eager-loading changes in this chat. The live deployment differs from that local baseline, so live and local columns are independent measurements.

## Measurements

Three Lighthouse mobile navigation runs per environment, using Lighthouse 13.8.0 and headless Chrome 159 on Windows. The default simulated mobile profile uses a 412 × 823 viewport, 1.75 device scale, 4× CPU slowdown, 150 ms RTT and about 1.6 Mbps throughput. Browser storage is reset for each run. All values below are independent medians. Audits run sequentially against production builds, outside the functional test runs.

| Environment | Performance /100 | FCP | LCP | Speed Index | Blocking time | CLS | Audited transfer |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Live site, unchanged | 99 | 0.96 s | 1.92 s | 1.60 s | 45.5 ms | 0 | 954 KiB |
| Local before | 99 | 0.91 s | 1.53 s | 1.46 s | 65.5 ms | 0 | 1217 KiB |
| Local after | 98 | 0.91 s | 2.48 s | 0.91 s | 56.5 ms | 0 | 669 KiB |

Audited transfer decreased by **45.0%** locally. Median Speed Index improved from 1.46s to 0.91s and blocking time fell from 65.5ms to 56.5ms. Median LCP increased from 1.53s to 2.48s, and performance changed from 99 to 98; this is a measured regression, not an across-the-board speed improvement. The required lossless hero export is 93,214 bytes at the audited size, compared with 27,872 bytes for the previous runtime lossy image. The audited transfer includes the next Chaaya scene warmed after the opening hero paints and excludes food images deferred until scrolling approaches them. Lossless artwork retains more detail than the former runtime lossy encodes, so individual photographic files can be larger even when total initial transfer falls.

| Environment | Accessibility /100 | Best practices /100 | SEO /100 |
| --- | ---: | ---: | ---: |
| live-before | 100 | 100 | 100 |
| local-before | 100 | 96 | 100 |
| local-after | 100 | 96 | 100 |

| Run | Performance /100 | LCP | Blocking time | Full report |
| --- | ---: | ---: | ---: | --- |
| live-before, run 1 | 90 | 2.82 s | 45.5 ms | [HTML](live-before-1.html) · [JSON](live-before-1.json) |
| live-before, run 2 | 100 | 1.19 s | 28.5 ms | [HTML](live-before-2.html) · [JSON](live-before-2.json) |
| live-before, run 3 | 99 | 1.92 s | 58.0 ms | [HTML](live-before-3.html) · [JSON](live-before-3.json) |
| local-before, run 1 | 99 | 1.53 s | 110.0 ms | [HTML](local-before-1.html) · [JSON](local-before-1.json) |
| local-before, run 2 | 100 | 1.51 s | 46.5 ms | [HTML](local-before-2.html) · [JSON](local-before-2.json) |
| local-before, run 3 | 91 | 3.42 s | 65.5 ms | [HTML](local-before-3.html) · [JSON](local-before-3.json) |
| local-after, run 1 | 97 | 2.56 s | 56.5 ms | [HTML](local-after-1.html) · [JSON](local-after-1.json) |
| local-after, run 2 | 98 | 2.48 s | 38.5 ms | [HTML](local-after-2.html) · [JSON](local-after-2.json) |
| local-after, run 3 | 98 | 2.48 s | 59.5 ms | [HTML](local-after-3.html) · [JSON](local-after-3.json) |

These are lab results from this machine, not field Core Web Vitals or a claim about a deployed update. There is no live-site after measurement because publication was not authorized.

## Causes confirmed before changes

- The shared logo downloaded a 401,756-byte, 2172 × 724 PNG for a roughly 170–220px slot. Lighthouse identified it as the largest avoidable image waste. The responsive logo preserves the original crop and appearance at appropriate resolutions.
- The starting local homepage eagerly rendered all 26 food image elements, including hidden animation scenes and distant sections. Live network inspection also found below-the-fold breakfast and menu artwork arriving during page load.
- Browser-native lazy loading alone still requested distant images during verification. Applying lossless encoding without controlling those requests increased transfer, so that intermediate approach was rejected.
- A global full-height spinner wrapped every route in a loading boundary. Disabling JavaScript exposed the actual pre-rendered page inside a hidden streaming container while the spinner remained visible. Static pages now render directly; the original spinner is retained as a reusable component.
- Several animation image size hints exceeded their actual slots. Breakfast animation changed left, top and width while scrolling; the back-to-top control queried hero geometry on every scroll event.
- Geist was already self-hosted with Latin preload, swap and adjusted fallback metrics. The existing fonts and their appearance were retained. Public routes already had code splitting, and no desktop-only pointer interaction code was found in those routes.

## Changes

- Generated 441 responsive WebP files using lossless encoding, retaining transparency, dimensions and original source hashes. Exports preserve aspect ratios and never upscale. All PNG and WebP originals remain untouched. Re-run with npm run images:generate; unchanged exports are reused.
- Prioritized the opening Vada, warmed Chaaya after the first image paints, and started Biriyani during the tea scene. Existing scroll timing, reverse behavior and reduced-motion controls remain intact.
- Added one shared IntersectionObserver with a 2,000px advance zone for other food images. Above-the-fold menu cards load immediately. Tiny inline image previews cover slow downloads until the full-quality image decodes. A no-JavaScript image fallback is included.
- Kept existing dimensions and reserved image boxes. Replaced the breakfast box animation with equivalent centre-preserving transforms, and replaced repeated scroll geometry reads with an observer and one scheduled update per frame.
- Used the smaller Motion feature bundle, excluding drag, pan and layout features. The food manifest and previews are separate from the shared logo loader so About, Contact, Food Guide and FAQ do not load that food data.
- Added one-year immutable caching only for versioned responsive image URLs. Live HTML retained revalidation, and existing fingerprinted fonts and bundles already used immutable caching. [Live header evidence](live-inspection.json) and [local cache checks](final-smoke.json) are saved.

## Verification

- Production build and lint passed. Two new image checks passed, including decoded visible-pixel/alpha comparisons for representative artwork and dimension/encoding/source-integrity checks across every export. The four existing menu collection and artwork tests passed.
- Public routes /, /cafe-menu, /about, /contact, /blog and /faq, plus both design previews, passed desktop and phone checks. Additional overflow checks covered 320, 360, 768 and 1024px widths; the main runs used 390 and 1440px widths.
- Menu search, empty results/reset, all four filters, all eight Half/Full selectors and all 23 image viewers passed on both desktop and mobile. Viewers were closed using both their button and Escape; body scroll was restored.
- Header navigation, FAQ expansion, internal link destinations and anchors, phone/WhatsApp/direction link values, eight legacy redirects and the 404 response passed.
- No browser console errors, failed image requests or horizontal overflow were observed in the functional runs. Scrolling through each route completed every image request.
- A cold-cache mobile scroll check used 390 × 844, device scale 2, 4× CPU slowdown, 150 ms latency and 200,000 bytes/second download. Scrolling in 300px steps every 600ms found no visible images without either decoded artwork or an inline preview. Some sharp artwork necessarily finishes downloading after its preview appears on that connection.
- Hero hold/reverse checks, all three reduced-motion scene controls and the menu no-JavaScript fallback passed. Sampled hero text and background regions were compared for visual consistency. No CSS palette, typography, copy or final layout changes were made.

[Functional evidence](functional-verification.json) · [Throttled scroll, navigation and cache evidence](final-smoke.json) · [Machine-readable medians](median-results.json)

## Before-and-after screenshots

| View | Before | After |
| --- | --- | --- |
| Mobile hero | [Before](before-mobile-hero.png) | [After](after-mobile-hero.png) |
| Mobile Chaaya | [Before](before-mobile-tea.png) | [After](after-mobile-tea.png) |
| Mobile Biriyani | [Before](before-mobile-biriyani.png) | [After](after-mobile-biriyani.png) |
| Mobile menu | [Before](before-mobile-menu.png) | [After](after-mobile-menu.png) |
| Desktop hero | [Before](before-desktop-hero.png) | [After](after-desktop-hero.png) |
| Desktop Chaaya | [Before](before-desktop-tea.png) | [After](after-desktop-tea.png) |
| Desktop Biriyani | [Before](before-desktop-biriyani.png) | [After](after-desktop-biriyani.png) |
| Desktop menu | [Before](before-desktop-menu.png) | [After](after-desktop-menu.png) |

Additional final screenshots for every tested page and the image viewer use the verified-mobile-* and verified-desktop-* filenames in this folder. The final breakfast assembly has [phone](after-mobile-breakfast.png) and [desktop](after-desktop-breakfast.png) screenshots.

## Remaining limits

Initial script transfer in run 2 increased from 222,759 to 232,633 bytes. The smaller animation feature bundle removes unnecessary interaction features, while the new inline preview data adds bytes. This is a net JavaScript transfer increase of about 9.6 KiB, alongside lower measured blocking time.

Lossless photographic derivatives require more bandwidth and storage than lossy files. The generated set occupies about 115.4 MiB in addition to the preserved originals. Slow connections or sudden jumps down the page can show previews while the sharp images arrive. Keep this quality/size tradeoff in mind when reviewing the measurements.

The final audit retains these diagnostics:

- Displays images with incorrect aspect ratio (image-aspect-ratio).
- Reduce unused CSS: Est savings of 10 KiB (unused-css-rules).
- Reduce unused JavaScript: Est savings of 26 KiB (unused-javascript).
- Improve image delivery: Est savings of 238 KiB (image-delivery-insight).
- Legacy JavaScript: Est savings of 14 KiB (legacy-javascript-insight).
- Render-blocking requests: Est savings of 280 ms (render-blocking-insight).

The empty Chaaya image retains its existing small aspect adjustment to align with the full glass artwork, if flagged in the audit. Framework compatibility code and remaining unused global styles have not been stripped. Testing used emulated desktop/mobile Chrome, not physical iOS/Safari devices. Production cache behavior and real-user performance will need verification after an approved deployment.
