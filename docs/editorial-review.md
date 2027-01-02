# Floraseek editorial and horticultural review

**2 January 2027 · [Testing preview](https://floraseek-m8yepbuz7-floraseek.vercel.app/) · `de9bd12` · Independent decisions pending.** This is a first-pass source and language review. No external reviewer was contacted. The [release report](release-readiness.md) records technical verification. The [FloraDoctor register](floradoctor.md#editorial-review-before-public-use) still governs publication.

## Scope and results

| Check | Coverage | Finding |
| --- | --- | --- |
| Translation files | 320 French and 320 Simplified Chinese JSON files, 9,009 and 9,129 entries respectively | No empty values or placeholder discrepancies. The initial duplicate-key scan found none. Differences in digits included written numbers, repeated dimensions and 80 megapixels expressed as 8,000 ten-thousands of pixels in Chinese. |
| Plant choices | 310 entries in each language | Both French palm labels read *Palmier bambou*. Standalone choices now include *Rhapis excelsa* or *Chamaedorea seifrizii*. Both remain searchable by the existing common name. A nickname still takes precedence. |
| Published instructions | 2,717 steps and 72 notes in each language | Compared the title, instruction and optional note in order within the actual planting and care lists on 930 generated pages. All 8,151 steps and 216 notes matched. This verifies delivery of the approved strings. Meaning and regional suitability still need editorial review. |
| Sources | 685 guide references per language across 575 distinct URLs | Verified 2,055 rendered citations against their guide records. The localized NC State publisher label covers 119 French references that previously relied on English fallback. The focused source checks below cover a sample of the external pages. |
| Safety and edibility | 135 cat, 134 dog, 93 human and 53 edible-part fields | Each value had a named taxon and HTTPS source. No conflicting statuses for the same animal and profile. A missing field means unknown. A citation alone cannot validate a safety claim. |
| Hosted comparison | 33 pages in total | Compared main text on both palms, French tarragon, Jack-in-the-pulpit, giant taro, sago palm, eastern bluestar, blue false indigo, cardinal flower, the pet guide and the beginner article against the independent local archive in all three languages. All matched. |

## French giant taro

The project owner approved a correction to the [French profile description](https://floraseek-m8yepbuz7-floraseek.vercel.app/fr/plants/alocasia-macrorrhizos). The [Royal Horticultural Society](https://www.rhs.org.uk/plants/197177/alocasia-macrorrhizos/details) identifies ingestion as a hazard. The new 156-character description places the warning first.

> L’alocasia géant est toxique en cas d’ingestion. Ne le confondez pas avec le taro comestible. Conseils d’arrosage, d’espacement et de division des rhizomes.

Verified all three copies in the built and hosted page, covering the standard description, Open Graph and the JSON-LD WebPage. Tested Finder navigation and reload in all three languages. Page titles, canonical URLs, alternates, visible guide text and the English and Chinese descriptions are unchanged. Search engines may choose a different snippet.

## Language and safety decisions

- **Suspected pet poisoning.** The old [pet guidance](https://floraseek-m8yepbuz7-floraseek.vercel.app/pet-safe-houseplants) could be read as waiting for illness. All three editions now advise immediate veterinary contact on suspected ingestion of a toxic plant, including when the pet appears well. The wording follows [ASPCA Animal Poison Control](https://www.aspca.org/news/what-do-if-your-pet-poisoned). Keep the distinction between ingestion toxicity, irritation and edibility.
- **Species scope.** The ASPCA species entries support the recommendation for [spider plant](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/spider-plant), [parlor palm](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/parlor-palm) and [cast iron plant](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/cast-iron-plant) for cats and dogs. For the French and Chinese [bamboo palm](https://floraseek-m8yepbuz7-floraseek.vercel.app/fr/plants/chamaedorea-seifrizii) precaution, named the different species *Chamaedorea elegans* explicitly. Do not transfer its rating to [bamboo palm](https://plants.ces.ncsu.edu/plants/chamaedorea-seifrizii/) or [lady palm](https://plants.ces.ncsu.edu/plants/rhapis-excelsa/).
- **Risk language.** Checked the cat and dog warnings against ASPCA records for [sago palm](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/sago-palm), [golden pothos](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/golden-pothos), [peace lily](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/peace-lily) and [snake plant](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/snake-plant). The last listing uses the older genus *Sansevieria*. Clarified ingestion risk, possible irritation and separation from edible taro in both translations of the [giant taro guide](https://floraseek-m8yepbuz7-floraseek.vercel.app/zh-hans/plants/alocasia-macrorrhizos) using the [RHS species record](https://www.rhs.org.uk/plants/197177/alocasia-macrorrhizos/details).
- **Water and light.** Removed the unsupported claim about the cause of most beginner problems. The [beginner article](https://floraseek-m8yepbuz7-floraseek.vercel.app/blog/7-easy-houseplants-for-beginners) separates reminders from watering decisions. A drooping peace lily needs a moisture check. Both dryness and excess water can produce that appearance. See Maryland Extension on [watering](https://www.extension.umd.edu/resource/watering-indoor-plants) and [excess moisture](https://extension.umd.edu/resource/overwatered-indoor-plants).
- **FloraDoctor revision 1.** Rechecked all five [preview patterns](floradoctor.md#evidence-register). Maryland describes wilt under both moisture extremes and associates salt deposits with brown tips. [Minnesota Extension](https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/lighting-for-indoor-plants) describes greater spacing between nodes, leaf colour and loss in low light and bleaching with excessive light. A single sign cannot determine a cause. The revised translations ask about wetness without assuming overwatering, and compare spacing on new and older growth. The public form describes observations and privacy. The public result withholds patterns for all 46,080 response combinations. Rapid decline takes priority over matching rules in local review only.

## Ten additional perennial profiles

These checks compare selected claims with the cited NC State accounts. Extension examples reflect particular growing conditions. Reviewers should consider local seasons, invasive status and cultivar variation before extending a claim to another region.

| Source | Claim checked |
| --- | --- |
| [Amsonia tabernaemontana](https://plants.ces.ncsu.edu/plants/amsonia-tabernaemontana/) | Shade can contribute to leaning. Handle broken stems cautiously because of the latex. |
| [Baptisia australis](https://plants.ces.ncsu.edu/plants/baptisia-australis/) | Sunny position, mature space and ingestion precautions. Leave dog status unknown where the evidence is incomplete. |
| [Anacis verticillata](https://plants.ces.ncsu.edu/plants/anacis-verticillata/) | Retain *Coreopsis verticillata* for nursery searches. Check lean soil and drainage. |
| [Echinacea pallida](https://plants.ces.ncsu.edu/plants/echinacea-pallida/) | Sun, drainage and care around the taproot. |
| [Gaillardia aristata](https://plants.ces.ncsu.edu/plants/gaillardia-aristata/) | Drainage, dry-site tolerance and possible irritation from plant hairs. |
| [Liatris spicata](https://plants.ces.ncsu.edu/plants/liatris-spicata/) | This species can grow in moister soil than some relatives. Keep drainage in view. |
| [Lobelia cardinalis](https://plants.ces.ncsu.edu/plants/lobelia-cardinalis/) | Retain moisture and ingestion warnings. Allow for afternoon shade in hot summers. |
| [Penstemon digitalis](https://plants.ces.ncsu.edu/plants/penstemon-digitalis/) | Distinguish this species from *Digitalis* when exchanging plants. |
| [Phlox subulata](https://plants.ces.ncsu.edu/plants/phlox-subulata/) | Sun, freely draining soil and trimming after flowering. |
| [Tiarella cordifolia](https://plants.ces.ncsu.edu/plants/tiarella-cordifolia/) | Shade, moisture and the need for genetically distinct plants for reliable seed production. |

## Independent review workflow

Run from the project root to generate an offline reader outside the deployed directory. Use a new temporary directory and keep the file private because it contains unreleased examples.

```sh
review_dir=$(mktemp -d)
node scripts/review-content.mjs > "$review_dir/floraseek-review.html"
printf '%s\n' "$review_dir/floraseek-review.html"
```

The reader uses the [14 test fixtures](../tests/fixtures/doctor-cases.js) and 310 profiles. It includes the 170 custom SEO title and description pairs in all three languages. Filter by common name, scientific name or case. It displays the last application source commit (`de9bd12` for this candidate). A source link opens only on request. Notes and decisions belong in a separate review record. The reader does not submit, store or certify decisions.

1. Compare each fixture's public notice with the local summary, applicable evidence, next observation and referral. Check the blank case, rapid progression, disagreement, other settings, absent evidence and multiple possible explanations first.
2. Review safety copy, plant identification, local terminology, units, seasonal assumptions and all qualifiers in context. Check long text at narrow widths on the [French](https://floraseek-m8yepbuz7-floraseek.vercel.app/fr/) and [Simplified Chinese](https://floraseek-m8yepbuz7-floraseek.vercel.app/zh-hans/) previews.
3. Record reviewer name, date, commit, language, route or rule, evidence, decision and open issues. Recheck changed meanings. Route any safety concern to the appropriate independent reviewer. Preserve the public restriction until separate release approval.

| Independent role | Decision required | Status |
| --- | --- | --- |
| English editor | Clarity, sourcing, article tone and generalizations | Pending |
| French editor | Common names, horticultural terms, register, ambiguity and warnings | Pending |
| Simplified Chinese editor | Scientific names, units, spacing, negations and urgency | Pending |
| Horticultural editor | Species scope, regional applicability, alternatives and five FloraDoctor rules | Pending |
| Safety reviewer | Animal and human scope, edible parts, escalation and uncertainty | Pending |

### Other French descriptions for review

The final preparation request covers the following two French descriptions. Both edits are in the release candidate for review. The French edits have not been deployed to production. Independent French, horticultural and safety sign-off and final release authorization are still open.

| Profile | Evidence and correction | Proposed French description in the candidate |
| --- | --- | --- |
| French tarragon, *Artemisia dracunculus* | “précautions pour les animaux” omitted the risk and affected pets. The [ASPCA species record](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/tarragon) lists cats and dogs. The profile’s care guidance identifies both. | L’estragon français est toxique pour les chats et les chiens. Découvrez comment le cultiver au soleil, l’arroser et le diviser. |
| Jack-in-the-pulpit, *Arisaema triphyllum* | “protégez-vous de la sève et des baies rouges” left the reason unclear. The [NC State species entry](https://plants.ces.ncsu.edu/plants/arisaema-triphyllum/) describes ingestion hazards and explicitly lists “No” for contact dermatitis. [NC State’s genus guidance](https://plants.ces.ncsu.edu/plants/arisaema/) and its [extension article on Jack-in-the-pulpit](https://beaufort.ces.ncsu.edu/news/when-plants-change-their-minds-the-strange-biology-of-sex-changing-plants/) identify possible irritation from leaf sap and fruit pulp. Use conditional language and avoid a categorical dermatitis claim. | Plantez l’arisème petit-prêcheur sous les arbres et marquez son emplacement au repos. La sève et la pulpe des baies peuvent irriter la peau. |

The earlier keyword screen of 310 English descriptions found 18 references to hazards, ingestion, sap or oxalates. A language review compared those descriptions with both translations. The screen cannot establish the accuracy of every claim.
