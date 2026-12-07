# Floraseek catalogue expansion — completion report

Completed and verified on 7 December 2026, on local branch `codex/organic-search-improvements`. All work remains uncommitted. Nothing was pushed or deployed.

## Result and preservation

Exactly **200 unique catalogue entries** now exist: the original 140 plus **60 new botanical profiles**. The original catalogue includes six gardening techniques, so the final composition is **194 botanical profiles and six retained techniques**, not 200 biological species. Some original botanical profiles describe a genus. This preserves the requested original content instead of silently replacing it.

All original 140 full profile objects, including their existing guides, match the committed baseline byte-for-byte after JSON serialization. An independent check confirmed the fixture hashes against commit `3680c2e96432e3be1c94f18b8d1ed08118be3b02`. IDs, names and slugs are unique; all 60 additions have distinct scientific identities and avoid the existing taxon entries.

The additions cover 16 Houseplants, 10 Flowers, nine Trees & Shrubs, 14 Edible Plants, six Succulents and five Special Plants. These include Australian natives, palms, ferns, flowering houseplants, climbers, air plants, carnivorous plants, herbs, edible crops and unusual succulents. Selection prioritised practical use and gaps in the existing catalogue; no commercial keyword-volume data or traffic-growth claim is implied.

## Chinese prerequisite

The previous Simplified Chinese task was completed and reverified before expansion. Its 40 baseline tests, lint and 465-URL build passed. The remaining FloraView download check was resolved through the Chinese sample-room workflow: the browser downloaded a 1600 × 1067 RGBA PNG. The receipt is recorded in [the Chinese progress document](../simplified-chinese-progress.md). That existing feature test did not fetch or create any new catalogue plant assets.

## Profile depth and research

Each addition has English identity and aliases, a distinct description, category/difficulty/climate, unique SEO copy, source-backed discovery traits, and **four planting steps plus eight care steps**. English instruction/note text totals 262–355 words per guide, in addition to the profile description and structured facts. There are 720 new English planting/care steps and 2,160 rendered steps across three languages.

The guides address light, watering, drainage/soil, temperature/humidity, feeding, propagation, repotting or crop root management, seasonal care, pests/diseases, problems and safety. Profiles expose the applicable structured growing facts and retain the existing expandable planting/care controls. Temperatures represent practical active-growth guidance, with frost and dormancy handled separately. Seasonal wording works in both hemispheres.

Primary research includes RHS, Australian National Botanic Gardens, ANPSA, university extension services, Kew, NParks, SANBI, ASPCA and specialist botanical institutions. Each guide links to its references; pet-safety traits retain their source attribution. Independent reviews checked the three content groups and sampled the safety/seasonal/taxonomic translations.

Research details and per-plant references:

- [Indoor and specialist plants](indoor-research.md)
- [Outdoor and Australian garden plants](outdoor-research.md)
- [Edible plants and succulents](edibles-succulents-research.md)

A Swiss chard trait was corrected from perennial to an herb classification consistent with its biennial lifecycle. Scientific aliases are retained where useful: for example `Pisum sativum` remains searchable for garden pea, whose displayed accepted name is `Lathyrus oleraceus`.

## Translation coverage

All 60 additions are complete in **English, French and Simplified Chinese**. Existing English-keyed shared catalogs and per-profile guide catalogs are retained. There are 120 new translated guide files: 60 French and 60 Simplified Chinese. Shared catalogs include names/aliases, descriptions, guide reference titles, fact labels, filter values, recommendation text and unique SEO titles/descriptions. Scientific names remain unchanged.

Automated checks cover all 200 profiles and guides, translation key/placeholder parity, metadata and user-facing strings. An independent search audit checked 867 English/localised/scientific/alias query cases in both simple and advanced search. Spanish and Traditional Chinese drafts were not changed or published.

## Feature integration

| Feature | Verified result |
| --- | --- |
| Search | All 60 additions match English names, scientific names, aliases and translated names. Chinese alias 豪威椰子 returned Kentia in the browser. |
| Basic and advanced filters | New category, light, water, placement, soil, dimensions and supported safety traits participate in the existing filters and facet counts. Unknown safety is not treated as safe. |
| Recommendation quiz | Enumerated all 720 real answer combinations. All 60 additions are eligible candidates; 35 distinct additions appear in actual top-three results, across 449 combinations. French browser flow recommended the new bamboo palm. |
| Comparison | Original/new mixed selections show scientific identities, care traits and formatted dimensions. Fixed and regression-tested an integration issue that initially showed known original traits as Unknown. |
| Saved plants | All 60 IDs passed storage round-trips. Browser-saved chard and Kentia persisted across reload and language switching. |
| Profiles and related plants | All 180 new language-specific profile pages contain meaningful prerendered descriptions, facts, guides and internal links. Related recommendations now prioritise the same plant category. |
| Recommendation guides | Added Kentia, African violet and lipstick plant to the indoor guide; Lomandra, Cooper’s haworthia and woodland sage to the low-maintenance guide. Existing recommendations remain. |
| Shopping | Existing affiliate functionality remains. New plants have no invented affiliate destinations or misleading purchase buttons. |
| Images and FloraView | Consistent neutral placeholders; no missing-file image requests. No new FloraView actions appear without transparent cutouts. |
| Language switching | French/Chinese profile, search, saved and comparison content verified; scientific names and selected IDs remain stable. Existing route/query/fragment behavior is covered by regression tests. |

## SEO and production output

The build generates **645 indexable URLs**, up from 465: 215 per language. All **180 new localized profile pages** have unique translated titles/descriptions, self-referencing canonical URLs, reciprocal English/French/zh-Hans/x-default hreflang, sitemap entries and appropriate JSON-LD. Scientific names and aliases enrich profile metadata. Pending photographs are omitted from image structured data until actual files exist.

Prerendering resolves the same lazy guide loader used by browser navigation, so complete care information is available in HTML. Existing aliases, noindex exclusions, robots behavior and SEO tests remain intact. The generated-page audit validated 2,160 localized guide steps and **6,498 internal links** with no missing internal targets.

## Images: filenames and full paths

No plant images were searched, downloaded, generated or reused. All 60 expected files are currently absent by design. Add each JPEG at the exact path below, then restart the development server or rebuild production. File detection automatically replaces the corresponding placeholder. These JPEGs do not enable FloraView; that feature still requires its separate registered transparent cutout.

The same list, translated names and all profile URLs are available in [image-manifest.json](image-manifest.json).

1. **Zebra Alocasia** — *Alocasia zebrina*
   - Filename: `alocasia-zebrina.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/alocasia-zebrina.jpg`
   - Served path: `/images/catalogue/alocasia-zebrina.jpg`

2. **Money Tree** — *Pachira aquatica*
   - Filename: `pachira-aquatica.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/pachira-aquatica.jpg`
   - Served path: `/images/catalogue/pachira-aquatica.jpg`

3. **Swiss Cheese Vine** — *Monstera adansonii*
   - Filename: `monstera-adansonii.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/monstera-adansonii.jpg`
   - Served path: `/images/catalogue/monstera-adansonii.jpg`

4. **Blushing Philodendron** — *Philodendron erubescens*
   - Filename: `philodendron-erubescens.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/philodendron-erubescens.jpg`
   - Served path: `/images/catalogue/philodendron-erubescens.jpg`

5. **Satin Pothos** — *Scindapsus pictus*
   - Filename: `scindapsus-pictus.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/scindapsus-pictus.jpg`
   - Served path: `/images/catalogue/scindapsus-pictus.jpg`

6. **Kentia Palm** — *Howea forsteriana*
   - Filename: `howea-forsteriana.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/howea-forsteriana.jpg`
   - Served path: `/images/catalogue/howea-forsteriana.jpg`

7. **Bamboo Palm** — *Chamaedorea seifrizii*
   - Filename: `chamaedorea-seifrizii.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/chamaedorea-seifrizii.jpg`
   - Served path: `/images/catalogue/chamaedorea-seifrizii.jpg`

8. **Mother Fern** — *Asplenium bulbiferum*
   - Filename: `asplenium-bulbiferum.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/asplenium-bulbiferum.jpg`
   - Served path: `/images/catalogue/asplenium-bulbiferum.jpg`

9. **Rabbit’s Foot Fern** — *Davallia fejeensis*
   - Filename: `davallia-fejeensis.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/davallia-fejeensis.jpg`
   - Served path: `/images/catalogue/davallia-fejeensis.jpg`

10. **Delta Maidenhair Fern** — *Adiantum raddianum*
   - Filename: `adiantum-raddianum.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/adiantum-raddianum.jpg`
   - Served path: `/images/catalogue/adiantum-raddianum.jpg`

11. **Rattlesnake Plant** — *Goeppertia insignis*
   - Filename: `goeppertia-insignis.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/goeppertia-insignis.jpg`
   - Served path: `/images/catalogue/goeppertia-insignis.jpg`

12. **Fishbone Prayer Plant** — *Ctenanthe burle-marxii*
   - Filename: `ctenanthe-burle-marxii.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/ctenanthe-burle-marxii.jpg`
   - Served path: `/images/catalogue/ctenanthe-burle-marxii.jpg`

13. **String of Nickels** — *Dischidia nummularia*
   - Filename: `dischidia-nummularia.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/dischidia-nummularia.jpg`
   - Served path: `/images/catalogue/dischidia-nummularia.jpg`

14. **Lipstick Plant** — *Aeschynanthus radicans*
   - Filename: `aeschynanthus-radicans.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/aeschynanthus-radicans.jpg`
   - Served path: `/images/catalogue/aeschynanthus-radicans.jpg`

15. **Goldfish Plant** — *Nematanthus gregarius*
   - Filename: `nematanthus-gregarius.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/nematanthus-gregarius.jpg`
   - Served path: `/images/catalogue/nematanthus-gregarius.jpg`

16. **African Violet** — *Streptocarpus ionanthus*
   - Filename: `streptocarpus-ionanthus.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/streptocarpus-ionanthus.jpg`
   - Served path: `/images/catalogue/streptocarpus-ionanthus.jpg`

17. **Xerographic Air Plant** — *Tillandsia xerographica*
   - Filename: `tillandsia-xerographica.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/tillandsia-xerographica.jpg`
   - Served path: `/images/catalogue/tillandsia-xerographica.jpg`

18. **Spanish Moss** — *Tillandsia usneoides*
   - Filename: `tillandsia-usneoides.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/tillandsia-usneoides.jpg`
   - Served path: `/images/catalogue/tillandsia-usneoides.jpg`

19. **White-topped Pitcher Plant** — *Sarracenia leucophylla*
   - Filename: `sarracenia-leucophylla.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/sarracenia-leucophylla.jpg`
   - Served path: `/images/catalogue/sarracenia-leucophylla.jpg`

20. **Round-leaved Sundew** — *Drosera rotundifolia*
   - Filename: `drosera-rotundifolia.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/drosera-rotundifolia.jpg`
   - Served path: `/images/catalogue/drosera-rotundifolia.jpg`

21. **Tall Kangaroo Paw** — *Anigozanthos flavidus*
   - Filename: `anigozanthos-flavidus.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/anigozanthos-flavidus.jpg`
   - Served path: `/images/catalogue/anigozanthos-flavidus.jpg`

22. **Coast Banksia** — *Banksia integrifolia*
   - Filename: `banksia-integrifolia.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/banksia-integrifolia.jpg`
   - Served path: `/images/catalogue/banksia-integrifolia.jpg`

23. **Rosemary Grevillea** — *Grevillea rosmarinifolia*
   - Filename: `grevillea-rosmarinifolia.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/grevillea-rosmarinifolia.jpg`
   - Served path: `/images/catalogue/grevillea-rosmarinifolia.jpg`

24. **Waratah** — *Telopea speciosissima*
   - Filename: `telopea-speciosissima.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/telopea-speciosissima.jpg`
   - Served path: `/images/catalogue/telopea-speciosissima.jpg`

25. **Geraldton Wax** — *Chamelaucium uncinatum*
   - Filename: `chamelaucium-uncinatum.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/chamelaucium-uncinatum.jpg`
   - Served path: `/images/catalogue/chamelaucium-uncinatum.jpg`

26. **Swan River Daisy** — *Brachyscome iberidifolia*
   - Filename: `brachyscome-iberidifolia.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/brachyscome-iberidifolia.jpg`
   - Served path: `/images/catalogue/brachyscome-iberidifolia.jpg`

27. **Fan Flower** — *Scaevola aemula*
   - Filename: `scaevola-aemula.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/scaevola-aemula.jpg`
   - Served path: `/images/catalogue/scaevola-aemula.jpg`

28. **Spiny-headed Mat-rush** — *Lomandra longifolia*
   - Filename: `lomandra-longifolia.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/lomandra-longifolia.jpg`
   - Served path: `/images/catalogue/lomandra-longifolia.jpg`

29. **Purple Coral Pea** — *Hardenbergia violacea*
   - Filename: `hardenbergia-violacea.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/hardenbergia-violacea.jpg`
   - Served path: `/images/catalogue/hardenbergia-violacea.jpg`

30. **Brush Cherry** — *Syzygium australe*
   - Filename: `syzygium-australe.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/syzygium-australe.jpg`
   - Served path: `/images/catalogue/syzygium-australe.jpg`

31. **Purple Coneflower** — *Echinacea purpurea*
   - Filename: `echinacea-purpurea.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/echinacea-purpurea.jpg`
   - Served path: `/images/catalogue/echinacea-purpurea.jpg`

32. **Black-eyed Susan** — *Rudbeckia fulgida*
   - Filename: `rudbeckia-fulgida.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/rudbeckia-fulgida.jpg`
   - Served path: `/images/catalogue/rudbeckia-fulgida.jpg`

33. **Lenten Rose** — *Helleborus orientalis*
   - Filename: `helleborus-orientalis.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/helleborus-orientalis.jpg`
   - Served path: `/images/catalogue/helleborus-orientalis.jpg`

34. **Woodland Sage** — *Salvia nemorosa*
   - Filename: `salvia-nemorosa.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/salvia-nemorosa.jpg`
   - Served path: `/images/catalogue/salvia-nemorosa.jpg`

35. **Large-flowered Tickseed** — *Coreopsis grandiflora*
   - Filename: `coreopsis-grandiflora.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/coreopsis-grandiflora.jpg`
   - Served path: `/images/catalogue/coreopsis-grandiflora.jpg`

36. **Carnation** — *Dianthus caryophyllus*
   - Filename: `dianthus-caryophyllus.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/dianthus-caryophyllus.jpg`
   - Served path: `/images/catalogue/dianthus-caryophyllus.jpg`

37. **Sweet Pea** — *Lathyrus odoratus*
   - Filename: `lathyrus-odoratus.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/lathyrus-odoratus.jpg`
   - Served path: `/images/catalogue/lathyrus-odoratus.jpg`

38. **Mountain Clematis** — *Clematis montana*
   - Filename: `clematis-montana.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/clematis-montana.jpg`
   - Served path: `/images/catalogue/clematis-montana.jpg`

39. **Star Jasmine** — *Trachelospermum jasminoides*
   - Filename: `trachelospermum-jasminoides.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/trachelospermum-jasminoides.jpg`
   - Served path: `/images/catalogue/trachelospermum-jasminoides.jpg`

40. **Lesser Bougainvillea** — *Bougainvillea glabra*
   - Filename: `bougainvillea-glabra.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/bougainvillea-glabra.jpg`
   - Served path: `/images/catalogue/bougainvillea-glabra.jpg`

41. **Chives** — *Allium schoenoprasum*
   - Filename: `allium-schoenoprasum.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/allium-schoenoprasum.jpg`
   - Served path: `/images/catalogue/allium-schoenoprasum.jpg`

42. **Dill** — *Anethum graveolens*
   - Filename: `anethum-graveolens.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/anethum-graveolens.jpg`
   - Served path: `/images/catalogue/anethum-graveolens.jpg`

43. **Lemongrass** — *Cymbopogon citratus*
   - Filename: `cymbopogon-citratus.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/cymbopogon-citratus.jpg`
   - Served path: `/images/catalogue/cymbopogon-citratus.jpg`

44. **Lemon Balm** — *Melissa officinalis*
   - Filename: `melissa-officinalis.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/melissa-officinalis.jpg`
   - Served path: `/images/catalogue/melissa-officinalis.jpg`

45. **French Tarragon** — *Artemisia dracunculus*
   - Filename: `artemisia-dracunculus.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/artemisia-dracunculus.jpg`
   - Served path: `/images/catalogue/artemisia-dracunculus.jpg`

46. **Rocket** — *Eruca vesicaria*
   - Filename: `eruca-vesicaria.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/eruca-vesicaria.jpg`
   - Served path: `/images/catalogue/eruca-vesicaria.jpg`

47. **Swiss Chard** — *Beta vulgaris (Cicla Group)*
   - Filename: `beta-vulgaris.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/beta-vulgaris.jpg`
   - Served path: `/images/catalogue/beta-vulgaris.jpg`

48. **Spinach** — *Spinacia oleracea*
   - Filename: `spinacia-oleracea.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/spinacia-oleracea.jpg`
   - Served path: `/images/catalogue/spinacia-oleracea.jpg`

49. **Garden Pea** — *Lathyrus oleraceus*
   - Filename: `pisum-sativum.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/pisum-sativum.jpg`
   - Served path: `/images/catalogue/pisum-sativum.jpg`

50. **Common Bean** — *Phaseolus vulgaris*
   - Filename: `phaseolus-vulgaris.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/phaseolus-vulgaris.jpg`
   - Served path: `/images/catalogue/phaseolus-vulgaris.jpg`

51. **Passion Fruit** — *Passiflora edulis*
   - Filename: `passiflora-edulis.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/passiflora-edulis.jpg`
   - Served path: `/images/catalogue/passiflora-edulis.jpg`

52. **Common Fig** — *Ficus carica*
   - Filename: `ficus-carica.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/ficus-carica.jpg`
   - Served path: `/images/catalogue/ficus-carica.jpg`

53. **Ginger** — *Zingiber officinale*
   - Filename: `zingiber-officinale.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/zingiber-officinale.jpg`
   - Served path: `/images/catalogue/zingiber-officinale.jpg`

54. **Turmeric** — *Curcuma longa*
   - Filename: `curcuma-longa.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/curcuma-longa.jpg`
   - Served path: `/images/catalogue/curcuma-longa.jpg`

55. **Fan Aloe** — *Kumara plicatilis*
   - Filename: `kumara-plicatilis.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/kumara-plicatilis.jpg`
   - Served path: `/images/catalogue/kumara-plicatilis.jpg`

56. **Cooper’s Haworthia** — *Haworthia cooperi*
   - Filename: `haworthia-cooperi.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/haworthia-cooperi.jpg`
   - Served path: `/images/catalogue/haworthia-cooperi.jpg`

57. **Star Cactus** — *Astrophytum asterias*
   - Filename: `astrophytum-asterias.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/astrophytum-asterias.jpg`
   - Served path: `/images/catalogue/astrophytum-asterias.jpg`

58. **Ladyfinger Cactus** — *Mammillaria elongata*
   - Filename: `mammillaria-elongata.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/mammillaria-elongata.jpg`
   - Served path: `/images/catalogue/mammillaria-elongata.jpg`

59. **Fishbone Cactus** — *Disocactus anguliger*
   - Filename: `disocactus-anguliger.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/disocactus-anguliger.jpg`
   - Served path: `/images/catalogue/disocactus-anguliger.jpg`

60. **Desert Rose** — *Adenium obesum*
   - Filename: `adenium-obesum.jpg`
   - Full path: `/Users/ylz/Documents/GitHub/floraseek/public/images/catalogue/adenium-obesum.jpg`
   - Served path: `/images/catalogue/adenium-obesum.jpg`

## Automated and browser verification

| Check | Result |
| --- | --- |
| `npm test` | **45 passed, 0 failed, 0 skipped** |
| `npm run lint` | Passed with zero warnings |
| `npm run build` | Passed; 645 indexable prerendered URLs |
| `npm run test:build` | Passed; 180 new localized pages, 2,160 guide steps, 6,498 internal links, 180 placeholder pages |
| `git diff --check` | Passed |
| Original data preservation | 140/140 serialized profile hashes match independently extracted committed HEAD |
| Unique catalogue validation | 200 distinct IDs, common names and slugs; 60 new scientific identities |
| Responsive browser checks | Desktop 1440px, tablet 768px, mobile 390px and 320px; no document-width overflow on checked profiles. Mobile comparison table scrolls within its region. |
| Production browser logs | Zero observed errors or warnings; no broken images on checked pages |
| Image/Spanish/dependency scope | No changed image binaries, Spanish changes or added dependencies |

The production browser was exercised at `http://127.0.0.1:4176`. Checks included Chinese edible and indoor profiles, an English Australian native profile, French saved/comparison and quiz flows, care expansion, translated alias search, animal-safety filtering and both expanded recommendation guides. The earlier development-browser checks also covered translated profiles at the same responsive sizes.

The external reference audit checked **129 unique URLs**: **124 returned HTTP 200; five returned HTTP 403 to the automated client**. The restricted Kew, UMN, SANBI and NSW DPI references were corroborated through accessible or indexed primary-source text. No claim is made that these five passed direct HTTP checks. The three IFAS links that initially redirected repeatedly were replaced or removed in favour of working official sources. See [source-link-audit.json](source-link-audit.json).

Machine-readable receipts: [verification-results.json](verification-results.json) and [performance-audit.json](performance-audit.json).

## Performance

New English guides are split into three route-loaded chunks, and new French/Chinese guides retain per-profile lazy loading. The comparison page and discovery data load when needed. No dependencies were added.

The entry bundle is **467,926 bytes raw / 120,721 bytes gzip**, compared with approximately 351.59 kB raw / 96.79 kB gzip before expansion: about **23.93 kB additional compressed entry code/data** for the larger catalogue. This is a measurable increase; the much larger guide text is kept out of the entry bundle. The discovery chunk is 119.26 kB raw / 19.75 kB gzip and remains lazy.

Local Node microbenchmarks used 150 warmups and 1,200 samples per operation:

| Operation | Original 140 median | Final 200 median | Final 200 p95 |
| --- | ---: | ---: | ---: |
| Simple search | 0.854 ms | 1.497 ms | 1.685 ms |
| Basic filtering | 0.0034 ms | 0.0049 ms | 0.0075 ms |
| Advanced search with facet counts | 0.203 ms | 0.307 ms | 0.723 ms |
| Quiz top three | 0.0177 ms | 0.0222 ms | 0.0622 ms |

These are local operation timings, not browser network or hosting latency guarantees. The browser remained responsive during the tested flows. Finder retains incremental result rendering.

## Remaining limitations and release status

- The requested photographs remain pending. The placeholders and exact future paths are implemented and verified.
- Reliable species-level mature dimensions were not available for **Dischidia nummularia** from the reviewed NParks/RHS/CSIRO material. Its height/width remain explicitly Unknown, and its guide explains this. A named dwarf cultivar’s dimensions were not substituted for the species.
- Safety stays Unknown where the reviewed evidence does not establish it. Human edibility is not treated as proof of cat/dog safety.
- The six original technique entries are preserved. Their 72 pre-existing quiz combinations with a specific light/placement choice still return no suitable result; there are **zero newly empty combinations**.
- Five external references restrict automated HTTP access as described above. Their source text was verified, but third-party availability is outside this repository.
- This implementation was tested locally and built for production. Deployment and live hosting-specific HTTP checks remain subject to your explicit release approval. No commit, push or deployment was performed.

## Files created and modified

The full path/status inventory is in [changed-files.json](changed-files.json). Principal groups:

- Data: three new species/trait modules plus `src/data/expansion/index.js`; three English guide modules and `src/data/guides/load.js`; integration in `plants.js`, `discovery.js` and `recommendations.js`.
- UI: `PlantGrowingFacts.jsx`, `PlantImage.jsx`, `PlantPage.jsx`, `ComparePage.jsx`, `IndoorPlantsPage.jsx` and responsive styles.
- Loading/SEO: `App.jsx`, `main.jsx`, `entry-server.jsx`, `toolRoutes.js`, `i18n/resources.js`, `utils/meta.js` and `vite.config.js`.
- Utilities: `plantFacts.js`, `plantImages.js` and comparison support.
- Languages: four updated shared catalogs per translated language and 60 new `guide-<id>.json` files per language.
- Tests/build: `tests/catalogueExpansion.test.js`, baseline fixture, existing Chinese/French/guide tests, `scripts/validate-catalogue-build.mjs` and the `test:build` package script.
- Documentation: README, completed Chinese verification receipt, three research documents, this report and its image/source/performance/verification/file inventories.
