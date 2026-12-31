# Floraseek

Floraseek is now a standalone Vite and React website designed for Vercel deployment.

The previous Wix Git Integration export is preserved in `wix-archive/original-wix-export/`.

## Local Preview

```sh
npm ci
npm run lint
npm test
npm run build
npm run test:build
npm run preview
```

## Vercel

- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Install command: `npm install`

The Vite build prerenders English, French and Simplified Chinese HTML. Page metadata in `src/i18n/pages.json`, published journal entries and the plant catalogue supply the routes. Each build writes `sitemap.xml` (including reciprocal language alternates) and `robots.txt` into `dist`. Finder filters share the Finder canonical URL. Browser-saved lists are excluded from the sitemap.

Vercel serves the generated pages and assets first. Unrecognised paths use the localised 404 page with a 404 status.

## Medium journal

The homepage and Blog request `/api/medium` after React mounts. The same Node handler runs on Vercel, `npm run dev` and `npm run preview`. It reads [Floraseek’s public RSS feed](https://medium.com/feed/@netttttgg69) without a key. The profile and feed share the handle in `src/utils/medium.js`.

The handler parses text and image links on the server, estimates reading time at 220 words per minute and returns up to ten previews. Story bodies stay out of the API, static pages and sitemap. The homepage shows the latest three. The Blog merges the previews with published journal posts by date and includes Medium tags in search.

The CDN and warm function cache share a one-hour expiry. Open pages request fresh data at expiry. With no visitors, the first request after expiry refreshes the feed. During an outage the server can reuse the previous feed for up to a day, and open pages retry after a minute. Missing or inaccessible covers use `public/images/blog/floraseek-story.webp`. Run `node --test tests/medium.test.js` to exercise parsing, caching and failures offline.

## Continuing development on another device

Fetch GitHub before editing. The 300-entry catalogue is on `codex/catalogue-300`, based on `1755eba` from `codex/organic-search-improvements`. Check `git status` and compare remote tips before switching. As of 18 December 2026, `main` still contains the original Wix scaffold. GitHub lists production deployments for recent commits on `codex/organic-search-improvements`. Keep work on a development branch until release is approved.

The 8 December GEO/AEO review began on a clean `codex/organic-search-improvements` checkout at `416b41d`, after the earlier SEO, Chinese and 200-entry catalogue commits. The GEO/AEO report records verification before release approval. Release this branch only after the current tests, remote branch and deployment target have been checked. See [the current GEO/AEO report](docs/geo-aeo-audit-2026-12-08.md). The [7 December SEO handoff](docs/seo-handoff-2026-12-07.md) remains a historical record; its pending-change and sitemap counts describe that earlier checkout.

## Search content and images

Extend an existing guide when it already answers the search intent. Keep incomplete articles at `status: "draft"`; only published articles appear in listings, structured data and the generated sitemap. Translate public content into French and Simplified Chinese before publishing it. Published catalogs live in `src/i18n/catalogs/fr` and `src/i18n/catalogs/zh-Hans`; files under `translations/drafts/` are not loaded. Chinese URLs use `/zh-hans` with `zh-Hans` HTML language and hreflang attributes. Spanish and Traditional Chinese remain unpublished.

The language selector retains the current route, query and fragment, and saves an explicit choice in browser storage. A fresh visit to `/` restores that choice; deep links and prefixed URLs retain their requested language. Without storage or JavaScript, each prerendered URL serves its own language. See `docs/simplified-chinese-progress.md` for translation coverage and validation.

Each localized URL determines its language. The language selector switches explicitly between equivalent URLs; browser language and saved preferences do not redirect incoming search links.

The [photo audit](docs/catalogue-photos/README.md) covers the 250 previously illustrated entries. The [collection gallery](docs/catalogue-300/gallery.html) shows the next 50 photographs with [source and licence details](docs/catalogue-300/image-checklist.md). The [December review gallery](docs/catalogue-photos/reviewed.html) shows 113 replacements and two preserved photos. The [earlier gallery](docs/catalogue-photos/gallery.html) shows the 111 previously missing photographs. Use `plantPhotoUrl` and `plantPhotoCredit` in `src/utils/plantImages.js` to resolve images and credits. The older records retain their original paths. All 171 catalogue WebP pairs use `public/images/catalogue/` and `public/images/catalogue/thumbs/`. A record’s `imagePending` flag applies to its optional JPEG fallback.

## Catalogue of 310 entries

The catalogue contains 304 botanical profiles and six gardening techniques. The ten flowering perennials in [perennials.js](src/data/expansion/perennials.js) have [growing guides](src/data/guides/perennials.js) and credited NC State Extension photos in [cataloguePhotos.js](src/data/cataloguePhotos.js). The [300-entry report](docs/catalogue-300/README.md) covers the preceding 50 plants, sources, safety decisions and checks. See the [previous 250-entry report](docs/catalogue-additions-50/completion-report.md) and [200-entry expansion](docs/catalogue-expansion/) for history.

The preceding 50 identities, cultivation traits, references for individual facts and related IDs live in `src/data/expansion/collection.js`. The seven `src/data/guides/collection*.js` modules load on profile navigation and during prerendering. English strings key the French and Simplified Chinese shared catalogs and individual `guide-<id>.json` files. Only documented temperature intervals and supported pet classifications participate in known-value filters.

The [photo register](docs/catalogue-300/image-checklist.json) lists the WebP paths, source identifiers and checksums for the 50-plant collection. Vite discovers photos at startup and build time. Missing photos use the existing neutral placeholder and are excluded from profile structured data. Attribution, FloraView cutouts and merchant destinations are separate from JPEG availability.

The fixture `tests/fixtures/catalogue-250.json` fingerprints each previous discovery profile, including its record and indexes, together with its growing guide. `npm test` also exercises search, translations, filters, recommendations, saved lists, comparisons, sponsored links and metadata. After a production build, `npm run test:build` checks all 981 indexable URLs, including 930 localized catalogue pages, and inspects the full content of the 510 localized expansion pages.

## FloraView

Visit `/floraview` or choose **Visualise in My Space** on a supported plant profile. Use a sample room or preview a local photo, then arrange plants and download a PNG. Replacing the background keeps the plant layout. Photos and arrangements live in the current page session.

To support another catalogue plant:

1. Find its exact `id` in `src/data/plants.js`.
2. Save a closely cropped, transparent PNG of the complete plant at `public/images/plant-cutouts/<id>.png`. Keep the plant upright with transparent space around its silhouette and use an image you have rights to redistribute.
3. Add the ID to `supportedIds` in `src/floraview/cutouts.js`. The profile button uses this registry. The editor loads the cutouts and validates their transparency when opened. Record the image credit in `src/data/assets.md`.
4. Open the plant profile, follow **Visualise in My Space**, and test the new cutout on a light and a dark photograph.

Supported photo formats are JPEG, PNG and WebP, up to 35 MiB and 80 megapixels. The working preview fits within 1800 pixels per side. PNG export redraws the original, fitting within 16 megapixels and 8192 pixels per side. Camera availability depends on the device and browser.

## GEO/AEO content and measurement

The `/pet-safe-houseplants` and `/low-light-houseplants` guides complement the existing indoor, beginner and low-maintenance guides. Answers, comparison tables and source links are in `src/data/answerGuides.js`; new French and Chinese strings are isolated in `answers.json` and `site-info.json`. Rendered answers and their citations stay together. Do not add unsupported expert credentials, ratings or review dates. Update `updatedAt` only when the associated article content actually changes.

Public tools have static explanations plus WebApplication data. Brand entities, collection lists, social metadata and breadcrumbs use the same canonical routes as the visible site. No special AI-only schema or `llms.txt` is required; see the [crawler audit and rationale](docs/crawler-access-audit-2026-12-08.md). The existing wildcard robots policy and AI training permissions are unchanged. `npm run audit:crawlers` repeats bounded, read-only production probes; it is separate from offline tests and does not modify hosting.

The existing Vercel collector now records allowlisted AI referral labels with privacy checks and query-free public URLs. Read [AI referral analytics](docs/ai-referral-analytics.md) for attribution limits, DNT/GPC handling and dashboard verification. Custom events need a supported Vercel plan; local tests cannot establish production ingestion. No billing settings are changed.
