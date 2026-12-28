# Floraseek search visibility | 28–29 December 2026

## What Google saw on 28 December

The [brand search](https://www.google.com/search?q=Floraseek&pws=0) in Australia showed YouTube first and no standalone official homepage on page one. The AI summary mentioned the current site, the legacy address and an unrelated discontinued app. This was one desktop observation. The exact ranking cause is unknown.

[Search Console](https://search.google.com/search-console?resource_id=sc-domain%3Afloraseek.org) confirmed why the requested address was excluded. Vercel redirected the entire apex to www. Google classified the apex as a page with redirect and indexed www with the inspected www URL as canonical. Both had successful smartphone crawls on 25 December at 2:48:04 PM as displayed. Neither was a soft 404. The apex inspection also showed a temporary discovery processing error. The separate Sitemaps report showed success on 25 December with 951 discovered URLs. No manual action, security issue or active temporary removal surfaced. Three historical redirect errors warranted rechecking.

The exact brand and variant filters returned no reportable impressions or clicks. CTR and position cannot be inferred. The www homepage did receive impressions across other queries. Sparse external references, inconsistent links and name ambiguity may affect ranking. The reports cannot establish causality. Exact metrics, exclusion counts and filters stay in the local private companion.

The previous production build served substantive prerendered HTML (2,238 main characters, one H1, two structured scripts). Chrome, simulated Googlebot and French preference requests got identical English homepage bytes, matching the immutable release. There was no login wall, homepage noindex, robots block or forced language redirect. Spoofing a user agent tests response parity only. The legacy host returned 200 with noindex. Locale homes had both slash forms linked, even though canonicals used slashes.

## Changes and evidence

After fetching GitHub and reviewing the December search, crawler and GEO audits, I based [e55a4b4](https://github.com/netttttgg69-eng/floraseek/commit/e55a4b44824c280d34a41645d5f4f420c1629aa8) on production 643cc54 from codex/weekly-seo-2026-12-21. The configured main branch still has an older scaffold. The separate quiz work and promotion files stayed out of this release. GitHub confirmed the full SHA on codex/seo-brand-visibility. [Git preview](https://floraseek-9u3r5idfj-floraseek.vercel.app/) is separate from production.

* Consolidated hosts with permanent path-preserving redirects. Locale roots use /fr/ and /zh-hans/ and inner pages omit final slashes. Index filenames redirect. Preview hosts keep noindex. See [Google’s canonical guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls).
* Updated canonical, social, navigation, language and x-default links, robots and sitemap together. Kept the botanical favicon and 512px logo. WebSite and Organization identity use the apex, verified profiles and consistent identifiers. Article authors reference the existing creator. See [site names](https://developers.google.com/search/docs/appearance/site-names).
* Updated title, description, visible homepage guide and About copy in English, French and Simplified Chinese. Explain independent plant discovery, conditions and filters, quiz, comparisons, care and FloraView. Catalogue totals come from the data, currently 294 plants and six techniques. Preserved photos, analytics and feature routes.
* Fixed stale Finder query changes and exact-name priority (Potato previously opened Sweet Potato). A noindex www-preferences.html frame can copy validated saved and comparison IDs and preferences across origins without erasing the old store. Browser storage restrictions can prevent transfer.
* Lint, 92 tests, production build and build validation passed. Checked 951 indexable pages including 900 localized profiles, 2,814 JSON-LD blocks, entity uniqueness, canonical and alternate links, 75,432 local references, 66 citations and six deliberate exclusions. Existing 750 photographed and 150 placeholder profile pages remain. These are code and markup checks, without any guarantee of rich results.
* npm run test:visibility passed in local Chrome across 1440, 768, 390 and 320px in three languages. Coverage included navigation, filters and search, quiz, comparisons, saved plants, simulated storage migration and FloraView PNG export. Affiliate conditions have unit coverage. No purchase was attempted.

## External references

No external profiles or stories were edited. Prioritize the two descriptions still advertising floraseek.vercel.app, [official trailer](https://www.youtube.com/watch?v=vSqV2D4C0d0) and [Find the Perfect Plant for You](https://www.youtube.com/watch?v=IPWvQO_c1kA). Replace the old address with “Find plants for your home or garden at https://floraseek.org/”. Use the same URL in the [channel](https://www.youtube.com/@Floraseekplants) website field and [repository](https://github.com/netttttgg69-eng/floraseek) About link. The [how-to](https://www.youtube.com/watch?v=3XFJYW_LyRc) and [short](https://www.youtube.com/shorts/nZmfzrkiOeU) already name the apex.

The eight stories reviewed in the [Medium feed](https://medium.com/feed/@netttttgg69) had no legacy Vercel URL. Update www links in the [launch article](https://medium.com/@netttttgg69/i-spent-months-building-floraseek-heres-what-i-learned-a3de93953f43) and [milestone](https://medium.com/@netttttgg69/new-milestone-86f4d1374a7a). Clarify the latter’s catalogue count. Three other stories link directly, two mention the domain in plain text and one links to YouTube. Medium was the only external linking site in the sampled Search Console report. Invite horticultural clubs and school gardens to review a relevant guide and cite it if useful. Avoid paid links and repetitive promotional posts.

## Monitoring plan

| When | Check | Decision |
|---|---|---|
| First 48 hours | Inspect both hosts, sitemap last read, live fetch, robots and 404s | Resolve any blocked or looping URL immediately. Keep both domains assigned to Production. |
| Days 3–7 | Record last crawl, indexed status and Google-selected canonical. Check old redirect errors and translated roots | Expect www to become a redirect exclusion. Investigate apex exclusion after a fresh crawl. |
| Days 8–14 | Compare indexed totals and sample profiles across locales. Repeat exact and variant Web queries, both hosts combined and separately | Record clicks, impressions, CTR and position. Flag suppressed queries as unavailable. Check corrected external links. |
| Days 15–30 | Compare equal 14-day windows by country and device. Repeat the same Australian brand search weekly | Record actual official organic placement separately from videos and AI. If indexed but missing, review referring sites, snippets and user intent before further technical changes. |

Keep permanent redirects for at least a year following [Google’s migration guidance](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes). [Change of Address](https://support.google.com/webmasters/answer/9370220?hl=en) is unnecessary for this www switch. Never restore a dashboard redirect to www while this build redirects back.

## Production verification on 29 December (AEDT)

Removed the dashboard apex-to-www redirect, verified direct 200 and redeployed the Git preview to Production. The floraseek.org alias resolved to READY deployment dpl_BCmaC12KtRVWrbAab4xzNxqPyCFL at commit e55a4b44824c280d34a41645d5f4f420c1629aa8. Homepage SHA-256 matched the [immutable production build](https://floraseek-fxgpzs8vb-floraseek.vercel.app/) and simulated Googlebot. The asset index-B1Nr9qKk.js matches the local build name. A later documentation commit does not need promotion.

| Request | Before | Confirmed production |
|---|---|---|
| HTTPS apex | 308 to www | 200, self canonical, matching og:url |
| HTTPS www | 200 | 308 to apex then 200 |
| HTTPS legacy | 200 noindex | 308 to apex then 200 |
| HTTP apex | two redirects | one 308 to HTTPS |
| HTTP www | one redirect | two 308s via HTTPS www |
| /fr and /zh-hans | duplicate 200 | 308 to localized slash root then 200 |
| /about/ | duplicate 200 | 308 to /about then 200 |

[Response log](responses.tsv) contains baseline, rollout and settled probes in UTC. One initial fetch still had the old www sitemap. In the final run all four browser and crawler sitemap responses matched. Both sitemap (951 URLs) and robots matched the build byte for byte. Query strings survived on /fr/finder?light=low. The historical /low-maintenance-plants, /finder and /find-my-plant errors now return direct 200. The transfer helper returned 200 with noindex and restricted framing. All 129 crawler audit requests passed. The live DOM had WebSite, Organization and Person, one canonical, three languages and x-default. No horizontal overflow or script errors surfaced in the captures.

| Viewport | Before | Live | New feature guide |
|---|---|---|---|
| Desktop | [1440](before-1440.jpg) | [1440](after-1440.jpg) | [1440](guide-1440.jpg) |
| Mobile | [390](before-390.jpg) | [390](after-390.jpg) | [390](guide-390.jpg) |

**Google follow-up.** At 9:05:11 AM on 29 December the Search Console smartphone live test fetched the apex successfully, allowed crawling and indexing, and saw the apex canonical. Google confirmed “Indexing requested” and entry into its priority crawl queue. The stored index still reported the old redirect. Google’s new canonical selection and indexing remain pending. The repeat desktop search showed YouTube first and no standalone official homepage. Follow [URL Inspection](https://support.google.com/webmasters/answer/9012289?hl=en) after recrawl. Avoid repeat requests.
