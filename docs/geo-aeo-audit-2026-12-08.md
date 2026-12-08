# Floraseek GEO/AEO audit and implementation — 8 December 2026

## Scope and starting state (implementation phase)

Inspected the branch and working tree before changes: clean `codex/organic-search-improvements`, HEAD `416b41d` (`200 plants`). Reviewed the previous SEO handoff and subsequent `a35d45c`, `b1d4722`, `3680c2e` and `416b41d` changes. The old handoff predates the Chinese and catalogue expansion work. Those improvements are present and were preserved rather than reimplemented.

Baseline: 45 tests and lint passed. The deployed sitemap contained 645 URLs. English, French and Simplified Chinese prerendering, canonical/hreflang tags, plant growing guides, published/draft separation, quiz, advanced filters, comparison, FloraView, image handling and sponsored-link attributes already existed.

During the implementation phase, no branch switch, commit, push, deployment, account setting or training-policy change was made. Existing catalogue data, photographs, growing-guide files, recommendation pick arrays and established translation catalogs are unchanged. New translations use separate catalogs. The 200 entries remain 194 botanical profiles and six retained gardening techniques; they are not claimed to be 200 distinct species.

## Audit findings and changes

| Area | Finding | Implemented result |
| --- | --- | --- |
| Crawling/hosting | Wildcard robots already permits search access; public sample pages expose HTML. Private WAF rules unavailable. | Preserved robots exactly; added repeatable diagnostic crawler probes and a detailed live audit. |
| HTML delivery | All catalogue pages were prerendered; tool explanations were brief, especially Compare. | Static explanations and useful guide links for Finder, quiz, Compare and FloraView; full new guide content renders without JavaScript. Interactive controls still require JavaScript. |
| Search questions | Existing indoor, beginner and maintenance pages covered some intents; pet-safe and low-light answers needed dedicated coverage. | Two substantive new guides and concise sourced answers on four established routes, avoiding duplicate pages for established topics. |
| Evidence and comparison | Existing plant guides had references; editorial recommendations lacked consistent claim-level sources. | Exact botanical names, linked sources beside comparison rows, light/care trade-offs, animal-safety limits and visible citations. |
| Brand | About focused on the creator and omitted the site's practical purpose. | Clear Floraseek purpose, tool links, information limitations, correction/contact route and transparent shopping-link description, preserving Lincoln Zhang's existing story. |
| Structured data | Profiles/articles already had suitable markup; most tools used generic WebPage only. | Stable Organization/Person/WebSite entities, AboutPage, WebApplication entities for all four tools, CollectionPage/ItemList for catalogue indexes and new guides, visible-source citations and guide breadcrumbs. No fabricated reviews, expert credentials, offers or FAQ rich-result claims. |
| Metadata/canonicals | Core metadata worked; indoor and maintenance descriptions lagged behind expanded picks. | Refreshed relevant descriptions, matching social metadata on initial HTML and SPA navigation, explicit query/fragment exclusion from canonical/social URLs. |
| Multilingual/sitemap | Three published languages already supported. | Both new guides fully translated, self-canonical and reciprocally linked in HTML/sitemap. Total now 651 indexable URLs; no draft languages advertised. No fabricated sitemap modification dates. |
| Internal links | Existing global links covered older recommendations. | New guides linked from home/footer, relevant plant profiles, tools and established guides; reciprocal links lead to the Finder, quiz, Compare and FloraView. |
| AI referrals | Generic Vercel Analytics existed without dedicated AI attribution. | Privacy-gated AI referral event with bounded platform labels, no query/hash/private-route values, DNT/GPC checks and strict-origin HTTP referrer policy. |
| llms.txt | No established need for another catalogue representation. | Evaluated and omitted. It is optional, not a crawl-permission mechanism or a ranking promise. |

## Answers and sources

| User question | Primary route |
| --- | --- |
| What indoor plants should I buy? | `/best-indoor-plants` |
| What plants are safe for pets? | `/pet-safe-houseplants` |
| What are the easiest plants for beginners? | `/blog/7-easy-houseplants-for-beginners` |
| What plants can survive in low light? | `/low-light-houseplants` |
| How can I visualise plants in my room? | `/floraview` |
| Which houseplants require the least maintenance? | `/low-maintenance-plants` |

All routes also exist under `/fr` and `/zh-hans`. Pet guidance scopes non-toxicity to the exact species and cats/dogs, explains that non-toxic does not mean edible, and does not generalise to other animals. Low-light guidance distinguishes lower light from darkness. FloraView describes a visual arrangement tool, without claiming room measurement or horticultural assessment.

Source pages were opened and checked during implementation: ASPCA's species entries for [spider plant](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/spider-plant), [parlor palm](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/parlor-palm) and [cast iron plant](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/cast-iron-plant); NC State Extension's [spider plant](https://plants.ces.ncsu.edu/plants/chlorophytum-comosum/), [parlor palm](https://plants.ces.ncsu.edu/plants/chamaedorea-elegans/), [cast iron plant](https://plants.ces.ncsu.edu/plants/aspidistra-elatior/), [ZZ plant](https://plants.ces.ncsu.edu/plants/zamioculcas-zamiifolia/) and [snake plant](https://plants.ces.ncsu.edu/plants/dracaena-trifasciata/); and [University of Minnesota Extension's indoor lighting guide](https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/lighting-for-indoor-plants). Existing profile references remain unchanged. The beginner article's new answer is reflected in its visible updated date and `dateModified`.

## Crawler accessibility

The [live crawler audit](crawler-access-audit-2026-12-08.md) records 96 bounded requests with no detected failures: baseline, OAI-SearchBot, ChatGPT-User, PerplexityBot, Perplexity-User, bingbot and Googlebot against representative profiles, tools and guides. Public sample pages returned 200 with HTML content, canonical URLs and valid JSON-LD; English/French/Chinese unknown paths returned 404. Apex redirected to `www`; a historically identified preview returned `noindex`.

These diagnostic user-agent requests are not verified-provider IP visits. They cannot certify private Vercel firewall/rate-limit settings or every geographic access path. Repository routing contains no crawler denial, and live robots matches the existing universal allow. GPTBot and Google-Extended permissions were not changed. Google-Extended is a use-control token, not an HTTP crawler to impersonate.

Current official guidance distinguishes search access, non-Search grounding and training. Google says no special AI schema or `llms.txt` is needed; its Search Console inclusion control remains an account-level check. See [Google's current AI optimization guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide), [Google's generative AI controls](https://developers.google.com/search/docs/fundamentals/gen-ai-controls), and the service-specific sources in the crawler report.

## Analytics and its limits

The `AI referral` event contains only `platform` and `method`. Exact/bounded source domains recognise ChatGPT, Gemini, Perplexity and Copilot; narrowly allowlisted campaign tags are explicitly weaker evidence. Google's documented `googsrc=ai-uk` signal is tracked as **Google Search AI (UK)**, grouping its UK generative Search features; ordinary Google/Bing referrals are not labeled AI and AI Overviews is not separately inferred. [Google referral documentation](https://developers.google.com/search/docs/monitor-debug/identify-google-search-traffic)

Analytics is excluded on private/unknown routes, previews, DNT/GPC visits, unsafe full incoming referrers and existing provider identity records. All transmitted page URLs are reduced to known public paths. No new cookie, persistent identifier, photo/quiz/search tracking or affiliate click tracking is added. This deliberately undercounts some visits. The [analytics handoff](ai-referral-analytics.md) explains the SDK limitation, actual collector inspection and checks needed after release.

Vercel custom events require Pro or Enterprise under its current limits. The connected production plan, collector ingestion and account dashboards were not available. No paid plan was enabled. Local tests prove sanitisation and behavior, not production event delivery.

## Validation

- `npm test`: 64 passing tests, including catalogue preservation, existing filters/quiz/FloraView calculations, full translations, SSR, sourced recommendations, entity metadata and privacy/referral boundaries.
- `npm run lint`: passed.
- `npm run build`: passed; 651 indexable URLs prerendered.
- `npm run test:build`: passed. Catalogue-specific checks cover 180 expanded localized profiles and 2,160 guide steps. The all-site validator checks all 651 sitemap documents, 600 localized catalogue pages, 1,914 JSON-LD blocks, over 46,000 local references, reciprocal language alternates, unique titles/descriptions, public indexability, six saved/404 exclusions and unchanged robots permissions.
- Browser checks: English guide/table; 360px French low-light and Chinese pet guide layouts without document overflow; pet-safe Finder preset yielding 22 matches; adding/removing a comparison selection and rendering both plants' traits; four-step quiz with three results; FloraView sample-room editing/resizing/rotation and successful PNG export. Existing saved/compared Cast Iron Plant remained present. No console errors or warnings were captured in these checks.
- Generated assets remain lazy where established, including the three expanded English guide chunks. No image, affiliate destination, plant identity or established translation was replaced. `git diff --check` passed.

Vite preview is a browser check, not a simulation of production Vercel routing. At the end of the implementation phase these changes were local; this report predates the subsequent release request. No claim is made about current indexing, citation frequency, rankings, speed scores or traffic gains.

## Release verification and measurement

After an approved release to the intended project/branch, rerun `npm run audit:crawlers` and check both new guide routes in all three languages for 200, correct canonical/alternates and readable source HTML. Confirm preview deployments remain nonindexable. Inspect verified-crawler access logs and Search Console/Bing indexing controls with authorised account access; submit/check the canonical sitemap and inspect representative new guides and tools.

Verify the Vercel event in the intended dashboard without privacy opt-outs, then verify opted-out visits send nothing. Record baseline and post-release 28-day windows for AI referral platform/method and landing page, Search Console generative AI/search clicks and impressions, and available Bing citation/indexing reports. Distinguish campaign attribution, copied links, regional Google markers and real referrers. Review useful pages and query coverage over time; accessible content makes inclusion possible but does not guarantee recommendations or traffic increases.

## Pre-release review

The subsequent release review confirmed that the catalogue and Simplified Chinese chats had completed, the only worktree was this checkout, and the remote review branch still matched `416b41d`. Existing catalogue/growing-guide data, photographs, published translations and affiliate destinations were unchanged. Independent review found four duplicate keys in the new answer catalogs whose wording differed from the established shared labels. Only the new values were corrected, and a regression test now requires shared labels to remain consistent. All **65 tests**, lint, build and both generated-output validators then passed. Vercel records identified the existing production project as `floraseek`, serving `416b41d`; the similarly named `floraseeks` project was not chosen for production changes.
