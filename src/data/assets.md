# Asset Notes

The [catalogue photo register](../../docs/catalogue-photos/README.md) lists 111 photographs added on 13 December 2026. The [download records](../../docs/catalogue-photos/downloads.json) include source URLs, authors, licences, derivatives and checksums. Full and thumbnail WebPs use the original licence for each photograph. The application reads credits from `cataloguePhotos.js` and displays them on profiles and under **Image credits** on the About page.

The Wix Git Integration export did not include the original Wix Studio canvas images or icon assets. The only image-like files available locally were dependency/template assets inside `node_modules`, which are not Floraseek content.

Plant images live in `public/images/plants/` using the exact filenames listed in `src/data/plants.js`, and `public/images/plants/placeholder.png` is used as the fallback if a plant-specific image is missing.

The FloraView cutout in `public/images/plant-cutouts/monstera-deliciosa.png` uses a photograph by Danna Putra, cropped and masked for use in the editor. [Original photograph](https://www.pexels.com/photo/monstera-deliciosa-plant-in-white-pot-32293880/) · [Pexels License](https://www.pexels.com/license/)

The sample room uses a resized copy of the existing cottonbro studio photograph in `public/images/pexels-cottonbro-9707262.jpg`.

See the [FloraView photograph credits](../../public/images/plant-cutouts/CREDITS.md) for each cutout's original source and licence, and the [cutout contact sheet](../../docs/floraview/plant-cutouts-contact-sheet.png) to review the five additional plants on light and dark backgrounds.
