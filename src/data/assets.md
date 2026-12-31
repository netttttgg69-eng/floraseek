# Asset Notes

The [catalogue photo register](../../docs/catalogue-photos/README.md) covers 244 plants and six techniques. The [full audit](../../docs/catalogue-photos/audit-2026-12-18.csv) lists paths, sources, authors and licences. The [initial downloads](../../docs/catalogue-photos/downloads.json) and [December review](../../docs/catalogue-photos/reviewed.json) record file checksums and source revisions. Local versions retain each photograph’s licence.

Use `plantPhotoCredit` for profile and About page credits. It combines data from `cataloguePhotos.js`, `reviewedPhotos.js`, `legacyPhotos.js` and the NC State credits in `indoorSpecies.js`. The latest review retained the older filenames under `public/images/new-plants/`, `plants/`, `responsive/` and `finder/`. The [50-plant photo gallery](../../docs/catalogue-300/gallery.html) and [file register](../../docs/catalogue-300/image-checklist.json) cover the next collection. These photos, the 111 earlier downloads and the ten flowering perennials use `public/images/catalogue/` and its `thumbs/` directory. The fallback image remains `public/images/plants/placeholder.png`.

The Wix Git Integration export did not include the original Wix Studio canvas images or icon assets. The only image-like files available locally were dependency/template assets inside `node_modules`, which are not Floraseek content.

The FloraView cutout in `public/images/plant-cutouts/monstera-deliciosa.png` uses a photograph by Danna Putra, cropped and masked for use in the editor. [Original photograph](https://www.pexels.com/photo/monstera-deliciosa-plant-in-white-pot-32293880/) · [Pexels License](https://www.pexels.com/license/)

The sample room uses a resized copy of the existing cottonbro studio photograph in `public/images/pexels-cottonbro-9707262.jpg`.

See the [FloraView photograph credits](../../public/images/plant-cutouts/CREDITS.md) for each cutout's original source and licence, and the [cutout contact sheet](../../docs/floraview/plant-cutouts-contact-sheet.png) to review the five additional plants on light and dark backgrounds.
