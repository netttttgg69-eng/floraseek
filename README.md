# Floraseek

Floraseek is now a standalone Vite and React website designed for Vercel deployment.

The previous Wix Git Integration export is preserved in `wix-archive/original-wix-export/`.

## Local Preview

```sh
npm ci
npm run lint
npm test
npm run build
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

The local `codex/organic-search-improvements` branch contains the next SEO changes for review. Nothing from that review has been pushed or deployed. See [the SEO handoff](docs/seo-handoff-2026-12-07.md) for deployment evidence, checks and remaining work.

## Search content and images

Extend an existing guide when it already answers the search intent. Keep incomplete articles at `status: "draft"`; only published articles appear in listings, structured data and the generated sitemap. Translate public content into French and Simplified Chinese before publishing it. Published catalogs live in `src/i18n/catalogs/fr` and `src/i18n/catalogs/zh-Hans`; files under `translations/drafts/` are not loaded. Chinese URLs use `/zh-hans` with `zh-Hans` HTML language and hreflang attributes. Spanish and Traditional Chinese remain unpublished.

The language selector retains the current route, query and fragment, and saves an explicit choice in browser storage. A fresh visit to `/` restores that choice; deep links and prefixed URLs retain their requested language. Without storage or JavaScript, each prerendered URL serves its own language. See `docs/simplified-chinese-progress.md` for translation coverage and validation.

Each localized URL determines its language. The language selector switches explicitly between equivalent URLs; browser language and saved preferences do not redirect incoming search links.

The new catalogue species use committed WebP thumbnails in listings and mobile profile images. Original photos remain available for larger displays. To regenerate those thumbnails, run `python3 scripts/catalogue-thumbnails.py` with Pillow and WebP support installed. This optional image tool is not required for the site build.

## FloraView

Visit `/floraview` or choose **Visualise in My Space** on a supported plant profile. Use a sample room or preview a local photo, then arrange plants and download a PNG. Replacing the background keeps the plant layout. Photos and arrangements live in the current page session.

To support another catalogue plant:

1. Find its exact `id` in `src/data/plants.js`.
2. Save a closely cropped, transparent PNG of the complete plant at `public/images/plant-cutouts/<id>.png`. Keep the plant upright with transparent space around its silhouette and use an image you have rights to redistribute.
3. Add the ID to `supportedIds` in `src/floraview/cutouts.js`. The profile button uses this registry. The editor loads the cutouts and validates their transparency when opened. Record the image credit in `src/data/assets.md`.
4. Open the plant profile, follow **Visualise in My Space**, and test the new cutout on a light and a dark photograph.

Supported photo formats are JPEG, PNG and WebP, up to 35 MiB and 80 megapixels. The working preview fits within 1800 pixels per side. PNG export redraws the original, fitting within 16 megapixels and 8192 pixels per side. Camera availability depends on the device and browser.
