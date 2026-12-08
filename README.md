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

## Continuing development on another device

Check the branch before editing: as verified on 7 December 2026, `main` still contains the original Wix scaffold. The current React site is on `feature/floraview`, at `4aa996d`, which includes `82cce8d`. Create review branches from the current application branch, and inspect `git status` before switching. Do not merge into `main` or push to a Vercel-connected branch without checking the intended deployment workflow.

The 8 December GEO/AEO review began on a clean `codex/organic-search-improvements` checkout at `416b41d`, after the earlier SEO, Chinese and 200-entry catalogue commits. The GEO/AEO report records verification before release approval. Release this branch only after the current tests, remote branch and deployment target have been checked. See [the current GEO/AEO report](docs/geo-aeo-audit-2026-12-08.md). The [7 December SEO handoff](docs/seo-handoff-2026-12-07.md) remains a historical record; its pending-change and sitemap counts describe that earlier checkout.

## Search content and images

Extend an existing guide when it already answers the search intent. Keep incomplete articles at `status: "draft"`; only published articles appear in listings, structured data and the generated sitemap. Translate public content into French and Simplified Chinese before publishing it. Published catalogs live in `src/i18n/catalogs/fr` and `src/i18n/catalogs/zh-Hans`; files under `translations/drafts/` are not loaded. Chinese URLs use `/zh-hans` with `zh-Hans` HTML language and hreflang attributes. Spanish and Traditional Chinese remain unpublished.

The language selector retains the current route, query and fragment, and saves an explicit choice in browser storage. A fresh visit to `/` restores that choice; deep links and prefixed URLs retain their requested language. Without storage or JavaScript, each prerendered URL serves its own language. See `docs/simplified-chinese-progress.md` for translation coverage and validation.

Each localized URL determines its language. The language selector switches explicitly between equivalent URLs; browser language and saved preferences do not redirect incoming search links.

Profiles with existing catalogue photography use committed WebP thumbnails in listings and mobile profile images. Original photos remain available for larger displays. To regenerate those thumbnails, run `python3 scripts/catalogue-thumbnails.py` with Pillow and WebP support installed. This optional image tool is not required for the site build. The 60 additions described below use placeholders until their photographs are supplied.

## Catalogue expansion to 200 profiles

The catalogue preserves its original 140 entries and adds 60 distinct botanical profiles in English, French and Simplified Chinese. The total is 200 catalogue entries: 194 botanical profiles and six retained gardening techniques. Some original botanical profiles describe genera rather than a single species.

New identities and source-backed discovery traits live in `src/data/expansion/`. Their English planting and care guides live in three `src/data/guides/expanded*.js` files, loaded on profile navigation by `src/data/guides/load.js`. Translations retain the existing shared catalogs and individual `guide-<id>.json` catalogs. Prerendering resolves the same loader before generating complete HTML.

Photographs for these 60 entries are deliberately pending. Add the matching JPEG to `public/images/catalogue/<id>.jpg`, then restart the development server or run a new production build. Vite detects available photos; until then cards, profiles and comparisons show a neutral placeholder without requesting nonexistent files. No placeholder is advertised as a real photo in structured data. The exact filenames and species are listed in `docs/catalogue-expansion/completion-report.md`. No new FloraView cutouts or affiliate destinations are assumed.

`npm test` validates all 200 entries, preservation of the original profiles, translations, discovery, quiz eligibility, persistence and SEO. After `npm run build`, `npm run test:build` audits all 180 new localized HTML documents, complete guide content, internal links, JSON-LD, canonical/hreflang tags, image placeholders and the sitemap. A second validator checks all 651 indexable pages, including 600 localized catalogue pages, and all their internal links, assets, JSON-LD and reciprocal language alternates. Expected sitemap counts derive from source routes, so future catalogue additions remain supported.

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
