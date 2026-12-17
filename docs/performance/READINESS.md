# Local readiness check — LCP remains unresolved

[Latest Brotli/LCP follow-up and three new mobile audits](BROTLI-LCP.md). The target remains unresolved.

[Latest follow-up: current live/local audits and footer loading fix](MOBILE-FOLLOWUP.md). The LCP release criterion remains unresolved; the measurements below are historical.

**Not ready for release on the requested performance criterion.** This investigation did not find a safe fix that restores the original 1.53s mobile LCP baseline while retaining the current lossless image quality and design. No deployment, push or commit was performed.

[Local production preview](http://127.0.0.1:3000/) · [Earlier measurements](REPORT.md) · [Previous LCP follow-up](LCP.md)

## Three final Lighthouse mobile audits

Lighthouse 13.8.0, headless Chrome 159, production build served by next start, 412 × 823 mobile viewport, DPR 1.75, default simulated 4× CPU and approximately 1.6 Mbps profile. Runs were sequential after browser functional checks finished.

| Run | Performance /100 | LCP | Blocking time | CLS | Full report |
| --- | ---: | ---: | ---: | ---: | --- |
| 1 | 75 | 2.42s | 1001.0ms | 0 | [HTML](readiness-mobile-1.html) · [JSON](readiness-mobile-1.json) |
| 2 | 95 | 2.34s | 192.4ms | 0 | [HTML](readiness-mobile-2.html) · [JSON](readiness-mobile-2.json) |
| 3 | 98 | 2.26s | 71.5ms | 0 | [HTML](readiness-mobile-3.html) · [JSON](readiness-mobile-3.json) |

Median LCP is **2.34s**, compared with 2.34s at the start of this investigation and 1.53s in the original pre-lossless optimization baseline. Median performance is **95/100**, median blocking time is 192.4ms, and CLS remains 0. The initial transfer is 652 KiB. Accessibility, best practices and SEO each scored 100 in all three runs.

CPU benchmark values were 1343.5, 1381.5, 1514.5. The first run had substantially more blocking time, and is included without replacement. These local laboratory measurements are not live-site field data. No live-site after result is available because deployment was not authorized.

[Machine-readable final results](readiness-results.json)

## Investigation and disposition

Tested deferred animation islands, narrower client manifests, deferred framework hydration, critical-CSS extraction, a glyph-preserving font subset, synchronous image decoding and an exact-byte inline mobile image candidate. Also measured a diagnostic-only page with framework JavaScript removed. None demonstrated restoration of the original LCP baseline while preserving all required behavior and appearance.

The framework-free diagnostic was not a valid release candidate: interactive functionality was deliberately disabled to measure the network/rendering floor. Its compressed diagnostic run measured 1.89s LCP. That single result identifies remaining image/font/style transfer costs; it does not establish that the requested target is impossible.

The inline image candidates increased document-transfer/parsing costs. CSS/font variants either did not improve LCP sufficiently or introduced a layout shift. Deferred-animation variants did not restore the target and added behavioral complexity. **All experiments were reverted.** The stable implementation from the previous LCP follow-up was rebuilt. No experimental package, postbuild HTML mutation, delayed framework bootstrap, font substitution or image-quality reduction remains in the project.

[Diagnostic results](diagnostic-results.json) list the exploratory single runs separately from the three final release-readiness audits. Exploratory scores have host-load variability and are not presented as evidence of a successful fix.

The remaining hero request is a 76,148-byte lossless WebP at the audited 288px choice, whereas the original audit used a 27,872-byte runtime lossy image. Initial font, stylesheet and framework resources also share the throttled connection. This cost remains unresolved; the report does not claim it has been fixed by changing image priority alone.

## Final verification

- Production build and lint passed.
- Both lossless image checks and all four existing menu collection/artwork tests passed. Original files and source hashes remain unchanged.
- Re-ran all public pages and both design previews at phone and desktop widths. No failed images, browser console errors or horizontal overflow were observed.
- Search, empty/reset results, four category filters, all eight portion selectors, all 23 image viewers, native dialog close/Escape behavior, navigation and FAQ expansion passed on both devices.
- Additional overflow checks at 320, 360, 768 and 1024px, reduced-motion scene controls and eight legacy redirects passed.
- The cold-cache throttled mobile scroll check found no visible images lacking either decoded artwork or an image preview. Hold/reverse hero behavior, internal anchors, no-JavaScript menu images, immutable image caching and the 404 response passed.
- Fresh opening screenshots at 390 × 844 and 1440 × 1000 remain pixel-identical to the prior lossless implementation.

[Functional verification](final-functional-verification.json) · [Throttled scroll and navigation](final-lcp-smoke.json) · [Screenshot comparison](final-visual-check.json)

| View | Before investigation | Final stable version |
| --- | --- | --- |
| Mobile hero | [Before](lcp-before-mobile-hero.png) | [Final](lcp-after-mobile-hero.png) |
| Desktop hero | [Before](lcp-before-desktop-hero.png) | [Final](lcp-after-desktop-hero.png) |

The site is functionally verified, but the requested LCP-regression fix is incomplete. Publication remains unapproved and is not recommended on the basis of this investigation.
