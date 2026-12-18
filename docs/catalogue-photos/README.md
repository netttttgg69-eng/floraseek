# Floraseek catalogue photography

## Audit of 18 December 2026

**All 244 plant profiles and six gardening techniques now have local photographs and verified commercial reuse permissions.** No image or attribution remains unresolved in the active catalogue. The [latest 50 profiles](../catalogue-additions-50/image-checklist.md) retain their original files.

[Review the 115 photographs](reviewed.html) · [Full 250-entry audit](audit-2026-12-18.csv) · [Source records and file checksums](reviewed.json) · [Previous 111 photographs](gallery.html)

### Decisions on the 115 outstanding photos

The additional review covered 109 plants and six techniques. Searches used scientific names and synonyms for plants and the method name for techniques. We compared 843 distinct Wikimedia Commons candidates with the existing pictures, including checks for cropped versions. A matching name alone was insufficient. We checked the selected files against their descriptions, subject categories, photographers, requested attribution, licence names and licence links. The visual review excluded illustrations, visible watermarks and suspected synthetic images.

- **Two matches preserved.** The existing WebPs of [Ponytail Palm](https://commons.wikimedia.org/wiki/File:Ponytail_Palm_Houseplant.jpg) by Wcedmisten and [Panda Plant](https://commons.wikimedia.org/wiki/File:Panda_Plant_(Kalanchoe_tomentosa)_1.jpg) by Mokkie match crops of the source photographs. Both retain CC BY-SA 4.0. Their bytes are unchanged.
- **107 plant photos replaced.** The previous images lacked a reliable source match. Each replacement has a separate Commons file record and a local WebP.
- **Six technique photos replaced.** The [technique gallery](reviewed.html#techniques) shows Bonsai, Espalier, Hydroponics, Kokedama, Terrarium Gardening and Topiary.
- **135 previously credited images preserved.** Those files and the two matched WebPs account for 288 unchanged files. The 113 replacements account for 157 files and 41,093,039 bytes, including 22 JPEGs used by existing references and 22 smaller WebPs for responsive layouts.

The [audit CSV](audit-2026-12-18.csv) lists the photographer, attribution, original title or caption, source page and image ID, licence, local paths, total bytes and full WebP checksum for every entry. Filter **Image status** by **Replaced** for all successful installations. **Source recovered** covers the two new matches and four identified in the initial audit.

The [review register](reviewed.json) records 115 original media URLs, Commons page IDs, original revision timestamps and SHA-1 values, actual download URLs, download SHA-256 values and local file details. The source checks used 28 original files and 87 Wikimedia renditions requested at 1,920 pixels wide. The two preserved files were compared to the downloads. All other versions were generated from those downloads without upscaling. The site serves only local images. The card and profile crops use CSS to keep the original proportions.

### Storage

| Group | Credited photos | Local files | Bytes |
| --- | ---: | ---: | ---: |
| Recent 50 | 50 | 100 | 21,373,300 |
| Earlier 60 | 60 | 120 | 24,481,398 |
| Water Lily | 1 | 2 | 308,376 |
| NC State indoor plants | 20 | 60 | 8,079,578 |
| Other earlier plants | 113 | 155 | 39,938,631 |
| Gardening techniques | 6 | 8 | 2,427,446 |
| **Total** | **250** | **445** | **96,608,729** |

The 403 WebPs use 84,074,408 bytes and the 42 JPEGs use 12,534,321 bytes. The previous total was 113,691,859 bytes. This saves 17,083,130 bytes overall. The totals exclude unused files, unrelated site images, FloraView cutouts, temporary downloads and duplicate copies in the production build.

### Verified licences

The [Creative Commons licence guide](https://creativecommons.org/cc-licenses/) describes commercial use, attribution and ShareAlike. The website links the source and licence on each profile. The searchable **Image credits** section on the About page lists the titles, photographers and licences. All image versions retain the licence shown for the original. The credits describe WebP conversion, sizing and cropping.

| Licence | New replacements | Preserved in this review | Entire catalogue |
| --- | ---: | ---: | ---: |
| [CC0](https://creativecommons.org/publicdomain/zero/1.0/) | 6 | 0 | 8 |
| [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | 5 | 0 | 17 |
| [CC BY 2.5](https://creativecommons.org/licenses/by/2.5/) | 1 | 0 | 1 |
| [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) | 2 | 0 | 4 |
| [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 9 | 0 | 18 |
| [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) | 3 | 0 | 8 |
| [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/) | 2 | 0 | 4 |
| [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | 32 | 0 | 60 |
| [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 53 | 2 | 130 |
| **Total** | **113** | **2** | **250** |

### Validation

- Lint, 77 tests, the production build and both build validators passed. The 801 indexable URLs include 750 localised catalogue profiles. Every profile has a photo, a matching credit and a corresponding entry in its language’s credit index.
- All 445 image files decoded and matched the production files byte for byte. The checks covered each local format, the responsive sizes, source paths, share images and file hashes. No broken images or placeholders remained.
- Chrome checked all 250 Finder cards in each of English, French and Simplified Chinese and 30 profile views from 320 to 1,920 pixels wide. Credit searches by scientific name and photographer worked in all three languages. The 115 gallery images were also reviewed visually.
- The application retains the missing-image fallback. The work made no changes to FloraView availability, cutouts or plant records.

### Initial source checks

The first audit verified all 111 registered Commons file descriptions, photographers, requested attributions, licences and original file hashes against the Commons API. It also matched 20 photos against [NC State Plant Toolbox](https://plants.ces.ncsu.edu/) galleries and recovered the following four earlier sources.

| Existing image | Photographer and original | Licence |
| --- | --- | --- |
| Peperomia | [Kittykittymaomao](https://commons.wikimedia.org/wiki/File:Peperomia_Obtusifolia.jpg) | CC BY-SA 4.0 |
| Yucca Cane | [Agnieszka Kwiecień, Nova](https://commons.wikimedia.org/wiki/File:Yucca_gigantea_Jukka_gwatemalska_2023-10-31_01.jpg) | CC BY-SA 4.0 |
| Burro’s Tail | [Paradoxurus](<https://commons.wikimedia.org/wiki/File:Sedum_morganianum_(donkey%27s_tail).jpg>) | CC0 |
| Sage | [H. Zell](https://commons.wikimedia.org/wiki/File:Salvia_officinalis_001.JPG) | CC BY-SA 3.0 |

## Original installation on 13 December 2026

**111 photographs installed, 0 unresolved.** All 244 botanical profiles now have photographs. Six gardening techniques retain their existing images. None of the 139 previously working entries had an image file replaced.

[Open the local review gallery](gallery.html) to compare all 111 photographs in their 4:3 frames. Select a picture to inspect the full WebP. The [download register](downloads.json) records each plant ID, taxon, original title, photographer, Commons source, original media URL, actual download URL, file revision, licence, dimensions, file paths, sizes and checksums.

## Audit and selection

The original gaps comprised Water Lily, 60 earlier additions and all 50 recent additions. Water Lily used the generic placeholder. An unreferenced file with that name lacked a verified credit, so the existing file was left intact and a licensed photograph of *Nymphaea alba* was selected for this hardy water lily profile.

Searches used scientific names, botanical synonyms, crop groups and descriptive terms. Wikimedia Commons and iNaturalist were consulted. All final downloads came from Wikimedia Commons, including photos originally published through iNaturalist and Flickr. Candidates were screened for subject, quality, watermarks, AI indicators and reuse terms. Every final crop was reviewed visually. Identification and provenance rely on the source records and visual review. Some images show a representative cultivar, flower, leaf or harvest.

Each selected Commons record was retrieved again by page ID to confirm the author, title, source URL and licence. The named licences permit commercial redistribution. The WebP copies and thumbnails retain the individual source licences, including ShareAlike where applicable. See [Commons reuse guidance](https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia) and the licence links below. This licence review covers the new batch.

## Visual review

The 19 flagged entries received 15 new photographs and four framing adjustments. The other 92 records are unchanged.

- **Identification** — [Passion Fruit](https://commons.wikimedia.org/wiki/File:Passiflora_edulis_flower_and_fruit.jpg) shows the flower and developing fruit of *Passiflora edulis*. [Mother of Thousands](https://commons.wikimedia.org/wiki/File:Kalanchoe_daigremontiana-Jardin_botanique_Jean-Marie_Pelt_(2).jpg) shows the leaf bases and margins of a *Kalanchoe daigremontiana* specimen at Jardin botanique Jean-Marie Pelt.
- **Framing** — African Violet and Red Flowering Gum prioritise the top flowers, Dragon Tail Plant the main leaf tip, and Dancing Bones Cactus the upper stems. The original files and credits are unchanged.
- **Quality** — New photos of Blushing Philodendron, Kentia Palm, Bamboo Palm, String of Nickels, White-topped Pitcher Plant, Geraldton Wax, Desert Rose, Crystal Anthurium, China Doll Plant, Ripple Peperomia, Pink Jasmine, Zucchini and African Milk Tree replace images with distracting backgrounds, damaged foliage, soft focus or obstructed subjects.

## Storage

| Asset group | Files | Bytes | MB |
| --- | ---: | ---: | ---: |
| Full WebPs | 111 | 38,360,054 | 38.36 |
| Thumbnail WebPs | 111 | 7,803,020 | 7.80 |
| **Added to the site** | **222** | **46,163,074** | **46.16** |
| All referenced catalogue image files, including originals and responsive versions | 445 | 113,691,859 | 113.69 |

The selected source downloads totalled 78,147,958 bytes. They were kept outside the repository during processing. The originals on Commons remain linked. Full WebPs are capped at 1,600 pixels on the long edge, with thumbnails up to 640 pixels wide. Files retain their natural aspect ratio. Cards use a 4:3 cover crop. Five profile images use a taller frame to keep flowers, fruit or foliage in view. The browser selects a resolution for the device.

## Verification

- All 73 automated tests, lint, production build, catalogue build validation, search build validation and Git whitespace checks passed.
- All 445 referenced catalogue images decoded successfully. All 111 new full-size WebPs have distinct SHA-256 hashes.
- The production output contains 801 indexable URLs and 750 localized catalogue pages. All 333 affected pages passed photo, thumbnail, credit and social metadata checks across English, French and Simplified Chinese. The build validators checked 63,982 local references with no missing targets.
- Browser checks covered the 19 revised profiles at desktop and mobile widths.
- The footer links to searchable credits on the About page. Each affected profile links its photographer to the original Commons file and displays the licence. The credits index includes the 111 new entries and 20 previously credited photographs.
- Existing image files and FloraView cutouts were left intact. No new FloraView assets were enabled. No push or deployment was performed.

## Licences

| Licence | Photos |
| --- | ---: |
| [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | 8 |
| [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) | 2 |
| [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 3 |
| [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) | 4 |
| [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/) | 1 |
| [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | 24 |
| [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 69 |

## Water Lily

| Local photo | Scientific name | Photographer and source | Licence | Full + thumbnail (bytes) |
| --- | --- | --- | --- | ---: |
| [Water Lily](../../public/images/catalogue/water-lily.webp) | Nymphaea (hardy water lilies) | [H. Zell](<https://commons.wikimedia.org/wiki/File:Nymphaea_alba_0002.JPG>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | 308,376 |

## Earlier 60 additions

| Local photo | Scientific name | Photographer and source | Licence | Full + thumbnail (bytes) |
| --- | --- | --- | --- | ---: |
| [Zebra Alocasia](../../public/images/catalogue/alocasia-zebrina.webp) | Alocasia zebrina | [David J. Stang](<https://commons.wikimedia.org/wiki/File:Alocasia_zebrina_1zz.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 135,648 |
| [Money Tree](../../public/images/catalogue/pachira-aquatica.webp) | Pachira aquatica | [Dinkun Chen](<https://commons.wikimedia.org/wiki/File:Pachira_aquatica_in_China_(4).jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 501,090 |
| [Swiss Cheese Vine](../../public/images/catalogue/monstera-adansonii.webp) | Monstera adansonii | [Mickaël Schauli](<https://commons.wikimedia.org/wiki/File:Monstera_adansonii_-_Micka%C3%ABl_Schauli_-_1.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 50,970 |
| [Blushing Philodendron](../../public/images/catalogue/philodendron-erubescens.webp) | Philodendron erubescens | [Filo gèn'](<https://commons.wikimedia.org/wiki/File:Philodendron_erubescens_%27Red_Emerald%27_(Araceae).jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 355,262 |
| [Satin Pothos](../../public/images/catalogue/scindapsus-pictus.webp) | Scindapsus pictus | [Umfassender](<https://commons.wikimedia.org/wiki/File:Scindapsus_pictus_2.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 539,352 |
| [Kentia Palm](../../public/images/catalogue/howea-forsteriana.webp) | Howea forsteriana | [Granitethighs](<https://commons.wikimedia.org/wiki/File:Howea_forsteriana_Cemetery_Neds_Beach_Lord_Howe_Island_4June2011.jpg>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | 791,136 |
| [Bamboo Palm](../../public/images/catalogue/chamaedorea-seifrizii.webp) | Chamaedorea seifrizii | [Forest & Kim Starr](<https://commons.wikimedia.org/wiki/File:Starr_070906-8759_Chamaedorea_seifrizii.jpg>) | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) | 464,148 |
| [Mother Fern](../../public/images/catalogue/asplenium-bulbiferum.webp) | Asplenium bulbiferum | [Krzysztof Ziarnek, Kenraiz](<https://commons.wikimedia.org/wiki/File:Asplenium_bulbiferum_kz2.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 1,013,420 |
| [Rabbit’s Foot Fern](../../public/images/catalogue/davallia-fejeensis.webp) | Davallia fejeensis | [Sage Ross](<https://commons.wikimedia.org/wiki/File:Little_fern_accent_planting,_2011-05-29.jpg>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | 327,136 |
| [Delta Maidenhair Fern](../../public/images/catalogue/adiantum-raddianum.webp) | Adiantum raddianum | [Vengolis](<https://commons.wikimedia.org/wiki/File:Adiantum_raddianum_20181125_151313.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 564,800 |
| [Rattlesnake Plant](../../public/images/catalogue/goeppertia-insignis.webp) | Goeppertia insignis | [Mike like0708](<https://commons.wikimedia.org/wiki/File:Calathea_lancifolia_Mos.jpg>) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 459,780 |
| [Fishbone Prayer Plant](../../public/images/catalogue/ctenanthe-burle-marxii.webp) | Ctenanthe burle-marxii | [Mark Pellegrini](<https://commons.wikimedia.org/wiki/File:Ctenanthe_burle-marxii_1.jpg>) | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/) | 484,560 |
| [String of Nickels](../../public/images/catalogue/dischidia-nummularia.webp) | Dischidia nummularia | [Krzysztof Ziarnek, Kenraiz](<https://commons.wikimedia.org/wiki/File:Dischidia_nummularia_kz02.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 255,616 |
| [Lipstick Plant](../../public/images/catalogue/aeschynanthus-radicans.webp) | Aeschynanthus radicans | [Mokkie](<https://commons.wikimedia.org/wiki/File:Lipstick_Plant_(Aeschynanthus_radicans).jpg>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | 264,208 |
| [Goldfish Plant](../../public/images/catalogue/nematanthus-gregarius.webp) | Nematanthus gregarius | [KENPEI](<https://commons.wikimedia.org/wiki/File:Nematanthus_gregarius1.jpg>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | 144,320 |
| [African Violet](../../public/images/catalogue/streptocarpus-ionanthus.webp) | Streptocarpus ionanthus | [Chandralekha CT](<https://commons.wikimedia.org/wiki/File:Streptocarpus_ionanthus_by_Chandralekha_CT.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 446,732 |
| [Xerographic Air Plant](../../public/images/catalogue/tillandsia-xerographica.webp) | Tillandsia xerographica | [Mokkie](<https://commons.wikimedia.org/wiki/File:Tillandsia_xerographica_3.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 412,202 |
| [Spanish Moss](../../public/images/catalogue/tillandsia-usneoides.webp) | Tillandsia usneoides | [Bärbel Miemietz](<https://commons.wikimedia.org/wiki/File:2026-03-25_Orquidario_Palmira_(Boquete)_1410341.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 783,148 |
| [White-topped Pitcher Plant](../../public/images/catalogue/sarracenia-leucophylla.webp) | Sarracenia leucophylla | [incidencematrix](<https://commons.wikimedia.org/wiki/File:A_Gaggle_of_Pitchers_(13183606004).jpg>) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | 305,416 |
| [Round-leaved Sundew](../../public/images/catalogue/drosera-rotundifolia.webp) | Drosera rotundifolia | [Commune de Saint Léger La Montagne](<https://commons.wikimedia.org/wiki/File:CEN_limousin_Drosera_rotundifolia_juin.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 355,850 |
| [Tall Kangaroo Paw](../../public/images/catalogue/anigozanthos-flavidus.webp) | Anigozanthos flavidus | [Agnieszka Kwiecień, Nova](<https://commons.wikimedia.org/wiki/File:Anigozanthos_flavidus_2019-05-29_02.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 97,222 |
| [Coast Banksia](../../public/images/catalogue/banksia-integrifolia.webp) | Banksia integrifolia | [James K. Douch](<https://commons.wikimedia.org/wiki/File:Banksia_integrifolia_361864644.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 557,474 |
| [Rosemary Grevillea](../../public/images/catalogue/grevillea-rosmarinifolia.webp) | Grevillea rosmarinifolia | [Krzysztof Ziarnek, Kenraiz](<https://commons.wikimedia.org/wiki/File:Grevillea_rosmarinifolia_kz04.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 137,406 |
| [Waratah](../../public/images/catalogue/telopea-speciosissima.webp) | Telopea speciosissima | [Casliber](<https://commons.wikimedia.org/wiki/File:Telopea_speciosissima_Ingar_Falls_crop.jpg>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | 227,062 |
| [Geraldton Wax](../../public/images/catalogue/chamelaucium-uncinatum.webp) | Chamelaucium uncinatum | [Forest & Kim Starr](<https://commons.wikimedia.org/wiki/File:Starr_080313-3382_Chamelaucium_uncinatum.jpg>) | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) | 370,126 |
| [Swan River Daisy](../../public/images/catalogue/brachyscome-iberidifolia.webp) | Brachyscome iberidifolia | [Islander61](<https://commons.wikimedia.org/wiki/File:Brachyscome_iberidifolia_after_rain.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 181,510 |
| [Fan Flower](../../public/images/catalogue/scaevola-aemula.webp) | Scaevola aemula | [Aeffenberger](<https://commons.wikimedia.org/wiki/File:Scaevola_aemula,_Strawbery_Banke,_Portsmouth,_NH.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 308,114 |
| [Spiny-headed Mat-rush](../../public/images/catalogue/lomandra-longifolia.webp) | Lomandra longifolia | [Mark Marathon](<https://commons.wikimedia.org/wiki/File:Lomandra_longifolia_habit.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 872,800 |
| [Purple Coral Pea](../../public/images/catalogue/hardenbergia-violacea.webp) | Hardenbergia violacea | [阿橋 HQ](<https://commons.wikimedia.org/wiki/File:Hardenbergia_violacea_%27Bushy_Blue%27_-%E5%8D%97%E9%9F%93%E6%99%A8%E9%9D%9C%E6%A8%B9%E6%9C%A8%E5%9C%92_Garden_of_Morning_Calm,_South_Korea-_(33569826140).jpg>) | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) | 191,440 |
| [Brush Cherry](../../public/images/catalogue/syzygium-australe.webp) | Syzygium australe | [Philmarin](<https://commons.wikimedia.org/wiki/File:Syzygium_australe_-_6.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 363,106 |
| [Purple Coneflower](../../public/images/catalogue/echinacea-purpurea.webp) | Echinacea purpurea | [Emőke Dénes](<https://commons.wikimedia.org/wiki/File:Asterales_-_Echinacea_purpurea_-_3.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 365,364 |
| [Black-eyed Susan](../../public/images/catalogue/rudbeckia-fulgida.webp) | Rudbeckia fulgida | [Dominicus Johannes Bergsma](<https://commons.wikimedia.org/wiki/File:Bloem_van_een_Rudbeckia_fulgida._02-09-2020_(d.j.b.)_01.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 128,556 |
| [Lenten Rose](../../public/images/catalogue/helleborus-orientalis.webp) | Helleborus orientalis | [Dominicus Johannes Bergsma](<https://commons.wikimedia.org/wiki/File:Helleborus_orientalis_02.JPG>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | 206,476 |
| [Woodland Sage](../../public/images/catalogue/salvia-nemorosa.webp) | Salvia nemorosa | [MOs810](<https://commons.wikimedia.org/wiki/File:Botanical_Garden_in_Poznan_(Salvia_nemorosa,_Blauhugel)_(2).jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 855,068 |
| [Large-flowered Tickseed](../../public/images/catalogue/coreopsis-grandiflora.webp) | Coreopsis grandiflora | [Carl Lewis](<https://commons.wikimedia.org/wiki/File:Coreopsis_grandiflora_-_1234391932.jpg>) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | 304,236 |
| [Carnation](../../public/images/catalogue/dianthus-caryophyllus.webp) | Dianthus caryophyllus | [Andy Mabbett](<https://commons.wikimedia.org/wiki/File:BBC_Gardeners_World_-_2017-06-15_-_Andy_Mabbett_-_19.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 174,870 |
| [Sweet Pea](../../public/images/catalogue/lathyrus-odoratus.webp) | Lathyrus odoratus | [Magnus Manske](<https://commons.wikimedia.org/wiki/File:P1000299_Lathyrus_odoratus_(Prince_Edward_of_York)_(Leguminosae)_Flower.JPG>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | 219,864 |
| [Mountain Clematis](../../public/images/catalogue/clematis-montana.webp) | Clematis montana | [Anastasiya Lvova](<https://commons.wikimedia.org/wiki/File:Clematis_montana_in_G%C3%B6ttingen_02.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 471,742 |
| [Star Jasmine](../../public/images/catalogue/trachelospermum-jasminoides.webp) | Trachelospermum jasminoides | [Joanbanjo](<https://commons.wikimedia.org/wiki/File:Flors_de_gesmiler_(Trachelospermum_jasminoides)_darrere_de_l%27esgl%C3%A9sia,_Altea.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 278,236 |
| [Lesser Bougainvillea](../../public/images/catalogue/bougainvillea-glabra.webp) | Bougainvillea glabra | [George E. Koronaios](<https://commons.wikimedia.org/wiki/File:Bougainvillea_(Bougainvillea_Glabra)_in_Athens_on_May_4,_2023.jpg>) | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) | 126,748 |
| [Chives](../../public/images/catalogue/allium-schoenoprasum.webp) | Allium schoenoprasum | [Pohled 111](<https://commons.wikimedia.org/wiki/File:Allium_schoenoprasum_-_pa%C5%BEitka_(%C5%A1nytl%C3%ADk).jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 884,124 |
| [Dill](../../public/images/catalogue/anethum-graveolens.webp) | Anethum graveolens | [H. Zell](<https://commons.wikimedia.org/wiki/File:Anethum_graveolens_002.JPG>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | 416,466 |
| [Lemongrass](../../public/images/catalogue/cymbopogon-citratus.webp) | Cymbopogon citratus | [MiguelGerme](<https://commons.wikimedia.org/wiki/File:Citronnelle_Martinique.JPG>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 908,982 |
| [Lemon Balm](../../public/images/catalogue/melissa-officinalis.webp) | Melissa officinalis | [Rudolphous](<https://commons.wikimedia.org/wiki/File:Katwijk_-_Citroenmelisse_(Melissa_officinalis).jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 462,112 |
| [French Tarragon](../../public/images/catalogue/artemisia-dracunculus.webp) | Artemisia dracunculus | [David J. Stang](<https://commons.wikimedia.org/wiki/File:Artemisia_dracunculus_Sativa_0zz.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 130,700 |
| [Rocket](../../public/images/catalogue/eruca-vesicaria.webp) | Eruca vesicaria | [Peter Burka](<https://commons.wikimedia.org/wiki/File:Arugula_(51107429934).jpg>) | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) | 347,422 |
| [Swiss Chard](../../public/images/catalogue/beta-vulgaris.webp) | Beta vulgaris (Cicla Group) | [James Steakley](<https://commons.wikimedia.org/wiki/File:Beta_vulgaris_subsp._vulgaris_(Swiss_chard).JPG>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 651,722 |
| [Spinach](../../public/images/catalogue/spinacia-oleracea.webp) | Spinacia oleracea | [Rasbak](<https://commons.wikimedia.org/wiki/File:Spinacia_oleracea_Breedblad_scherpzaad.jpg>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | 339,616 |
| [Garden Pea](../../public/images/catalogue/pisum-sativum.webp) | Lathyrus oleraceus | [Rasbak](<https://commons.wikimedia.org/wiki/File:Doperwt_rijserwt_peulen_Pisum_sativum.jpg>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | 260,156 |
| [Common Bean](../../public/images/catalogue/phaseolus-vulgaris.webp) | Phaseolus vulgaris | [Hungda](<https://commons.wikimedia.org/wiki/File:Hoa_v%C3%A0_qu%E1%BA%A3_%C4%91%E1%BA%ADu_c%C3%B4_ve-_Phaseolus_vulgaris.JPG>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | 149,772 |
| [Passion Fruit](../../public/images/catalogue/passiflora-edulis.webp) | Passiflora edulis | [Heydew](<https://commons.wikimedia.org/wiki/File:Passiflora_edulis_flower_and_fruit.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 267,004 |
| [Common Fig](../../public/images/catalogue/ficus-carica.webp) | Ficus carica | [Ryan Hodnett](<https://commons.wikimedia.org/wiki/File:Common_Fig_(Fico)_(Ficus_carica)_-_Cagliari,_Italy_2024-03-26.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 368,076 |
| [Ginger](../../public/images/catalogue/zingiber-officinale.webp) | Zingiber officinale | [Colin Meurk](<https://commons.wikimedia.org/wiki/File:Zingiber_officinale_1123783.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 758,950 |
| [Turmeric](../../public/images/catalogue/curcuma-longa.webp) | Curcuma longa | [Thamizhpparithi Maari](<https://commons.wikimedia.org/wiki/File:A_closeup_of_Turmeric.JPG>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | 903,784 |
| [Fan Aloe](../../public/images/catalogue/kumara-plicatilis.webp) | Kumara plicatilis | [Stan Shebs](<https://commons.wikimedia.org/wiki/File:Aloe_plicatilis_1.jpg>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | 779,568 |
| [Cooper’s Haworthia](../../public/images/catalogue/haworthia-cooperi.webp) | Haworthia cooperi | [Krzysztof Ziarnek, Kenraiz](<https://commons.wikimedia.org/wiki/File:Haworthia_cooperi_kz01.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 333,736 |
| [Star Cactus](../../public/images/catalogue/astrophytum-asterias.webp) | Astrophytum asterias | [c299792458](<https://commons.wikimedia.org/wiki/File:Astrophytum_asterias_15mai2006.jpg>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | 223,240 |
| [Ladyfinger Cactus](../../public/images/catalogue/mammillaria-elongata.webp) | Mammillaria elongata | [Joe Mabel](<https://commons.wikimedia.org/wiki/File:Mammillaria_elongata_3.jpg>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | 691,950 |
| [Fishbone Cactus](../../public/images/catalogue/disocactus-anguliger.webp) | Disocactus anguliger | [Zapyon](<https://commons.wikimedia.org/wiki/File:Epiphyllum_anguliger_flowering_profile.jpg>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | 312,324 |
| [Desert Rose](../../public/images/catalogue/adenium-obesum.webp) | Adenium obesum | [Vee Satayamas](<https://commons.wikimedia.org/wiki/File:Adenium_obesum_flowers_in_Thailand.jpg>) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 199,480 |

## Recent 50 additions

| Local photo | Scientific name | Photographer and source | Licence | Full + thumbnail (bytes) |
| --- | --- | --- | --- | ---: |
| [Crystal Anthurium](../../public/images/catalogue/anthurium-crystallinum.webp) | Anthurium crystallinum | [Rudolphous](<https://commons.wikimedia.org/wiki/File:20210731_Hortus_botanicus_Leiden_-_Anthurium_crystallinum.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 774,404 |
| [Polka Dot Begonia](../../public/images/catalogue/begonia-maculata.webp) | Begonia maculata | [Krzysztof Ziarnek, Kenraiz](<https://commons.wikimedia.org/wiki/File:Begonia_maculata_kz01.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 349,750 |
| [Mini Monstera](../../public/images/catalogue/rhaphidophora-tetrasperma.webp) | Rhaphidophora tetrasperma | [Jule.Kat](<https://commons.wikimedia.org/wiki/File:Rhapidophora_Tetrasperma.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 511,946 |
| [Dragon Tail Plant](../../public/images/catalogue/epipremnum-pinnatum.webp) | Epipremnum pinnatum | [Beah Vega](<https://commons.wikimedia.org/wiki/File:Epipremnum_pinnatum_114866768.jpg>) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 371,072 |
| [Creeping Fig](../../public/images/catalogue/ficus-pumila.webp) | Ficus pumila | [Nativeplants garden](<https://commons.wikimedia.org/wiki/File:Ficus_pumila_(81200).jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 436,846 |
| [Japanese Aralia](../../public/images/catalogue/fatsia-japonica.webp) | Fatsia japonica | [Krzysztof Ziarnek, Kenraiz](<https://commons.wikimedia.org/wiki/File:Fatsia_japonica_kz02.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 458,130 |
| [China Doll Plant](../../public/images/catalogue/radermachera-sinica.webp) | Radermachera sinica | [David J. Stang](<https://commons.wikimedia.org/wiki/File:Radermachera_sinica_5zz.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 230,612 |
| [Ming Aralia](../../public/images/catalogue/polyscias-fruticosa.webp) | Polyscias fruticosa | [Krzysztof Ziarnek, Kenraiz](<https://commons.wikimedia.org/wiki/File:Polyscias_fruticosa_kz1.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 592,788 |
| [Zebra Plant](../../public/images/catalogue/aphelandra-squarrosa.webp) | Aphelandra squarrosa | [Rudolphous](<https://commons.wikimedia.org/wiki/File:Aphelandra_squarrosa_-_Noordwijk_-_Tuincentrum_-_20190825.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 266,012 |
| [Swedish Ivy](../../public/images/catalogue/plectranthus-verticillatus.webp) | Plectranthus verticillatus | [阿橋 HQ](<https://commons.wikimedia.org/wiki/File:%E5%A6%82%E6%84%8F%E8%94%93_Plectranthus_verticillatus_-%E9%A6%99%E6%B8%AF%E5%85%AC%E5%9C%92_Hong_Kong_Park-_(45907962924).jpg>) | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) | 357,072 |
| [Friendship Plant](../../public/images/catalogue/pilea-involucrata.webp) | Pilea involucrata | [Agnieszka Kwiecień, Nova](<https://commons.wikimedia.org/wiki/File:Pilea_involucrata_2021-07-09_02.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 527,308 |
| [Ripple Peperomia](../../public/images/catalogue/peperomia-caperata.webp) | Peperomia caperata | [Lazaregagnidze](<https://commons.wikimedia.org/wiki/File:Peperomia_caperata_Emerald_Ripple_Pepper_%E1%83%9E%E1%83%94%E1%83%9E%E1%83%94%E1%83%A0%E1%83%9D%E1%83%9B%E1%83%98%E1%83%90.JPG>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 368,256 |
| [Peacock Plant](../../public/images/catalogue/goeppertia-makoyana.webp) | Goeppertia makoyana | [KusmSIA Lunsgia](<https://commons.wikimedia.org/wiki/File:HK_Central_%E4%BA%9E%E7%95%A2%E8%AB%BE%E9%81%93_Arbuthnot_Road_%E9%9B%B2%E5%92%B8%E8%A1%97_Wyndham_Street_%E4%B8%AD%E5%A4%AE%E5%BB%A3%E5%A0%B4_The_Centrium_green_leaves_October_2019_SS2_02.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 757,086 |
| [Crocodile Fern](../../public/images/catalogue/microsorum-musifolium.webp) | Microsorum musifolium | [Krzysztof Ziarnek, Kenraiz](<https://commons.wikimedia.org/wiki/File:Microsorum_musifolium_Crocodillus_kz2.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 571,700 |
| [Giant Staghorn Fern](../../public/images/catalogue/platycerium-superbum.webp) | Platycerium superbum | [Eddie Johnston](<https://commons.wikimedia.org/wiki/File:Platycerium_superbum_Kew_Gardens.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 748,510 |
| [Pink Rock Orchid](../../public/images/catalogue/dendrobium-kingianum.webp) | Dendrobium kingianum | [Danny S.](<https://commons.wikimedia.org/wiki/File:Dendrobium_kingianum_2_Palmengarten_Frankfurt_(Main).jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 400,572 |
| [Giant Taro](../../public/images/catalogue/alocasia-macrorrhizos.webp) | Alocasia macrorrhizos | [Kelly2357](<https://commons.wikimedia.org/wiki/File:Alocasia_macrorrhizos_young_2.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 645,528 |
| [Silver Wattle](../../public/images/catalogue/acacia-dealbata.webp) | Acacia dealbata | [JMK](<https://commons.wikimedia.org/wiki/File:Acacia_dealbata,_blomme,_Waterberg.jpg>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | 415,928 |
| [Gungurru](../../public/images/catalogue/eucalyptus-caesia.webp) | Eucalyptus caesia | [Tatiana Gerus from Brisbane, Australia](<https://commons.wikimedia.org/wiki/File:Eucalyptus_caesia_2.jpg>) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | 167,068 |
| [Red Flowering Gum](../../public/images/catalogue/corymbia-ficifolia.webp) | Corymbia ficifolia | [JJ Harrison ( https://www.jjharrison.com.au/ )](<https://commons.wikimedia.org/wiki/File:Corymbia_ficifolia_Flowers.jpg>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | 372,896 |
| [Lemon Myrtle](../../public/images/catalogue/backhousia-citriodora.webp) | Backhousia citriodora | [John Robert McPherson](<https://commons.wikimedia.org/wiki/File:Backhousia_citriodora_flowers,_Palm_Beach_Gold_Coast_IMGP0002.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 221,218 |
| [Coastal Rosemary](../../public/images/catalogue/westringia-fruticosa.webp) | Westringia fruticosa | [John Tann from Sydney, Australia](<https://commons.wikimedia.org/wiki/File:Coastal_rosemary_flower_(3394715030).jpg>) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | 363,586 |
| [Common Correa](../../public/images/catalogue/correa-reflexa.webp) | Correa reflexa | [JJ Harrison ( https://www.jjharrison.com.au/ )](<https://commons.wikimedia.org/wiki/File:Correa_Reflexa.jpg>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | 140,524 |
| [Mānuka](../../public/images/catalogue/leptospermum-scoparium.webp) | Leptospermum scoparium | [Krzysztof Ziarnek, Kenraiz](<https://commons.wikimedia.org/wiki/File:Leptospermum_scoparium_kz2.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 135,252 |
| [Blue Flax-lily](../../public/images/catalogue/dianella-caerulea.webp) | Dianella caerulea | [Harry Rose from South West Rocks, Australia](<https://commons.wikimedia.org/wiki/File:Dianella_caerulea_flower1_(8428896024).jpg>) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | 86,210 |
| [Common Agapanthus](../../public/images/catalogue/agapanthus-praecox.webp) | Agapanthus praecox | [C T Johansson](<https://commons.wikimedia.org/wiki/File:Agapanthus_praecox-IMG_8763.JPG>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 144,330 |
| [Lilyturf](../../public/images/catalogue/liriope-muscari.webp) | Liriope muscari | [Syrio](<https://commons.wikimedia.org/wiki/File:Liriope_muscari,_Institute_for_Nature_Study,_Tokyo_02.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 563,554 |
| [Coral Bells](../../public/images/catalogue/heuchera-sanguinea.webp) | Heuchera sanguinea | [Salicyna](<https://commons.wikimedia.org/wiki/File:Heuchera_sanguinea_2020-06-23_9721.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 515,898 |
| [Fragrant Plantain Lily](../../public/images/catalogue/hosta-plantaginea.webp) | Hosta plantaginea | [LPLT](<https://commons.wikimedia.org/wiki/File:Hosta_plantaginea_2_au_jardin_des_plantes_de_Paris.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 650,338 |
| [Chinese Wisteria](../../public/images/catalogue/wisteria-sinensis.webp) | Wisteria sinensis | [LBM1948](<https://commons.wikimedia.org/wiki/File:Atenas,_Jard%C3%ADn_Nacional_3.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 741,474 |
| [Pink Jasmine](../../public/images/catalogue/jasminum-polyanthum.webp) | Jasminum polyanthum | [KENPEI](<https://commons.wikimedia.org/wiki/File:Jasminum_polyanthum2.jpg>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | 204,752 |
| [Wild Pansy](../../public/images/catalogue/viola-tricolor.webp) | Viola tricolor | [Kora27](<https://commons.wikimedia.org/wiki/File:Auf_dem_Fichtelberg._Erzgebirgskreis,_Sachsen_2H1A6264WI.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 434,264 |
| [Pot Marigold](../../public/images/catalogue/calendula-officinalis.webp) | Calendula officinalis | [Aiwok](<https://commons.wikimedia.org/wiki/File:Calendula_officinalis_1a.JPG>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | 123,716 |
| [Hollyhock](../../public/images/catalogue/alcea-rosea.webp) | Alcea rosea | [松岡明芳](<https://commons.wikimedia.org/wiki/File:2021-06-06_Althaea_rosea_%E3%82%BF%E3%83%81%E3%82%A2%E3%82%AA%E3%82%A4%EF%BC%88%E7%AB%8B%E8%91%B5%E3%80%81%E5%AD%A6%E5%90%8D%EF%BC%9AAlthaea_rosea%E3%80%81%E3%82%B7%E3%83%8E%E3%83%8B%E3%83%A0%EF%BC%9AAlcea_rosea%EF%BC%89DSCF3025.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 769,288 |
| [Carrot](../../public/images/catalogue/daucus-carota-subsp-sativus.webp) | Daucus carota subsp. sativus | [Robert Couse-Baker](<https://commons.wikimedia.org/wiki/File:Bunches_of_carrots.jpg>) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | 608,454 |
| [Radish](../../public/images/catalogue/raphanus-sativus.webp) | Raphanus raphanistrum subsp. sativus | [liz west](<https://commons.wikimedia.org/wiki/File:Radishes_and_a_few_beets.jpg>) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | 444,904 |
| [Onion](../../public/images/catalogue/allium-cepa.webp) | Allium cepa | [H. Zell](<https://commons.wikimedia.org/wiki/File:Allium_cepa_004.JPG>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | 1,007,476 |
| [Garlic](../../public/images/catalogue/allium-sativum.webp) | Allium sativum | [Filo gèn'](<https://commons.wikimedia.org/wiki/File:Allium_sativum_(Amaryllidaceae).jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 562,982 |
| [Eggplant](../../public/images/catalogue/solanum-melongena.webp) | Solanum melongena | [Joanbanjo](<https://commons.wikimedia.org/wiki/File:Alberg%C3%ADnia_a_la_planta,_partida_de_les_Rompudetes,_Gata.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 481,908 |
| [Zucchini](../../public/images/catalogue/cucurbita-pepo.webp) | Cucurbita pepo (Zucchini Group) | [Anitah Pezz](<https://commons.wikimedia.org/wiki/File:Planted_Zucchini.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 423,156 |
| [Sweet Potato](../../public/images/catalogue/ipomoea-batatas.webp) | Ipomoea batatas | [Rudolphous](<https://commons.wikimedia.org/wiki/File:20210605_Hortus_botanicus_Leiden_-_Ipomoea_batatas.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 647,340 |
| [American Cranberry](../../public/images/catalogue/vaccinium-macrocarpon.webp) | Vaccinium macrocarpon | [Ecomare/Sytske Dijksen](<https://commons.wikimedia.org/wiki/File:Ecomare_-_cranberry_in_de_duinen_(cranberry-duinpark-sd).jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 469,560 |
| [String of Buttons](../../public/images/catalogue/crassula-perforata.webp) | Crassula perforata | [Agnieszka Kwiecień, Nova](<https://commons.wikimedia.org/wiki/File:Crassula_perforata_Grubosz_2009-07-11_02.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 226,182 |
| [Silver Dollar Jade](../../public/images/catalogue/crassula-arborescens.webp) | Crassula arborescens | [Agnieszka Kwiecień, Nova](<https://commons.wikimedia.org/wiki/File:Crassula_arborescens_Grubosz_drzewiasty_2023-04-02_03.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 202,142 |
| [Blue Chalksticks](../../public/images/catalogue/curio-repens.webp) | Curio repens | [Krzysztof Golik](<https://commons.wikimedia.org/wiki/File:Senecio_serpens_03.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 600,116 |
| [African Milk Tree](../../public/images/catalogue/euphorbia-trigona.webp) | Euphorbia trigona | [carrotmadman6 from Mauritius](<https://commons.wikimedia.org/wiki/File:Cactus-like_(4563295590).jpg>) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | 388,652 |
| [Crown of Thorns](../../public/images/catalogue/euphorbia-milii.webp) | Euphorbia milii | [Lungjkvgwb](<https://commons.wikimedia.org/wiki/File:HK_TKL_%E8%AA%BF%E6%99%AF%E5%B6%BA_Tiu_Keng_Leung_view_%E7%BF%A0%E5%B6%BA%E8%B7%AF_Chui_Ling_Road_%E9%90%B5%E6%B5%B7%E6%A3%A0_green_plant_n_red_flowers_%E8%99%8E%E5%88%BA%E6%A2%85_Euphorbia_milii_May_2018_IX2_02.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 125,744 |
| [Mother of Thousands](../../public/images/catalogue/kalanchoe-daigremontiana.webp) | Kalanchoe daigremontiana | [Ji-Elle](<https://commons.wikimedia.org/wiki/File:Kalanchoe_daigremontiana-Jardin_botanique_Jean-Marie_Pelt_(2).jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 285,278 |
| [Balloon Cactus](../../public/images/catalogue/parodia-magnifica.webp) | Parodia magnifica | [SKsiddhartthan](<https://commons.wikimedia.org/wiki/File:Baloon_cactus.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 394,890 |
| [Dancing Bones Cactus](../../public/images/catalogue/hatiora-salicornioides.webp) | Hatiora salicornioides | [Frank Vincentz](<https://commons.wikimedia.org/wiki/File:Hatiora_salicornioides_ies2.jpg>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | 86,628 |
