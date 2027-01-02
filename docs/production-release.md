# Floraseek 2.0 production release

**Hold for human review and explicit authorization.** On 2 January 2027 the Git preview passed automated verification. No production deployment, domain change, real data migration or live rollback was performed during this preparation.

| Item | Verified reference |
| --- | --- |
| Application | [`215b48a`](https://github.com/netttttgg69-eng/floraseek/commit/215b48a458eb34b303c86497ff7d7f939427fd30) on [`floraseek-2.0/release-candidate`](https://github.com/netttttgg69-eng/floraseek/tree/floraseek-2.0/release-candidate) |
| Device test address | [Pinned preview](https://floraseek-5lojephd7-floraseek.vercel.app/) · [Vercel record](https://vercel.com/floraseek/floraseek/c34pSkTHTuJ8PTaivfjArT9CMAdS) · `dpl_c34pSkTHTuJ8PTaivfjArT9CMAdS` |
| Live site at verification | [floraseek.org](https://floraseek.org/) · `4502864` · [production record](https://vercel.com/floraseek/floraseek/9f1N9444je1W927XWyPSbsZVKXw9) · `dpl_9f1N9444je1W927XWyPSbsZVKXw9` |

Keep the pinned host throughout manual testing. The branch alias can move. Every new hostname has separate local storage. The Git build uses the checked-in Vite configuration. Earlier temporary adapter previews are ineligible for this procedure.

## Before authorization

1. Complete [device cases A–F and the retests](device-testing.md) with synthetic records. Record iPhone Safari and macOS Safari with VoiceOver, Android Chrome with TalkBack, and Windows Chrome or Firefox with NVDA. Include focus and speech, contrast, text enlargement, touch, rotation, keyboards, camera and photo picker, export, restart and recovery. Check memory on a slower phone.
2. Record the [independent language, horticulture and safety decisions](editorial-review.md#independent-review-workflow). The owner approved giant taro, [French tarragon and Jack-in-the-pulpit](editorial-review.md#other-french-descriptions-for-review). Keep public FloraDoctor limited to observations and its review notice. Publishing possible causes needs separate review and authorization.
3. Resolve failures affecting data, accessibility, safety or core workflows. Rebuild and repeat affected checks after any code or content change. Record the accepted revision, production project, fallback, operator and explicit owner approval before any production action.

## Verification evidence

| Area | Evidence and limits |
| --- | --- |
| Reproducibility | Node 24 checkout and fresh locked archive passed lint, 158 tests, production build, catalogue and search validators. Compiled assets matched. The dependency patch preserved all 1,384 heads, 393 redirects, robots, sitemap, preference bridge and hosting rules against `875f0c8`. The home gallery samples plants randomly. [Reproduction commands](release-readiness.md#repeat-local-verification). |
| Dependencies and cost | Vite 6.4.6, React Router DOM 7.18.8 and htmlparser2 12.0.0 with lockfile fixes. Full and production-only npm audits reported zero known vulnerabilities at verification. ESLint 8 deprecation and npm install-script notices remain maintenance work. Six initial assets total 1,071,204 bytes or 268,132 gzip, up 6,413 compressed bytes from `875f0c8`. Entry JS is 498,107 bytes or 130,356 gzip. Search prefix runs took 8.8–15.4 ms and 620 warm translations took 79 ms during concurrent local tests. These timings do not isolate export performance. Field Core Web Vitals were unavailable. |
| Content | 310 entries, 930 localized profiles with credited images, 8,151 ordered steps, 216 notes, 2,055 guide citations and 2,904 JSON-LD documents. The private review reader rendered 324 cases at 320 and 1440 px. All 33 sampled hosted pages matched local text. The three warning descriptions matched standard, Open Graph and WebPage metadata in each locale. |
| Functionality and privacy | All 11 Chrome suites passed, including filters, quiz, comparison, saved plants, legacy preferences, catalogue, themes, garden, care, journals, rewards, designs, observations and recovery. A local fixture ran the current collector with a synthetic navigator and intercepted all network requests. All 21 cases passed. Clean public URLs resumed after private navigation. The collector stayed off on direct garden visits, previews, opt-outs, stored identities and sensitive referrers. No live test event or account data was used. |
| Accessibility | 68 local axe states, 231 reflow checks, 36 local WebKit zoom cases and the earlier 224 theme states passed. The lowest of 270 targeted Finder and FloraView contrast samples was 6.65 to 1. Manual contrast, speech and physical devices remain open. |
| Hosted checks | The pinned Vercel build generated 981 indexable URLs. All 144 preview crawler probes, 42 HTTP checks, three isolated Chrome journeys, 60 axe states and 36 WebKit cases passed. Checked the entry script, photo pair, preference bridge CSP, localized 404s and eight feed items. The preview log query returned no error or fatal groups in its 15-minute window. |

**FloraView export retest.** Two earlier Chrome downloads differed after restart. The original pairs were unavailable. A controlled switch from normal to software Canvas 2D reproduced different pixels with identical stored layers. For the fixed 1600 × 1067 sample, 753,614 pixels changed by at most eight levels per colour channel. Even the empty room varied by one level. The final PNG canvas now requests software-friendly readback. The [regression test](floraview.md#png-exports-across-restarts) failed before the fix and passed afterward using the same exact byte check. No tolerance was added.

The pinned preview returned byte-identical downloads across the forced renderer change, restart and rotation in all three languages. Its loaded application scripts and styles matched local bytes. Five independent WebKit views also returned identical PNGs within WebKit. A 17.28 MP synthetic room created in the earlier build kept its stored bytes and layer records after two exports with the fix and a return to the earlier build. Downloads across renderer versions can still differ slightly. No data migration is required. Keep device export, memory and orientation checks open. Stop for missing content, changed placement or repeatable differences on the same build and browser.

## Search and brand continuity

The separate brand release `4502864` became live during preparation. Its entry script, sitemap, robots and sampled icons matched a clean build. Its 951 sitemap URLs are all present. Ten new profiles in three languages bring the candidate to 981. All seven icon files and the Organization, WebSite and Person entities on every shared URL match the live source. The shared apex IDs, publisher links, logo, YouTube and Medium profiles, localized alternates, self-canonicals and sourced answer pages remain in place. The latest 136 live and preview control requests passed, including Contact.

The [routing configuration](../vercel.json) is unchanged from production. The preview noindex header excludes the apex and www hosts. The www redirect still consolidates on the apex. The protected preference bridge has its own noindex and frame policy. Saved Plants, My Garden and error pages remain excluded from indexing. Preview responses keep their noindex header while public page markup retains production canonicals.

Google's live apex inspection allowed indexing. The stored result still showed a canonical discrepancy involving the old www address. Monitor both properties after recrawl. Existing generative search eligibility, crawlable answers and snippet controls are preserved. [Google's guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) does not guarantee selection for AI Overviews or ranking. The [referral rules](ai-referral-analytics.md) cannot identify every AI visit.

## Only after explicit production authorization

1. Fetch the remote, confirm the approved full SHA in the Vercel record and stop for unexpected changes. Confirm the current live deployment, retention, operator permissions and Instant Rollback eligibility before proceeding. If production has advanced again, repeat the comparison and storage rehearsal with the new fallback. Save the old deployment ID and domain list. Retain both builds and check access to older assets for open tabs.
2. In Vercel project `floraseek/floraseek`, select the **specific approved Git preview** under Deployments. Check the target domains and production environment. Follow [Vercel's promotion procedure](https://vercel.com/docs/deployments/promoting-a-deployment). Preview promotion rebuilds with production settings. Confirm the locked dependencies, build command, 981 URLs and successful build. Do not push to `main`, promote a temporary adapter or use a moving branch alias.
3. Verify the resulting deployment ID and apex domain, www redirects, localized home, Finder, quiz, profile photos, social links, saved plants and a synthetic garden restart. Confirm no public noindex, a valid sitemap, private exclusions, preference bridge CSP and the observation-only restriction. Run the following read-only check.

```sh
npm run audit:crawlers -- --origin=https://floraseek.org --preview-origin=https://floraseek-5lojephd7-floraseek.vercel.app
```

4. Inspect error rates, failed asset requests and storage issues immediately and again after normal traffic resumes. With permission, verify the live analytics collector using synthetic inputs and check opt-outs. Recheck Search Console's live and stored canonicals and sitemap discovery, then compare equivalent field samples when available. Keep private reports outside Git.

## Rollback

Stop the rollout for lost or overwritten records, incorrect reward balances, private telemetry, critical accessibility failures, broken assets or public indexing restrictions. Capture build IDs, symptoms and aggregate counts only. Keep browser profiles and local data intact.

1. Prefer a compatible forward fix for a storage problem. The existing live client predates My Garden and the added species. The offline read-only round trip through its Saved Plants and Compare pages preserved nine test rows, media, preferences and ledger values. Writes using that older client are unverified. The separate full companion rehearsal used `af2c1b6` and covered interrupted upgrades, restoration and later entries.
2. If an authorized rollback is needed, use [Instant Rollback](https://vercel.com/docs/instant-rollback) on the previously verified production deployment. Check its ID and domains in the confirmation dialog. Confirm that the apex now serves the prior entry bundle, redirects and robots policy. Recheck the earlier sitemap, common journeys and synthetic data before reopening. This hosting operation has not been performed.
3. Avoid legacy edits while newer records are hidden. Never clear IndexedDB or local storage, downgrade schemas or overwrite a current garden with an old backup. Garden and reward exports are separate. Editable designs and observation history stay in their original browser. Test return to the repaired candidate on a disposable copy. [Recovery details](release-readiness.md#recovery-and-operational-rollback).
4. Vercel pauses automatic production domain assignment after rollback. Restore normal deployment only through a separately approved, verified promotion. Record the incident, evidence and outcome.
