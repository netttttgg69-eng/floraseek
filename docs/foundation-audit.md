# Floraseek 2.0 foundation audit

## Scope and baseline

The integrated checkout at branch creation includes local catalogue and SEO work beyond commit `2eb1a0d`. Measurements in this report refer to that checkout. Those additions remain independently owned and uncommitted. The original branch and production are untouched.

React 18.3.1 renders through React Router 6.30.4 with a custom history store. Vite 6.4.3 builds the client. The prerender script uses Vite SSR, StaticRouter and the same route, translation and metadata functions to produce localized HTML, legacy redirects, robots and sitemap. The browser mounts with createRoot after loading route resources. This replaces the static DOM. Hydration would require making randomized gallery choices, time-dependent content and browser preferences deterministic first. Keep this separate from the foundation.

`npm ls --depth=0` resolved all 16 declared packages. The lockfile already supplies ESLint 8, Playwright Core, Lucide, React Konva 18 / Konva 10, Vercel Analytics and htmlparser2. Vite and the React plugin sit in runtime dependencies. The direct history import couples the router versions. Upgrade them together under navigation tests. Defer tooling moves until install and build environments are checked. No package changes or registry vulnerability claims.

## Feature review at intake

| Area | Findings and disposition |
| --- | --- |
| Plant Finder and climate | URL parameters drive memoized search and facets. Twelve results mount at once. The keyed list resets expanded details on each query. Retain its reset semantics. Open-Meteo geocoding and historical data depend on network access. A denied cache write can discard an otherwise successful result. Guard cache I/O. |
| Quiz | Four questions, fallback answers and up to three ranked suggestions with reasons. Ranking currently scans and sorts on each choice. Delay it until results. Radio semantics lack arrow navigation and focus can fall back to the document on step changes. |
| Profiles and discovery | 304 botanical profiles and six techniques in the integrated tree. Keep taxon IDs, evidence, credits, unknown values and legacy slugs. Prefer separate instance IDs for user-owned plants. Category grids mount every card for crawlability. |
| Saved plants and comparisons | Each button rereads JSON on mount and adds two window listeners. Array changes rerender every subscribed button. Both writers can throw on quota and even the storage getter may throw. Share subscriptions, select membership and retain raw legacy keys. Preserve unknown IDs so later catalogue changes can resolve them. |
| FlowerBucks | Four local cosmetic themes, five-second activity ticks and a single implemented day-one reward. Already-claimed visits rewrite state unnecessarily. Malformed inputs can be overwritten automatically. The theme panel lacks focus management. Multiple tabs may still race on simultaneous writes. Defer a ledger to milestone 5. |
| FloraView | Session-only room photo, 22 cutouts, lazy Konva canvas, PNG download. Keep image limits and local-only behavior. Large decoded canvases warrant physical-device memory testing before persistence. Announce loading without fake progress. |
| Blog | Published local entries are prerendered. Medium previews share an expiring request, stale fallback and retry path through the server parser. Preserve draft exclusion, external link behavior and feed isolation. Check empty-search recovery. |
| Translations | English plus French and Simplified Chinese. A per-path translator copies all common dictionaries for every guide. In a warm Vite SSR probe, constructing 620 translated profile translators retained about 111 MB on Node. Reuse the loaded dictionaries while preserving later-section precedence. |
| SEO and analytics | Query-free Finder canonical, reciprocal alternates, structured data, localized 404s, noindex saved pages, alias redirects and public-path analytics guards share the existing routing model. Do not touch routing, consent checks, DNT/GPC handling, referral sanitization or collector settings. |
| Design debt | Theme properties and responsive styles already exist. Repeated action groups, cards, empty states and loading markup can share primitives. The old SiteIntro component is unmounted. Keep it dormant. Avoid rewriting the global stylesheet while local edits are present. |

## Performance baseline

The HTML entry, four module preloads and stylesheet total 1,047,448 bytes (259,973 individually gzipped). The entry accounts for 497,921 bytes (129,826 gzip). The dynamic canvas adds 74,800 gzip on demand. The French and Chinese profile bundles add about 83–89 kB gzip when requested. Keep tools, discovery, guide chunks, locale resources and canvas lazy. Prefer measurable CPU, memory and request improvements to arbitrary chunk splitting.

The catalogue validator inventories 565 images totaling 112,492,393 bytes. This is asset inventory, not page transfer. All 930 profile pages have credited photos. PlantImage uses thumbnail candidates, lazy cards, eager heroes and fallbacks. The gallery already overrides sizes. Review Finder's hardcoded hero and small result image sizes separately. Keep licensed originals and avoid recompression without visual evidence.
