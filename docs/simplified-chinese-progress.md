# Simplified Chinese implementation — 7 December 2026

Branch: `codex/organic-search-improvements`. Starting working tree: clean.
Scope: Simplified Chinese only; preserve English/French and existing design.
No commits, pushes, dependency installations or deployments authorized.

## Existing progress

- English/French use English-keyed, route-specific JSON catalogs and shared SSR/prerendering.
- 140 plant profiles and guides; 120 Simplified Chinese names already drafted in `translations/drafts/zh-Hans/names.json` were reused as the starting point; 119 remain verbatim and one was corrected to match the documented taxon.
- Spanish and Traditional Chinese drafts remain unpublished and untouched.

## Translation checklist

- [x] Names: reuse the 120-name draft and add 20 names; correct Marigold to 孔雀草 for Tagetes patula, retaining 小万寿菊 in its description.
- [x] Profiles: all 140 descriptions and summaries.
- [x] Guides A: first 70 alphabetically sorted `guide-*.json` files.
- [x] Guides B: remaining 70 guides.
- [x] Advanced Finder labels, categories and explanatory text.
- [x] Journal and recommendation guides.
- [x] Interface: home/navigation, quiz/results, compare/saved, FloraView, shopping, errors, footer/informational pages.

## Integration checklist

- [x] Publish `zh-Hans` using `/zh-hans` routes and existing lazy catalogs.
- [x] Language selection persists; switching retains page, query and fragment.
- [x] Chinese metadata, canonical URLs and reciprocal `zh-Hans` hreflang.
- [x] Chinese prerendered pages, sitemap, aliases and localized 404 routing.
- [x] Chinese font fallbacks and mobile/desktop layout checks.

## Validation checklist

- [x] Catalog parity, placeholder preservation and untranslated text audit.
- [x] Regression tests for English/French and Chinese features.
- [x] Browser checks: language, search/filter, quiz, saved/compare and FloraView.
- [x] Production build and generated HTML/sitemap audit.
- [x] Final diff and deployment-readiness review.

Resume by checking this list, `git status --short`, and catalog key counts against French catalogs. Do not overwrite existing translated batches.


## Final coverage

All 140 profiles and their planting/care guides are translated. The 145 published Chinese catalogs contain 2,826 entries: 140 names, 248 profile descriptions/summaries, 1,385 guide strings, 314 Finder strings, 108 journal strings and 631 interface/reference strings. Coverage matches every existing French catalog key, with additional translated reference labels and Chinese inline punctuation. English and French catalogs, scientific identifiers, image credits, affiliate destinations, and unpublished Spanish/Traditional Chinese drafts are preserved.

No untranslated English prose remains in the audited Chinese page text, metadata or accessibility labels. Scientific names, brands, people/photographer names, language names, license identifiers and standard units/file formats remain intentional. External source and shopping websites are outside the translation scope. The unfinished founder article remains unpublished.

One reused plant name was corrected after checking [the Chinese flora entry for Tagetes patula](https://www.iplant.cn/z/frps/45026). The original draft file remains untouched. Scientific names in the aloe, monstera and Aglaonema descriptions were explicitly retained.

## Language and SEO behavior

- `/zh-hans/...` follows the existing prefix-and-slug convention; HTML and structured data use `zh-Hans`.
- The selector includes 简体中文, stores explicit selections, and keeps the current page, query, fragment and in-memory feature state where possible. A fresh visit to `/` restores a valid saved choice. Shared deep links and prefixed URLs retain their requested language; browser language does not override indexed pages.
- Localized titles/descriptions, self-canonicals, reciprocal English/French/Simplified Chinese and `x-default` alternates appear in HTML and the XML sitemap.
- The build emits 465 indexable URLs: 155 per language. Chinese includes 140 profiles, 13 general pages and two published articles. It also emits 131 canonical alias redirects and translated saved-plants/404 documents (288 Chinese HTML documents total).
- Saved plants remain personal and `noindex, follow`; 404 pages remain unindexable and have no canonical. Vercel includes Chinese index-document normalization and localized 404 fallback rules.
- Chinese city searches request the geocoder's `zh` language code, with stable translated error messages. Provider availability determines whether a location has a Chinese name. [Open-Meteo documentation](https://open-meteo.com/en/docs/geocoding-api).

## Test and build evidence

- `npm test`: **40 passing tests**, including catalog/placeholder parity, profile/guide/reference coverage, all quiz result strings, Chinese/English/scientific searches, animal-safety filtering, route round-trips, remembered preference behavior, translated geocoder errors, inline Chinese punctuation and existing English/French SEO regressions.
- `npm run lint`: **passed**.
- `npm run build`: **passed**, 465 indexable prerendered URLs.
- `git diff --check`: **passed**.
- All 155 Chinese indexable documents audited for language, translated metadata, self-canonical URLs, reciprocal HTML/sitemap alternates, valid localized JSON-LD, and untranslated visible/accessibility text. Alias targets and noindex exclusions checked.
- Desktop (1440 px) and mobile (320/390 px): inspected home, Finder, saved/comparison, quiz/results, profile/expanded guide, article and FloraView. Chinese glyphs render correctly; checked pages have no document-width overflow. Fixed the Chinese header at narrow widths while preserving English/French styles.
- Browser interaction checks: Chinese name search, save/compare state across language switching, remembered homepage preference, all four quiz steps/results, guide expansion, FloraView sample room/add/resize/rotate and editor state across language switches, including query and fragment retention.
- No production console errors observed. Development hot reload briefly produced errors while catalog modules were being written; clean production navigation did not reproduce them.

## Remaining manual verification and release status

- [ ] Confirm receipt of a newly exported FloraView PNG before release.

Implementation and translation work are complete and ready for review. **Before deployment, confirm that FloraView's PNG is actually received by the browser.** The Chinese export action displayed its translated progress and returned without an application error, but the browser automation download listener timed out. A pre-existing download was identified by timestamp and was not counted as evidence for this run. The export implementation itself was not changed. Do not claim this browser download-receipt check passed.

Deployment remains unapproved. Nothing was committed, pushed or deployed, and no dependencies were installed. After an approved release, repeat live HTTP checks for Chinese canonicals, aliases and 404 status on the chosen hosting project; local Vite preview does not emulate Vercel's production routing. Search-engine indexing/ranking is not claimed.

## Changed files

162 files total, grouped for review:

- `src/i18n/catalogs/zh-Hans/`: 145 new JSON catalogs (five shared catalogs and 140 individual guides).
- `src/i18n/languages.js`, `src/i18n/catalogs.js`, `src/i18n/resources.js`, `src/main.jsx`: language registration, catalog validation, Chinese fragment spacing, persisted entry preference.
- `src/components/LanguageSelector.jsx`, `src/styles/index.css`: Chinese selector label, CJK font fallback and narrow-screen layout.
- `src/data/discovery.js`, `src/finder/DiscoveryResult.jsx`, `src/utils/openMeteo.js`: Chinese safety search/punctuation and localized city lookup/errors.
- `src/utils/meta.js`, `scripts/prerender.mjs`, `vercel.json`: Chinese sentence boundaries, sitemap alternates and hosting routes.
- `tests/chinese.test.js`, `tests/french.test.js`, `tests/seo.test.js`: Chinese coverage and multilingual regressions.
- `README.md`, `docs/simplified-chinese-progress.md`: supported language behavior and this resumable handoff.

To resume: review the local diff and perform the PNG receipt check above. Re-run tests/build only if source changes. Commit, push and deployment each require the user's approval.
