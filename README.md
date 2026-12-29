# Café Serenity

Café Serenity serves regional biriyani, Kerala snacks, sweets and chaaya in Kakkanad, Kochi. The site helps guests browse the menu and plan a visit. It uses the Next.js 16.2.10 App Router, React 19, TypeScript, Framer Motion, CSS Modules and Tailwind 4.

## Start here for every task

Read this README and [AGENTS.md](AGENTS.md) first. Use the map below to open only files relevant to the requested change and their direct dependencies. Check `git status --short` before editing and consult the relevant installed Next.js guide under `node_modules/next/dist/docs/` before writing code. Update this README when a change makes its project context stale. Keep work local unless asked to commit, push or deploy.

## Run locally

```powershell
npm ci
npm run dev
```

Open [the local site](http://127.0.0.1:3000/). For a production preview, run `npm run build` followed by `npm start`. Restart the production server after rebuilding.

## Project map

| Area | Where to look |
| --- | --- |
| Home `/` | `src/app/page.tsx` composes the hero, early-morning breakfast story, menu highlights with Biriyani portions, and a visit section with directions, contact links and FAQs. |
| Home sections | `EarlyMorningStory.tsx` and its CSS module own the breakfast story and its reversible scroll assembly. Its five independently generated transparent food layers are the `generated-*.webp` files in `public/images/cutouts/breakfast-assembly/`. `RestaurantExtras.tsx` owns the menu section and the homepage visit section. `FeaturedFoodCards.tsx` and its CSS module own the scroll-linked collection cards, with a three-layer Biriyani assembly and priced Savouries and Sweets menu previews. All are under `src/components/home/`. |
| Café menu `/cafe-menu` | `src/app/cafe-menu/page.tsx` and `src/components/cafe-menu/`. Search, collection filters, Half/Full prices and the larger image viewer are already implemented. |
| About and Contact | `/about` and `/contact` use `AboutSection.tsx` and `ContactSection.tsx`. The homepage has its own visit section. |
| Food Guide and FAQ | `/blog` is the food guide. `/faq` uses `src/data/faqs.ts`, which also feeds the homepage preview. |
| Shared layout and styles | `src/app/layout.tsx`, `src/components/layout/`, and `globals.css`, `cafe-refinement.css`, `brand-theme.css`, `dark-theme.css`, and `editorial.css` in `src/app/`. |
| Redirects and image config | `next.config.ts`. Preserve legacy redirects and the archived healthy-meals code, prototypes, and original media. |

## Approved hero

`src/components/home/Hero.tsx` renders the shared `CircleHero` under `src/components/home/food-hero/`. The same component appears on `/design-preview`. The sequence is Vada disassembly, Chaaya pouring, then Kerala biriyani assembly. Motion tracks the scroll position, holds when scrolling stops and reverses when scrolling upward. Reduced-motion users get static scene controls. The live layers use transparent WebP exports under `public/images/motion-study/`. The original PNGs and WebPs are retained. The opening Vada loads eagerly at high priority; Chaaya image files warm after the opening image paints, without mounting its hidden animation/SVG tree; the scene mounts as scrolling approaches it and Biriyani warms during the tea scene. Reduced-motion controls load the selected scene immediately. Tiny inline previews cover download delays without changing the final artwork. Homepage breakfast, menu previews and menu cards share an advance loader that starts requests 2,000px before the viewport, with native lazy loading as the no-JavaScript fallback. The first three menu cards load eagerly.

For below-hero work, preserve the hero artwork, copy, semantic H1, mobile sizing, header height and matching backgrounds. The back-to-top control stays hidden while the hero is visible.

## Menu, café details and artwork

- Menu facts, prices and image paths come from `src/data/cafe-menu/items.ts`. Presentation collections come from `src/data/cafe-menu/collections.ts`. Biriyani costs ₹90 Half and ₹150 Full. Most snacks and sweets cost ₹12, with Egg Puffs at ₹15. Both biriyani portions use the same Full image.
- Contact and navigation constants live in `src/constants/index.ts`. The café is near Civil Station, Echamuku, Kunnumpuram, Kakkanad, Kochi, Kerala 682030. Phone is +91 62383 73094. [WhatsApp](https://wa.me/916238373094)
- The active dish artwork lives in `public/images/menu-hd/` with 23 active WebP images and an asset manifest in `ASSETS.json`. Show each snack or sweet as a single piece on a transparent background. Biriyani keeps its full charcoal plate and transparent surround. The generated artwork is illustrative. See the [menu artwork notes](docs/design-prototypes/menu-clarity-2026-11-05.md) and [review sheet](docs/design-prototypes/menu-clarity-review.jpg).
- Use charcoal, brand gold `#F8C548`, warm cream and the existing green, tea brown and terracotta accents. Keep food prominent and copy concise.

## Image delivery and performance

- `scripts/generate-responsive-images.mjs` generates lossless responsive WebP variants under `public/images/responsive/` and records original hashes and dimensions in `src/lib/responsive-images.json`. Sources stay untouched, aspect ratios stay intact, and exports never upscale. Run `npm run images:generate` after changing active artwork, then `npm run images:verify`. Generation takes several minutes.
- `src/lib/responsive-image-loader.ts` selects pre-generated sizes without runtime recompression. Versioned URLs receive one-year immutable caching; HTML retains its normal revalidation behavior. Lossless derivatives use more disk space and bytes than lossy encodes at the same size, so accurate sizing and advance loading matter.
- The former global `src/app/loading.tsx` spinner is retained as `src/components/layout/RouteLoading.tsx` for future data-driven routes. Static public pages render their content directly without a full-page loading boundary.
- Homepage motion uses `MotionFeatures.tsx` and the lightweight `m` components, excluding drag and layout animation features. Breakfast assembly uses transforms instead of changing box geometry during scrolling. Geist remains self-hosted by `next/font` with Latin preload, swap and adjusted fallback metrics.
- Food artwork and the footer logo share the 2,000px advance observer in `src/lib/use-ahead-image.ts`. The footer logo keeps its native lazy fallback and a tiny inline preview while the lossless image arrives. The header logo remains immediate. Homepage motion now uses `domMin`, which also excludes unused hover, tap and focus gesture features.
- Production JS/CSS uses exact-byte Brotli sidecars generated and verified by `scripts/precompress-assets.mjs` after `npm run build` and before `npm start`. Development and clients that reject Brotli keep normal Next delivery. Use these npm commands to prepare the sidecars.
- On Vercel, the CDN handles compression and the local `.br` rewrites are disabled. `scripts/performance/deployment-config.test.mjs` verifies the Vercel, development and self-hosted configurations.
- The [latest Brotli/LCP follow-up](docs/performance/BROTLI-LCP.md) records a comparable local mobile median of 2.26s, down from 2.41s. The 1.53s target remains unresolved. [Earlier live/local measurements and footer loading fix](docs/performance/MOBILE-FOLLOWUP.md) are retained separately.
- Performance measurements, desktop/mobile screenshots and verification results are in [the local performance report](docs/performance/REPORT.md) and [the LCP follow-up](docs/performance/LCP.md) and [the final readiness check](docs/performance/READINESS.md). Run production audits against `npm start`, never the development server.

## Verify changes

```powershell
npm run lint
npm run images:verify
node --test src/data/cafe-menu/collections.test.mjs src/data/cafe-menu/menu-assets.test.mjs
npm run build
```

For visual changes, check desktop and phone widths for overflow, plate cropping, readable text and working menu or visit links. For homepage work, verify scroll and reduced-motion behavior and check that the hero still follows the approved scene sequence.
