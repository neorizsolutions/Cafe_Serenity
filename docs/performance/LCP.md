# LCP follow-up — regression remains partially unresolved

[Latest live/local measurements and verified footer loading correction](MOBILE-FOLLOWUP.md). The measurements below are historical.

[See the final readiness check and three new mobile audits](READINESS.md).

Everything remains local. No commit, push or deployment was performed.

**The regression is not fully fixed.** The latest three-run mobile median LCP is 2.34s, compared with 2.48s at the start of this follow-up and 1.53s before the earlier lossless-image changes. The retained changes reduce image waste and hidden startup work, but do not restore the original LCP baseline.

[Production preview](http://127.0.0.1:3000/) · [Previous performance review](REPORT.md)

## Latest production-build audits

Lighthouse 13.8.0, Chrome 159, mobile 412 × 823, DPR 1.75, default simulated throttling (4× CPU slowdown and approximately 1.6 Mbps). Three fresh runs, with no functional browser tests running concurrently.

| Run | Performance | LCP | Blocking time | CLS | Report |
| --- | ---: | ---: | ---: | ---: | --- |
| 1 | 94 | 2.42s | 220.5ms | 0 | [HTML](lcp-after-1.html) · [JSON](lcp-after-1.json) |
| 2 | 97 | 2.34s | 131.4ms | 0 | [HTML](lcp-after-2.html) · [JSON](lcp-after-2.json) |
| 3 | 95 | 2.27s | 214.0ms | 0 | [HTML](lcp-after-3.html) · [JSON](lcp-after-3.json) |

Median performance: 95/100. Median LCP: 2.34s. Median blocking time: 214.0ms. Median CLS: 0. Audited transfer: 652 KiB.

Accessibility, best practices and SEO each scored 100 in all three latest runs. The host CPU benchmark varied from 1224.5 to 1417.5, compared with 1899–2640 in the previous three-run report. Blocking-time and performance-score comparisons therefore have additional host-speed variability. These results do not demonstrate an overall performance win, and no live-site improvement is claimed.

## Retained changes and quality checks

- Added a 288px responsive lossless WebP choice between 256px and 320px. At the audited viewport, the Vada occupies 163.141 CSS pixels × 1.75 DPR = 285.497 physical pixels. The selected 288px source meets that resolution without upscaling. Its file is 76,148 bytes versus 93,214 bytes for the previous 320px choice. Existing larger variants remain available for larger or denser displays.
- Expanded decoded-pixel verification to cover both 288px and 320px variants. The exports match the resized source's visible RGB pixels and alpha exactly; the original source hashes are unchanged. All 479 variants retain lossless encoding, original aspect ratios and no upscaling.
- Warm Chaaya's responsive image files in detached image objects after the hero paints, using Next's getImageProps so the warmed sizes match the rendered scene. The hidden motion, SVG and filter tree now mounts only as scrolling approaches the scene. Scroll timing, reverse behavior and reduced-motion controls are retained.
- Font preload, CSS placement, shadow placement and the original animation feature loading were restored after experimental alternatives did not provide a safe improvement. No codec replacement, quantization, lossy re-encoding, design change or delayed/hid LCP element was retained.

[Image-density check](lcp-image-density.json) · [Smoke-test evidence](lcp-smoke.json) · [Machine-readable medians](lcp-median.json)

## Validation

Production build, lint and image integrity/pixel checks passed. Desktop and mobile screenshots were captured, with no browser page errors. The opening hero screenshots at 390 × 844 and 1440 × 1000 remain pixel-identical to the starting lossless version. The follow-up smoke test checks cold-cache mobile scrolling, hero hold/reverse behavior, internal destinations/anchors, no-JavaScript image fallback and caching.

| View | Before | After |
| --- | --- | --- |
| Phone hero | [Before](lcp-before-mobile-hero.png) | [After](lcp-after-mobile-hero.png) |
| Desktop hero | [Before](lcp-before-desktop-hero.png) | [After](lcp-after-desktop-hero.png) |
| Phone Chaaya | [Before](lcp-before-mobile-tea.png) | [After](lcp-after-mobile-tea.png) |
| Desktop Biriyani | [Before](lcp-before-desktop-biriyani.png) | [After](lcp-after-desktop-biriyani.png) |

## Remaining issue

The full-quality hero transfer still competes with the initial framework, font and stylesheet requests over the throttled connection. LCP remains above the original baseline. Further changes and measurements are required before this task can be called fully resolved. Initial-load alternatives tested during this follow-up increased HTML/CSS transfer, introduced layout shifts, or increased blocking time; those changes were reverted. The final image quality and design were kept intact rather than claiming an unproven fix.
