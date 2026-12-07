# Floraseek SEO handoff — 7 December 2026

## Repository check

The checkout was clean and on `main` (`fe4ce87`, original Wix scaffold) when inspected. A live `git ls-remote --heads origin` matched the locally recorded branches:

| Branch | Commit | Purpose found in history |
| --- | --- | --- |
| `main` | `fe4ce87` | Original Wix scaffold |
| `polished-redesign` | `3304a8d` | Earlier redesign |
| `redeign` | `a71909a` | Earlier language work |
| `feature/floraview` | `4aa996d` | Current React application |

`82cce8d` improves quiz/selection guidance. Its only subsequent commit on the current application branch is `4aa996d`, which expands the catalogue and advanced discovery, improves FloraView, adds French content, and splits the quiz bundle. Work in this review starts from that full history on `codex/organic-search-improvements`. No existing branch history was rewritten. No changes were committed, pushed or deployed during this review.

## Production deployment check

Public GitHub deployment records show successful Vercel **Production – floraseek** deployments:

| Commit | Completed (Australia/Sydney) | Evidence |
| --- | --- | --- |
| `82cce8dc9215f57081bddfbc8288f83218530bba` | 30 November 2026, 9:10 pm AEDT | [Deployment status](https://api.github.com/repos/netttttgg69-eng/floraseek/deployments/8162728945/statuses) |
| `4aa996d8a0a4491fcc67d192dcbbf83161acb9ce` | 3 December 2026, 7:55 am AEDT | [Deployment status](https://api.github.com/repos/netttttgg69-eng/floraseek/deployments/8238093686/statuses) |

Live checks on 7 December corroborated the later release: the quiz includes the jade-plant advice from `82cce8d`; `/plants/hoya-carnosa` and its sitemap entries include the new catalogue from `4aa996d`. Both pages load the same production JavaScript entry, `index-DDdKM_rN.js`.

The production domain returned HTTP 200, the apex domain redirects to `https://www.floraseek.org/` with 308, an unknown path returned 404, and `robots.txt` points to the public sitemap. The live sitemap contained 312 URLs. The immutable `4aa996d` deployment and production homepage returned the same ETag (`a835aaf9055b5f6c1080210bcc808d5e`); the `.vercel.app` domain also returned `X-Robots-Tag: noindex`. Live filtered Finder and French quiz URLs returned their correct language and canonical metadata. No deployment failure was found for these commits. Historical approval discussions from the other Codex account were not available; deployment records are evidence of deployment, not a record of approval.

The repository also has preview deployment records for projects named `floraseek` and `floraseeks`. Their private settings and production branch configuration were not available in this checkout. Confirm which project and tracked branch are intended before publishing anything. Do not assume GitHub's default branch is the production application branch.

## Already completed before this review

- English/French static HTML, unique titles/descriptions, canonical and reciprocal alternate-language URLs, generated sitemap/robots and localized 404 handling.
- Plant quiz, best-indoor and low-maintenance landing pages, beginner and choosing guides, and links between guides and plant profiles.
- BlogPosting, CollectionPage/ItemList and plant/website structured data.
- Advanced filters, comparisons, saved plants, affiliate destinations, FloraView and catalogue guides.
- Lazy loading of Finder, quiz and FloraView, route-specific French catalogues and image thumbnails for older plants.

## Local changes awaiting review

- Strengthened the existing beginner guide with practical room/care choices and a quiz link; corrected hemisphere-dependent lighting advice. French translations updated. Removed empty editorial image slots from both published guides while preserving useful captions and actual cover photos.
- Kept the unfinished founder story as a draft, preserving its source. It no longer enters generated pages, blog lists, related articles, schema or sitemap.
- Added global footer links to the quiz and established recommendation guides, with wrapping for narrow screens.
- Added visible translated breadcrumbs and matching BreadcrumbList data to plant and published article pages, both prerendered and after browser navigation.
- Kept incoming URLs in their requested language; the language selector still changes language explicitly. Corrected the French homepage schema URL to its own canonical URL.
- Added `sponsored` to shop-link relationships without changing destinations.
- Added 20 catalogue thumbnails: 4,653,852 bytes of originals become 1,147,796 bytes of thumbnail downloads, a 75.3% reduction for these images. Originals and credits remain intact.
- Added a standard `npm test` command and regression coverage for draft exclusion, guide links, localized breadcrumbs and homepage schema.

## Validation

`npm run lint`, all 27 tests, and `npm run build` pass. The build prerenders 310 indexable URLs; the two removed entries are the English/French founder draft. Generated HTML was checked for self-canonical URLs, reciprocal hreflang, language, valid JSON-LD, local link/asset resolution and indexability across all sitemap entries. All 140 plant profiles remain present.

Browser checks covered 320-pixel French home/profile/article layouts, English quiz/results, save/compare, combined indoor/light filters and canonical URLs, explicit language handling, a desktop recommendation guide, and FloraView sample-room editing plus a successful PNG download. No console errors were observed in those checks. All 20 thumbnails decoded, retained proportions and were visually inspected.

Local Vite preview is useful for UI checks but does not emulate Vercel's production routing/status rules. After an approved deployment, repeat live HTTP checks for missing pages, aliases and language URLs. No live speed ranking or Core Web Vitals improvement is claimed from the byte reduction alone.

## Remaining work and manual steps

1. Review this local diff before authorizing any commit/push/deployment. Changes are currently uncommitted and need to be committed on the review branch before a later approved handoff to another device.
2. Confirm the intended Vercel project, production branch and domain assignment. Preserve the current application history; do not replace it with the stale `main` scaffold.
3. In Google Search Console, verify ownership/access for `floraseek.org`, submit or check `https://www.floraseek.org/sitemap.xml`, inspect the quiz and both languages' guide URLs, and review Google-selected canonicals and indexing exclusions. Actual Google indexing, impressions and rankings cannot be established from valid HTML alone and were not available here.
4. After an approved release, request indexing for important changed pages and compare search impressions/clicks over subsequent weeks. Review mobile Core Web Vitals and PageSpeed reports before choosing further performance changes.
5. Complete the founder story in your own words before republishing it; no ongoing social-video workflow is needed for these SEO improvements.
6. Potential next performance work: detailed English guide data is still included in the main bundle, and the homepage gallery changes its random selection between prerender and browser startup. Investigate measured route loading without breaking search or saved/comparison behavior. Spanish and Chinese remain translation drafts; do not advertise them as indexed languages until complete.

Relevant implementation guidance: [Google multilingual sites](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites), [breadcrumbs](https://developers.google.com/search/docs/appearance/structured-data/breadcrumb), [canonical URLs](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls), and [Vercel Git deployment behavior](https://vercel.com/docs/git).
