# Floraseek

Floraseek is now a standalone Vite and React website designed for Vercel deployment.

The previous Wix Git Integration export is preserved in `wix-archive/original-wix-export/`.

## Local Preview

```sh
npm install
npm run lint
npm run build
npm run preview
```

## Vercel

- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Install command: `npm install`

The Vite build prerenders English and French HTML. Page metadata in `src/i18n/pages.json`, published journal entries and the plant catalogue supply the routes. Each build writes `sitemap.xml` and `robots.txt` into `dist`. Finder filters share the Finder canonical URL. Browser-saved lists and journal entries marked `indexable: false` remain accessible and are excluded from the sitemap.

Vercel serves the generated pages and assets first. Unrecognised paths use the localised 404 page with a 404 status.

## FloraView

Visit `/floraview` or choose **Visualise in My Space** on a supported plant profile. Use a sample room or preview a local photo, then arrange plants and download a PNG. Replacing the background keeps the plant layout. Photos and arrangements live in the current page session.

To support another catalogue plant:

1. Find its exact `id` in `src/data/plants.js`.
2. Save a closely cropped, transparent PNG of the complete plant at `public/images/plant-cutouts/<id>.png`. Keep the plant upright with transparent space around its silhouette and use an image you have rights to redistribute.
3. Add the ID to `supportedIds` in `src/floraview/cutouts.js`. The profile button uses this registry. The editor loads the cutouts and validates their transparency when opened. Record the image credit in `src/data/assets.md`.
4. Open the plant profile, follow **Visualise in My Space**, and test the new cutout on a light and a dark photograph.

Supported photo formats are JPEG, PNG and WebP, up to 35 MiB and 80 megapixels. The working preview fits within 1800 pixels per side. PNG export redraws the original, fitting within 16 megapixels and 8192 pixels per side. Camera availability depends on the device and browser.
