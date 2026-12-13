# Catalogue expansion: 50 new plants

Completed 8 December 2026 on `codex/organic-search-improvements`, starting from `c8620b4`. The working tree was clean and the branch matched its remote at the start. Changes are local; no commit, push or production deployment was performed.

## Catalogue and preservation check

| Measure | Before | After |
| --- | ---: | ---: |
| Botanical plant profiles | 194 | 244 |
| Gardening technique entries | 6 | 6 |
| Total catalogue entries | 200 | 250 |
| Supported languages | 3 | 3 |

Exactly 50 unique plant profiles were added. All 200 previous records, discovery profiles and growing guides match their baseline SHA-256 fingerprints. Existing shared translation strings were preserved. The existing branch's SEO, GEO and AEO implementation remains in place.

The additions cover houseplants, outdoor flowering plants, tropical foliage, succulents and cacti, Australian natives, edible crops and culinary plants. Ten additions have evidence-backed non-toxic classifications for both cats and dogs. Other safety classifications remain source-specific; an unknown status is never treated as safe.

## All 50 plants and image checklist

The [image checklist](image-checklist.md) contains all 50 common names, scientific names, IDs and required JPEG paths, with a checkbox for each asset. A [JSON version](image-checklist.json) is also supplied.

| Group | New plants |
| --- | --- |
| Indoor and tropical — 17 | Crystal Anthurium; Polka Dot Begonia; Mini Monstera; Dragon Tail Plant; Creeping Fig; Japanese Aralia; China Doll Plant; Ming Aralia; Zebra Plant; Swedish Ivy; Friendship Plant; Ripple Peperomia; Peacock Plant; Crocodile Fern; Giant Staghorn Fern; Pink Rock Orchid; Giant Taro |
| Outdoor and flowering — 17 | Silver Wattle; Gungurru; Red Flowering Gum; Lemon Myrtle; Coastal Rosemary; Common Correa; Mānuka; Blue Flax-lily; Common Agapanthus; Lilyturf; Coral Bells; Fragrant Plantain Lily; Chinese Wisteria; Pink Jasmine; Wild Pansy; Pot Marigold; Hollyhock |
| Edibles, succulents and cacti — 16 | Carrot; Radish; Onion; Garlic; Eggplant; Zucchini; Sweet Potato; American Cranberry; String of Buttons; Silver Dollar Jade; Blue Chalksticks; African Milk Tree; Crown of Thorns; Mother of Thousands; Balloon Cactus; Dancing Bones Cactus |

## Content and translation check

Every addition follows the existing plant, cultivation-trait, evidence and growing-guide structures. Each has four planting steps and eight expandable care steps: 600 English instructions, with 600 corresponding instructions in each translated language. English instructions total 333–416 words per plant, in addition to descriptions, filter facts and source references.

Care covers light, watering, seasonal adjustment, temperature and humidity, soil, feeding, pruning, propagation, mature size, container care, pests/diseases and safety. Common and botanical aliases support search. Dimensions distinguish garden, container and wild-plant scope where relevant.

English, French and Simplified Chinese are complete for all 50 profiles, including common names, non-botanical aliases, summaries, descriptions, SEO metadata, trait labels, reference titles and every guide instruction. Scientific names remain Latin. The change adds 100 localized guide files and 443 shared translation entries per translated language. Automated checks verify required keys, Chinese-script content and interpolation consistency; existing shared strings are unchanged.

Three research documents record source choices and important taxonomic or care distinctions:

- [Indoor and tropical research](indoor-research.md)
- [Outdoor and flowering research](outdoor-research.md)
- [Edible, succulent and cactus research](edibles-succulents-research.md)

Sources include RHS, NC State Extension, ASPCA, VPIS, Australian Native Plants Society, Australian National Botanic Gardens, Australian Plants Society NSW, SANBI, NParks and university extension publications. The [source-link audit](source-link-audit.json) checked 137 unique reference URLs: 128 returned HTTP 200 and nine rejected automated HEAD requests with HTTP 403. No reference returned 404 or a server error in the final audit. A 403 is an automated-access limitation, not a successful live availability check.

## Images and FloraView check

No plant images were searched for, downloaded or generated. Every new record uses the established pending-photo convention at `public/images/catalogue/<plant-id>.jpg`. The existing placeholder appears in cards, profiles, comparisons and quiz results without requesting nonexistent photos. No files under `public` were changed.

Add the JPEGs at the checklist paths, then restart the development server or rebuild to refresh image discovery. Stable IDs prepare the profiles for FloraView, but no new cutout registry entries are enabled until suitable transparent assets are supplied. Catalogue JPEGs do not substitute for FloraView cutouts.

## Feature compatibility check

- Search finds every new common name, scientific name, alias and translated common name.
- Every populated advanced-filter facet and numeric interval can retrieve the corresponding new profile. Unsupported safety or temperature values remain unknown and cannot falsely match a known-value filter.
- All 50 are eligible for the existing recommendation quiz and have related-profile links.
- Every new ID works with saved-plant and comparison storage, including sourced comparison facts.
- Existing purchase/affiliate rendering is preserved. New profiles have empty shop URLs until real merchant destinations are supplied; no merchant links or purchase availability were invented.
- Existing image fallbacks and FloraView asset gating remain in place.

## SEO, GEO and AEO check

The build prerenders 801 indexable URLs, including all 750 localized catalogue pages. The additions contribute 150 localized profile routes. Build validation checks sitemap membership, canonical URLs, hreflang, metadata, structured data and local links. It inspected 2,364 JSON-LD documents, 56,460 local references and 804 referenced documents. Robots policy remains unchanged.

Detailed English growing guides remain in six lazy chunks: three previous expansion groups and three new groups. New catalogue data is in a separate approximately 105 kB chunk. The entry chunk is 491,216 bytes (127,312 bytes gzip), and the production build has no 500 kB chunk warning. The baseline size recorded in `baseline.json` came from the pre-existing build artifact, not a fresh baseline build.

## Automated validation

| Check | Result |
| --- | --- |
| Initial `npm test` | 65 passed |
| Initial `npm run lint` | Passed |
| Final `npm test` | 71 passed, zero failed or skipped |
| Final `npm run lint` | Passed, zero warnings |
| Final `npm run build` | Passed; 801 indexable URLs prerendered |
| Final `npm run test:build` | Passed catalogue and search validators |
| `git diff --check` | Passed |
| Existing catalogue preservation | All 200 plant/discovery/guide fingerprints match |
| New identities and translations | Exactly 50 unique additions; complete en/fr/zh-Hans coverage |
| Expanded-guide HTML validation | 330 localized pages, 3,960 guide steps, 12,888 internal links, 330 valid placeholder pages |

The 330 expanded-guide pages include the existing 60 expanded profiles plus the 50 new profiles in three languages. Their count is separate from the 750 total localized catalogue pages.

## Desktop and mobile browser check

Browser smoke tests used the local development build and the final production preview:

- Desktop English Ripple Peperomia profile: placeholder, expanded planting and care, save/remove and comparison/add/remove worked. Existing Monstera saved/comparison selections were retained.
- Mobile English, French and Simplified Chinese profiles: no horizontal overflow at a 390-pixel viewport, no broken images, translated guides expanded correctly. French Mini Monstera and Chinese Ripple Peperomia were inspected.
- Chinese Finder search for 皱叶椒草 combined with low-light, cat-safe and dog-safe filters returned Ripple Peperomia.
- Final production quiz with bright indirect indoor light, temperate climate, flowers and moderate difficulty returned Pink Jasmine, Pink Rock Orchid and Orchid. Both new profiles used placeholders. The results fit the mobile viewport without broken images.
- Final production Pink Jasmine profile loaded its lazy care guide, related links and source references without browser console errors.

These are representative interactive/layout checks. Automated validation, rather than manual browser opening, covers every new localized profile.

## Remaining items and evidence limits

1. Supply the 50 catalogue JPEGs using the checklist. FloraView transparent assets and any desired merchant URLs can be added separately when available.
2. The consulted sources do not establish a reliable two-sided active-growing temperature range for 37 additions or a growth-speed category for seven. Their qualitative temperature, frost and seasonal care is present, and the affected structured facts explicitly show Unknown. Species-specific toxicity also remains Unknown where evidence is insufficient. The [verification results](verification-results.json) list affected IDs for temperature and growth speed.
3. Nine sources restrict automated HEAD access, as recorded above. Their availability cannot be certified by that check.
4. No known failing test, broken new profile route, untranslated required string or layout defect remains from the performed checks. Production deployment has not been performed.

Machine-readable counts and outcomes are in [verification-results.json](verification-results.json). Baseline fingerprints are in `tests/fixtures/catalogue-before-50.json`; translation preservation is recorded in [translation-merge-audit.json](translation-merge-audit.json).
