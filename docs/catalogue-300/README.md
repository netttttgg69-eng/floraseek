# Floraseek catalogue expansion to 300 entries

Prepared on 18 December 2026 for the development branch `codex/catalogue-300`. The [image checklist](image-checklist.md) lists the 50 names, scientific identities, IDs and paths by category. The [photo register](image-checklist.json) includes paths and checksums for the full photos and thumbnails.

| Measure | Before | After |
| --- | ---: | ---: |
| Botanical profiles | 244 | 294 |
| Gardening techniques | 6 | 6 |
| Catalogue entries | 250 | 300 |
| Localized catalogue routes | 750 | 900 |
| Indexable sitemap URLs | 801 | 951 |

The starting checkout matched GitHub at `fc89634`. A second fetch picked up `1755eba` on `codex/organic-search-improvements` during authoring. A fast-forward incorporated the concurrent article, translation and test changes before final validation. The catalogue data was identical across those two commits. Recent commits on that upstream branch have [production deployment records](https://github.com/netttttgg69-eng/floraseek/deployments). Use the new development branch to continue this batch.

## Profiles and sources

The seven editorial groups contain 10 indoor and tropical plants, 10 flowers, eight edibles, seven Australian natives, five succulents and cacti, five outdoor trees and shrubs and five unusual plants. The public Finder retains its existing categories. For example, strawflower belongs to the Australian group in the checklist and appears under Flowers in the Finder.

Each addition has four planting steps and eight care steps. The English instructions total 301–328 words per plant, in addition to descriptions and structured facts. The French and Simplified Chinese catalogs include all 600 instructions apiece, along with localized titles, descriptions, common names, common aliases, step headings, reference labels and filter text. Scientific identities remain in Latin. Standard horticultural techniques recur across species that share a need, such as protecting a tree’s root flare. No complete instruction repeats in the batch.

The [source inventory](source-checks.json) maps 124 unique URLs to the profiles where they are cited. Of those URLs, 113 returned HTTP 200. Eleven from Minnesota Extension, Kew and Waterwise Garden Planner returned HTTP 403 to automated requests. Their indexed content was available during research. A 403 does not establish availability to a reader. Each guide displays its sources. A profile’s primary source covers its general growing context. Individual trait overrides point to supplementary references where used. Filter categories such as maintenance, difficulty and humidity are editorial interpretations of growing guidance.

- [NC State Extension](https://plants.ces.ncsu.edu/plants/araucaria-heterophylla/) provides plant descriptions and many of the growth, dimensions, pest and seasonal observations. Height and spread are in centimetres. Large species can be much smaller indoors.
- The [RHS](https://www.rhs.org.uk/plants/5346/darlingtonia-californica/details) and [International Carnivorous Plant Society](https://cpn.carnivorousplants.org/articles/CPNv25n4p119_120.pdf) inform cool root care for cobra lily. [UF/IFAS](https://ask.ifas.ufl.edu/publication/MG216/pdf) and [Minnesota Extension](https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/growing-potatoes) provide crop-specific guidance.
- Australian references include the [Australian Native Plants Society](https://anpsa.org.au/plant_profiles/banksia-serrata/), [Australian Plants Society NSW](https://resources.austplants.com.au/plant/brachychiton-acerifoliusillawarra-flame-tree/) and [South Australian Plant Selector](https://plantselector.botanicgardens.sa.gov.au/Plants/Details/2715). The climbing asparagus profile includes a [weed warning](https://weeds.dpi.nsw.gov.au/Weed/Climbingasparagusfern) and uses indoor placement only. The Chinese fan palm guide covers the [risk of spread in Florida](https://ask.ifas.ufl.edu/publication/ST365/pdf).
- [Kew](https://powo.science.kew.org/taxon/urn%3Alsid%3Aipni.org%3Anames%3A77164085-1) documents the golden barrel cactus under Kroenleinia grusonii. The older name Echinocactus grusonii remains searchable. Thanksgiving cactus (Schlumbergera truncata) and the existing Christmas cactus (Schlumbergera × buckleyi) have distinct profiles and display names in each language. The [Clemson guide](https://hgic.clemson.edu/factsheet/thanksgiving-christmas-cacti/) describes their distinguishing features.
- Daytime growing ranges are available for Norfolk Island pine, lace asparagus fern, pineapple, watermelon, okra, sweet corn and Thanksgiving cactus. For the other 43, seasonal guidance remains in the guide. Frost limits, germination conditions and winter minimums were excluded from the active-temperature filter.
- Both pet filters classify four additions as non-toxic, 15 as toxic and 31 as unknown. A hazard can be specific to a plant part, such as [seeds on female ginkgos](https://www.aspca.org/news/popular-fall-plants-which-ones-are-pet-friendly). The [ASPCA](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/nasturtium) and [NC State](https://plants.ces.ncsu.edu/plants/tropaeolum-majus/) give differing indications for garden nasturtium, so it is excluded from known-safe results. The new tests check the exact extension references for [moss rose](https://blogs.ifas.ufl.edu/charlotteco/2026/06/01/moss-rose-the-other-portulaca/) and [Thanksgiving cactus](https://hgic.clemson.edu/pet-safe-indoor-houseplants-whats-safe-for-cats-and-dogs/).
- Potato introduces the translated edible-tubers filter. Edibility applies to the specified parts under appropriate preparation. It does not confer animal safety.

## Assets and discovery

The [photo gallery](gallery.html) shows all 50 plants. Thirty photos come from NC State Extension and twenty from Wikimedia Commons. Each has a full WebP, a Finder thumbnail and a linked credit. These replace the original placeholders on profiles and provide images for social previews and structured data. The collection has no FloraView cutouts. All 250 original photo records remain intact. No live merchant URLs were supplied. The existing affiliate workflow was exercised with an in-memory test URL.

Each plant has three hand-selected related profiles. Names and aliases are available in search and in WebPage keywords and alternate names. The new paths use the site's botanical slugs with the default English prefix, `/fr` or `/zh-hans`. All have localized canonical URLs, reciprocal hreflang links, sitemap entries, breadcrumbs and unique metadata.

## Verification

- All 250 prior discovery profiles including their plant records and growing guides matched the [baseline fingerprints](../../tests/fixtures/catalogue-250.json). All 4,499 pre-existing messages across the eight edited shared translation files retained their values. No new normalized name, taxon or alias collided with another plant. The older Lady Palm and Bamboo Palm profiles share the French name “Palmier bambou”. Their existing translations were retained.
- `npm run lint` passed with no warnings. `npm test` passed 82 tests with no failures or skips, including every populated facet, numeric intervals, compound filters, multilingual search, quiz results, saved and compared IDs, affiliate rendering and translation presence.
- `npm run build` and `npm run test:build` passed. The validators checked 951 indexable URLs, 2,814 JSON-LD documents and 75,366 internal references. The 480 localized expansion pages contain 5,760 step instances. At the original expansion check, 150 pages still used placeholders. All now have credited photos.
- Headless Chrome opened all 150 new localized profiles, expanded both guides and measured each at 390, 820 and 1440 pixels. No overflow or browser errors were detected. Additional interactive checks covered saving Lucky Bamboo, comparing it with Old Man Banksia, switching Golden Barrel Cactus to French, mobile French and Chinese guides, Chinese search with four filters, and a full-sun subtropical quiz returning avocado and mango.
- Seven additional English guide modules load on demand. The production entry grew from 487,055 bytes in the initial local build to 488,365 bytes. The separately cached catalogue addition costs about 18.8 kB compressed. The comparison uses the pre-existing build as a reference, and includes the concurrent changes. No field performance measurement was made.
