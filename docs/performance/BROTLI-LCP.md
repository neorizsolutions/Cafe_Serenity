# Brotli follow-up — improved LCP, target still unmet

17 December 2026. All work is local. Nothing was committed, pushed or deployed.

**The 1.53s target remains unresolved.** On the same local production server and mobile Lighthouse profile, median LCP improved from **2.410s to 2.262s** (148ms / 6.1%). Median performance changed from 98 to 99. The retained fix reduces competing JavaScript/CSS transfer; it does not restore the historical baseline.

[Local production preview](http://127.0.0.1:3000/) · [Menu](http://127.0.0.1:3000/cafe-menu) · [Machine-readable results](brotli-results.json) · [Previous investigation](MOBILE-FOLLOWUP.md)

## Retained change

`scripts/precompress-assets.mjs` generates lossless Brotli sidecars for the 25 production JS/CSS files under `.next/static`. It runs after `npm run build` and before `npm start`, reusing existing sidecars only after verifying that they decode to the current source bytes. No new package dependency is required.

Production-only Next headers and `beforeFiles` rewrites serve those sidecars at the **same fingerprinted URLs** when the client accepts Brotli. JavaScript/CSS MIME types, immutable caching and `Vary: Accept-Encoding` are preserved. Clients that reject Brotli, including `br;q=0`, retain Next's normal gzip/identity delivery. Development chunks bypass the rewrite because they are generated on demand.

No website component, artwork, image dimensions, image encoding, font, animation formula, scene timing, loading trigger or interaction was changed in this follow-up. The experimental renderer rewrite was reverted byte-for-byte. All originals and the existing footer/food advance loader remain intact.

## Three final Lighthouse mobile audits

Lighthouse 13.8.0, Chrome 159, Windows, production `next start` at port 3000, HTTP/1.1, 412 × 823, DPR 1.75, default simulated 4× CPU / 150ms RTT / approximately 1.6Mbps. Storage resets on every navigation. Final audits ran sequentially after functional checks stopped, on the rebuilt and restarted production server. All runs are retained.

| Series | Run | Performance | LCP | TBT | CLS | Reports |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| Before, previous stable build | 1 | 96 | 2.410s | 149.5ms | 0 | [HTML](current-final-1.html) / [JSON](current-final-1.json) |
| Before | 2 | 98 | 2.335s | 34.5ms | 0 | [HTML](current-final-2.html) / [JSON](current-final-2.json) |
| Before | 3 | 98 | 2.410s | 32.5ms | 0 | [HTML](current-final-3.html) / [JSON](current-final-3.json) |
| **Before median** | | **98** | **2.410s** | **34.5ms** | **0** | |
| Final, Brotli delivery | 1 | 97 | 2.340s | 131.9ms | 0 | [HTML](brotli-final-1.html) / [JSON](brotli-final-1.json) |
| Final | 2 | 99 | 2.262s | 26.0ms | 0 | [HTML](brotli-final-2.html) / [JSON](brotli-final-2.json) |
| Final | 3 | 99 | 2.261s | 24.5ms | 0 | [HTML](brotli-final-3.html) / [JSON](brotli-final-3.json) |
| **Final median** | | **99** | **2.262s** | **26.0ms** | **0** | |

All three final accessibility, best-practices and SEO scores are 100. Audited transfer decreased from 668,098 to 636,140 bytes: **31,958 bytes / 4.8%**. CPU benchmark values were 2407.5, 2276 and 2623.5, versus 2056.5, 2547.5 and 2594 before. Host variability still limits conclusions from three runs; no field or deployed-site improvement is claimed. No live-site requests or audits were needed in this follow-up.

Reproduce with `npm run build`, `npm start`, then `node scripts/performance/audit-mobile.mjs comparison http://127.0.0.1:3000/ 3`. Optional tooling is installed separately in `.perf-tools`: `npm install --prefix .perf-tools --no-save lighthouse@13.8.0 chrome-launcher@1.2.3 playwright@1.66.0`. `CHROME_PATH` overrides the default Windows Chrome path. The driver fails with a nonzero exit status on an audit exception.

## Actual bottleneck and applied throttling

The LCP element remains the opening Vada, using the unchanged 76,148-byte, 288px lossless WebP. Three pieces reuse one image request. The request still shares limited bandwidth with the initial framework, font and stylesheet transfers.

Separate cold-cache **applied-throttle** runs used 412 × 823 / DPR 1.75, 4× CPU, 150ms latency and 200,000 bytes/s download. These are actual browser timing observations, distinct from Lighthouse's simulated headline metric.

| Series | LCP runs | Median LCP | Median TTFB | Load delay | Image request duration | Render delay |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Before | 2.164 / 2.180 / 2.200s | 2.180s | 151.8ms | 63.5ms | 1941.7ms | 19.6ms |
| Brotli | 2.104 / 2.092 / 2.088s | 2.092s | 151.6ms | 55.9ms | 1864.2ms | 14.2ms |

Phase medians are independent. Request duration includes browser scheduling and network wait through `responseEnd`; render delay is final LCP minus that response end. Decode work remains approximately 1ms. The retained change provides an 88ms / 4.0% median applied-throttle improvement, but leaves substantial transfer contention. It is not evidence that decoding, hydration deferral or an animation timer was the primary problem.

[Applied-throttle timing and waterfall evidence](brotli-http1-timing.json) · [Before](current-after-timing.json)

## Experiments that were rejected

- A compact scroll-value renderer removed about 19KB from the audited transfer, but its exploratory direct-server LCP was 2.345s. It did not restore the target and added rendering maintenance risk. It was fully reverted; the existing Framer Motion renderer remains. [Exploratory audit](renderer-probe-1.json).
- Pixel-identical alternative encodings were not smaller: the AVIF candidate was 85,766 bytes and truecolor PNG was 100,221 bytes. WebP encoder settings did not beat the existing 76,148-byte image. No codec replacement, quantization or resized artwork was retained.
- HTTP/2/Brotli was tested because saved live audit evidence uses `h2`, whereas bare local `next start` uses HTTP/1.1. The compact-renderer diagnostic simulated 1.428 / 1.426 / 1.426s LCP. The unchanged app also simulated 1.449 / 1.434 / 1.433s over HTTP/2. These are **different-transport diagnostics**, not comparable restoration of the original local benchmark. The initial unchanged-app diagnostic also overlapped motion capture and is not a final controlled performance series.
- Crucially, the unchanged-app HTTP/2 proxy's applied-throttle LCP was **2.468 / 2.452 / 2.452s**, worse than direct HTTP/1.1. That invalidates claiming an experience fix from the attractive simulated HTTP/2 score. The proxy and its package command were removed, and its local server was stopped. No certificate was installed in an OS trust store. [Applied HTTP/2 evidence](transport-h2-timing.json) · [Simulated diagnostic](h2-starting-app-2.json).

Earlier rejected critical-CSS extraction, font subsetting, inline hero images, delayed framework bootstrap, deferred essential interaction and image-quality reductions were not retained or reintroduced.

## Verification

- Final production build, lint, both image verification checks and all four existing menu tests pass. Two new asset-delivery checks verify all 25 Brotli files against their exact decoded JS/CSS bytes, plus Brotli/gzip/identity negotiation, `q=0`, correct MIME types, `Vary` and immutable caching. The development rewrite guard was checked independently.
- The full browser suite passes on the direct production preview at 390px and 1440px, covering all six public pages and both design previews, search/empty/reset, four filters, all eight portion selectors, all 23 image viewers with close/Escape, body scroll restoration, navigation, FAQs, contact destinations, legacy redirects and 404 behavior. Additional public-page overflow checks pass at 320, 360, 768 and 1024px. Reduced-motion scene controls pass.
- All six public routes passed cold-cache throttled scrolling: **113 samples, zero blank visible images, broken images, console errors, layout shifts or horizontal overflow**. Final images were explicitly awaited and decoded after scrolling. A preview can still appear while full-quality artwork downloads.
- Desktop and mobile opening screenshots are pixel-identical to the preceding stable version. Testing uses Chrome emulation, not physical iOS/Safari hardware.

[Functional results](brotli-functional-verification.json) · [Cold-scroll results](brotli-cold-scroll.json) · [Pixel comparison](brotli-visual-comparison.json)

| View | Before | After |
| --- | --- | --- |
| Mobile | [Before](current-after-mobile.png) | [After](brotli-http1-mobile.png) |
| Desktop | [Before](current-after-desktop.png) | [After](brotli-http1-desktop.png) |

Additional final route and viewer screenshots use the `brotli-verified-*` prefix in this directory.

## Remaining limit

The final comparable local median is still **732ms above 1.53s**. The historical target used a 27,872-byte runtime lossy hero; the required current image is lossless. That cost is real, but does not establish that the target is impossible.

Further progress needs a substantially smaller initial runtime/stylesheet transfer or measured network prioritization that improves actual paints. The small renderer experiment was insufficient; merely changing transport to improve Lighthouse's simulated model was rejected. Any larger runtime change needs equivalent interaction and animation verification. There is no verified safe change from this investigation that closes the remaining gap.

**This is a measured partial improvement, not completion of the requested LCP target. All changes remain local and publication is unapproved.**
