# Floraseek 2.0 release readiness

**[Test the Git preview](https://floraseek-m8yepbuz7-floraseek.vercel.app/) · `de9bd12` · Production on hold.** Use the [current results, production plan and rollback procedure](production-release.md), [device checklist and QR code](device-testing.md) and [independent editorial review](editorial-review.md). The application commit includes the approved 310-entry catalogue and additional photos. The [release decisions](#release-decisions-and-owners) still require human review and authorization.

## Previous adapter preview

The following evidence through the earlier accessibility retests belongs to earlier builds. It is retained for comparison. Use the Git preview linked above for all new tests.

| Item | Evidence |
| --- | --- |
| Vercel | `floraseek/floraseek` · [deployment record](https://vercel.com/floraseek/floraseek/G35mhHEQCojSXCYX9QqP1TAWjwER) · READY · preview only · no aliases |
| Source | `af2c1b6` on `floraseek-2.0/release-candidate` · editorial application source `3aecae9` |
| Build | Vite on Node 24 · 26 seconds · 981 indexable URLs generated for the catalogue and site · preview responses carry `X-Robots-Tag: noindex` |
| Access | No Vercel login required in fresh sessions. Anyone with the link may be able to open it. No accounts, invitation messages or protection changes. |
| Production | `dpl_BCmaC12KtRVWrbAab4xzNxqPyCFL` remained the latest production deployment before and after verification. |

The preview was submitted directly to Vercel without a Git push. A temporary build step reconstructs the candidate from the project's public Git archive at `2eb1a0d16c22c950ddc0236b2702480c7c75a789` and the approved changes. The build checks SHA-256 digests for 1,472 inputs before compiling. The rehearsal and Vercel build both verified the inputs for `af2c1b6`. The adapter accepts only the expected project name added by Vercel and the preview build command. It checks the remaining configuration against the candidate. No project setting was changed.

**Do not promote this adapter.** Its environment check rejects production. A future production release requires a separately authorized build from the reviewed Git revision with its original configuration, a compatible rollback choice and renewed checks. Keep the exact preview hostname throughout a test cycle. Another deployment has a separate browser storage origin.

### Hosted checks

- **HTTP.** 42 cases checked without credentials. Three languages covered public pages, private pages and localized 404s. Both redirect cases stayed on the preview host. Canonicals continued to name the established site. The entry script, robots, sitemap and a new photo pair matched local bytes. The API returned eight public articles. No live analytics collector was tested.
- **Crawler simulation.** Seven user-agent strings covered 18 HTML routes and robots. A sitemap request and three missing paths brought the total to 137. All status codes matched, including the three expected 404s. Every response carried the preview noindex header. Public markup retained production canonicals, Open Graph URLs and language alternates. This does not demonstrate real provider access, rankings or indexing.
- **Preference bridge.** Vercel appended its optional feedback script to HTML. For the bridge, the original file matched before that exact tag. The existing CSP blocks the external script. The bridge reads preferences only in an embedded frame on the original www origin. No browser data was transferred between preview and production.
- **Chrome.** Isolated sessions used English at 390 px, French at 320 px and Simplified Chinese at 1440 px. Synthetic tests exercised focus return, keyboard bypass, the public FloraDoctor review notice, Finder, Eastern Bluestar and its photo, saving, comparing, garden persistence, backup export and the FloraView sample selector. Requests outside the preview were blocked and telemetry stubbed. No runtime error or fatal groups appeared in the preview-specific 15-minute query.
- **WebKit.** An ephemeral Mac web view checked four routes in three languages at three zoom levels. All 36 cases passed. Speech, hardware keyboards on phones, virtual keyboards, rotation and actual device storage still need manual testing.
- **Accessibility.** The first preview had automated violations in eight of 56 states. The revised preview returned zero violations in 56 states across English at 390 and 1440 px, French at 320 px and Simplified Chinese at 390 px. The only rule with incomplete results was colour contrast. The [device review](#device-and-accessibility-review) separates native Safari results, simulated checks and outstanding speech tests.

### Approved French description on the earlier preview

The [French giant taro description](editorial-review.md#french-giant-taro) is the sole metadata correction since `f643ed3`. The standard description, Open Graph and WebPage JSON-LD now carry the same warning. Verified all three on the hosted page, through Finder navigation and after reload in every language. Main text on 27 hosted pages matched the archived build. The private review reader includes all 170 custom title and description pairs.

| Local check | Result on `af2c1b6` |
| --- | --- |
| Checkout and fresh offline archive | Lint, all 156 tests, production build, static catalogue and search checks, and strict comparison of the two builds passed. All assets matched. |
| Previous preview | The unchanged strict checker rejected the old French page. A separate comparison found precisely three substitutions in that one head after normalizing Vite filenames. The checker passed against a disposable copy of the previous build with only those substitutions. All 1,384 heads, 393 redirects, hosting rules, robots, sitemap and preference bridge accounted for. |
| Catalogue | 930 pages with credited photos and matching sets of three descriptions. Verified 8,151 guide steps, 216 notes, 2,055 citations and 981 sitemap URLs. |
| Browser journeys | All 11 Chrome suites passed on the checkout and the independent archive, including rollback to `f643ed3` and return with synthetic garden data and photos. Local accessibility checks passed across 64 states, 189 reflow checks and 36 WebKit cases. |
| Additional colour checks | No violations reported for 224 theme and state combinations. Sampled minimums of 7.22:1 for body text over the room photo, 7.74:1 in dialogs and 8.10:1 for gallery labels. Manual contrast review remains open. |
| Initial delivery | Entry JavaScript is 495,395 bytes, 129,600 gzip. The six linked assets total 1,050,270 bytes, 260,835 gzip, up six compressed bytes. No runtime dependency, storage or schema changes. |

The strict check also passed against a fresh build of `3aecae9`. The homepage gallery randomizes its 18 plants. A separate comparison of all 1,384 HTML files with `f643ed3` found no other changes outside the shuffled galleries, Vite filenames and the approved French text.

### Previous editorial build on `f643ed3`

See the [review findings, sources and independent decision register](editorial-review.md). The hosted main text matched the archived build across 27 checks in English, French and Simplified Chinese. Public FloraDoctor shows the review notice. Private fixture comparisons remain outside the site. The [device matrix](device-testing.md#evidence-to-retain-locally) separates the earlier English and current French Mac sessions.

The checkout and a fresh offline archive passed lint, 154 tests, production build, both validators and strict comparison with `080a0c5`. All 1,384 document heads and 393 redirects matched, as did hosting rules, robots, sitemap and preference bridge. All 930 profile pages retained their credited photos. The expanded validator checked 8,151 guide steps, 216 notes and 2,055 guide citations. Initial JavaScript is 495,395 bytes. The six linked assets total 260,829 bytes compressed, up 142 bytes. No runtime dependency or data schema changed.

All 11 existing Chrome suites passed, including rollback to the earlier preview build. A race when removing an isolated journal test profile was fixed with bounded retries. Local accessibility checks passed on 64 states plus 189 reflow checks. The local WebKit suite passed all 36 checks on repeat after an initial exit without diagnostics. The verification-only reader and exhaustive public gate tests were added after preview packaging. The 154-test suite passed again. No runtime files changed.

### Earlier verification of the accessibility fixes

Both the checkout and an independent archive of `080a0c5` passed lint, all 149 unit tests, production build and both static validators. The archive used an offline install from the lockfile. All 1,384 HTML heads, 393 redirects, the sitemap, hosting rules, robots and the preference bridge matched `9a8b1ec` after normalizing asset hashes. The catalogue still contains 310 entries and 930 translated and original profile pages with credited images. All 185 original file hashes matched, including the seven untracked promotional files.

The checkout passed the 11 existing isolated Chrome suites and the new accessibility suite. Rollback and return used the prior preview build as a local fallback. There were no storage schema changes. Entry JavaScript is 494,986 bytes (129,452 gzip). Six initial assets total 1,049,861 bytes (260,687 gzip), up 298 compressed bytes from the earlier preview. The axe library runs only in development tests.

The following baseline counts and performance comparisons describe the earlier 310-entry build. See [local verification](#repeat-local-verification) to repeat the checks.

## Original catalogue candidate and evidence

- **Approved baseline and local fallback** — `cbf91b1` captures the 178 approved files with their original content. Its clean build matched the previously reviewed local build across all page heads and the six initial asset sizes. It includes the new routes and credits. Reverting to the earlier 300-entry client would hide ten profiles.
- **Application** — `8b31729` keeps only the shared FlowerBucks keys and formatting helpers on the initial path. Wallet mutations load with the existing deferred wallet. Storage keys, behavior, database version and dependency versions are unchanged.
- **Tested candidate** — `3458b0c` adds image, guide, zoom and rollback tests. The independent archive matched all 1,645 tracked files. A fresh offline install from the lockfile resolved 303 packages with Node 24.18.0 and npm 11.16.0 on macOS 27.3. Both the checkout and archive use the same catalogue. The original 185 content hashes matched, including seven unrelated promotional files left untracked.

| Check | Previous tracked release candidate | Earlier 310-entry checkout and archive, each |
| --- | ---: | ---: |
| Node tests passed, none skipped | 147 | 149 |
| Chrome suites passed | 10 | 11 |
| Mac WebKit route, language and zoom cases passed | 18 | 36 |
| Catalogue entries | 300 | 310 |
| Localized profile pages | 900 | 930 |
| Credited photo pages / placeholder pages | 750 / 150 | 930 / 0 |
| Image inventory in bytes | 96,608,729 | 112,492,393 |
| Sitemap URLs | 951 | 981 |
| JSON-LD documents validated | 2,814 | 2,904 |
| HTML heads checked | 1,354 | 1,384 |
| Static redirects checked | 393 | 393 |
| Non-indexable documents checked | 9 | 9 |

The previous column records the original Phase 8 results at handoff `50f4802`. The 310-entry runs included lint with zero warnings, production builds and both catalogue and search validators. Separate lint checks covered the changed JavaScript test tools. All browser checks use disposable profiles and generated data.

### Catalogue, images and search visibility

The 310 entries cover 304 botanical profiles and six techniques. Compared with the earlier 300-entry build, all existing plant records, discovery profiles, English growing guides, 17,486 translation entries and earlier files under `public/images` were preserved. The image inventory rose by 15,883,664 bytes across the site. This measures files on disk across the catalogue.

- The 60 additional photos each have a full WebP and thumbnail. All 120 built files matched their original digests and decoded at their registered dimensions in Chrome. The static checks cover profile and About credits, source and licence links, responsive image markup, alt text and social images. They verified 6,120 guide steps across 510 localized expansion profiles.
- An additional offline Chrome pass decoded all 565 files in the clean catalogue inventory, including older responsive versions. At 320 px in every language, all 310 About entries linked to the localized profile and included a licence link without overflowing their cards. Scientific-name filtering, the empty state and clearing the filter restored the expected results.
- Chrome opened all ten new perennials in each language, expanded their guides by keyboard and compared all 360 instructions in order. It checked photo credits and canonicals and took one new plant per language through scientific-name search, save, compare, My Garden and backup. The test uses 1440 px in English, 320 px in French and 390 px in Simplified Chinese.
- The transition from 300 entries retained every one of the 951 sitemap URLs with its language alternates. The 30 additions are the ten perennials in three languages. Among existing heads, 342 gained scientific names in structured aliases and keywords, 150 gained credited social and structured images, and the three localized flower lists gained ten entries each. Existing canonicals, robots, hosting rules and all 393 redirects were preserved.
- Against the **approved 310-entry baseline**, the release comparator verified all 1,384 heads after normalizing Vite hashes, the full HTML path set, redirect documents, sitemap, robots, preference bridge and hosting rules. The validators also checked reciprocal language links, local references and exclusion of My Garden, Saved Plants and 404 pages in every language. The homepage can select different gallery images between builds.
- Browser tests intercept analytics locally. They exercise public events, private entry and navigation, query and fragment removal, DNT and GPC. Unit tests cover referral classification, unsafe referrers, provider identities and unavailable storage. See the [analytics review](ai-referral-analytics.md) for separate provider checks. No live collector or crawler probe ran during local testing.

### Performance

| Bytes | Approved baseline | Candidate | Change |
| --- | ---: | ---: | ---: |
| Entry JavaScript | 499,121 | 494,910 | −4,211 |
| Entry JavaScript gzip | 130,842 | 129,415 | −1,427 |
| HTML-linked JavaScript and CSS | 1,052,733 | 1,048,522 | −4,211 |
| Sum of six individually gzipped files | 261,816 | 260,389 | −1,427 |

The entry has 5,090 bytes of headroom under the existing 500 kB warning. Most of the reduction moved to a later request. Together the entry, wallet and session scripts fell from 134,595 to 134,408 gzip bytes. Finder, garden workspace, rewards panel, FloraView, canvas, designs and FloraDoctor remain separate from the initial HTML.

Four search runs per build took 3.2–5.4 ms in the checkout and 3.6–6.2 ms in the clean archive. Each returned 460 aggregate matches. Translating 620 warm profiles took 24 ms on each build with an absolute retained heap change below 1 MB. These are small local samples sensitive to system load. No equivalent field Core Web Vitals reports were available.

## Interaction review

The [five principles](foundation-design.md) apply across the original botanical themes and all three languages. The table records the cues to check again after any content or layout change.

| Workflow | Cross-modal perception | Habituation | Predictive processing | Occupied and unoccupied time | Hick’s Law |
| --- | --- | --- | --- | --- | --- |
| Home, navigation, languages | Visible focus, label and expanded state | Skip link, Escape and trigger focus | Search enters its field, menu enters its first link | Reduced motion stops rotating text and automatic motion | Mobile panels open individually |
| Finder, climate, profiles | Labeled fields, names and plant photos | Shared search, profile and save controls | Filters retain URL state and guides disclose details | Climate lookup starts on demand | Advanced choices stay collapsed |
| Quiz | Radio state and text agree | Arrow keys, Back and Next | Question count and heading focus mark progress | Rank once on completion | Three recommendations |
| Saved plants and comparison | Selected states, counts and row labels | Same controls on cards and profiles | Failed writes retain the last saved choice | Local lists respond immediately | Empty states offer a next action |
| Blog and guides | Named search, headings and source links | Shared cards and navigation | Clear a failed search to recover results | Local articles remain available during feed work | Category and text narrow the list |
| My Garden | Named plants, dates and active list state | Per-plant actions and native dialogs | Archive is reversible, restore previews duplicates | Opening and file checks show status | Empty garden starts with one plant |
| Care | Date, due text and action labels | Queue opens the same editor as a card | Confirm early actions, preserve pause and cadence | No wait for alert permission | Optional examples and context |
| Journal | Measurements and labeled photos | Plant-specific timeline and return controls | Dates, comparisons and deletion confirmation | Text works without an attachment | Media and care links are optional |
| FlowerBucks | Checkmark, swatches, price and balance | Shared dialog and theme tokens | Review before activation, one receipt per claim | Eligibility loads on demand | Themes, achievements and activity grouped separately |
| FloraView | Named layer list alongside canvas | Keyboard and touch manipulate the same scene | Preview placement and photo retention before saving | Canvas loads on demand, session editing survives denied storage | Sample room or upload first |
| FloraDoctor | Labeled observations and explicit uncertainty | Garden dialog and history pattern | Public host withholds unapproved explanations | Local text review survives a failed image | Journal link, history and photo retention are optional |

The phone screenshots exposed a leaf overlapping the English headline despite the page fitting its viewport. The headline now reserves space for the leaf while rotating words keep the full line. Added checks at 320, 390 and 608 CSS pixels. Mobile search announces its open or close action. Escape works from the panel and after Shift+Tab to its opener. Fragment scrolling resolves literal IDs safely, including malformed or escaped links.

## Device and accessibility review

| Environment | Observed coverage | Outstanding evidence |
| --- | --- | --- |
| Physical Mac, Safari 27.3 on macOS 27.3 | On `af2c1b6` in private Safari, verified the French keyboard bypass, expanded care warning, two accented nicknames after reload and focus return in three dialogs. On `080a0c5` in English,, keyboard bypass, the single plant name, adding Window A, restoring focus in Care, Journal and FloraDoctor, and the public observation review passed. On `9a8b1ec` also exercised backup dismissal, care dates, snooze, early completion, reload and a journal note. | VoiceOver was off. No speech, phone or complete end-to-end sign-off. See [the test matrix](device-testing.md#evidence-to-retain-locally). |
| Chrome 159, Playwright Core 1.66, macOS | 320, 390, 640, 768 and 1440 CSS px, keyboard, focus return, modal isolation, reduced motion, simulated touch and 2× visual zoom. Inspected accessibility trees in English, French and Simplified Chinese. | Spoken navigation, announcements and interaction with actual assistive technology |
| Native Mac WebKit, ephemeral WKWebView | My Garden, Finder, FloraView and Eastern Bluestar in all languages at 100%, 200% and 400% page zoom. Checked the main heading, reflow, garden backup dialog and profile photo decoding. | VoiceOver and device-specific behavior |
| Proposed physical iPhone Safari and Android Chrome | Pending hardware access | Portrait, landscape, virtual keyboard, touch targets, pinch zoom, photo input, memory pressure, file recovery and browser restart |
| Proposed desktop Safari with VoiceOver and Windows browser with NVDA | Pending independent review | Reading order, landmarks, speech, focus, live regions, errors and zoom through the main journeys |

### Findings and retests

- **Focus and names.** The initial private Safari session exposed a duplicated common name and lost focus after opening Care or Journal by pointer. The picker now hides the redundant image from assistive technology. The garden sets focus on the dialog opener before opening it. In the new private session, Escape followed immediately by Space reopened the same dialog. The same sequence passed for FloraDoctor, including after reviewing an observation.
- **Headings and groups.** Kept the Finder result count as a live heading, corrected Saved Plants card levels and gave blog categories and compact plant details named groups. Rechecked all three languages.
- **Reflow.** At 200% root text and 390 px width, navigation initially overflowed by 183 px. Navigation can now use two rows. Filters, gallery headings and FloraView labels wrap. The local suite runs 189 reflow assertions across three languages, nine routes and seven viewport and text combinations from 320 to 667 px with 100%, 150% and 200% root sizes. WebKit page zoom is checked separately.
- **Contrast.** Reviewed line boxes by sampling their brightest background pixels with the text hidden. At 320, 390, 667 and 1440 px and at 390 px with 200% root text in all three languages, the lowest sampled FloraView body contrast improved from 1.65:1 to 7.22:1 after extending the shade through the copy. This test uses the bundled room photo. Retain visual checks for dynamic backgrounds, focus visibility and alternate themes.
- **Themes.** An additional offline pass set each of the four theme attributes in isolated test pages. Axe reported zero colour violations in 224 combinations (56 states per theme). For sampled text on opaque backgrounds, computed colours yielded at least 7.74:1 in dialogs and 8.10:1 on gallery labels. These calculations omit clipping and translucent layers. Check them visually on the target devices.
- **Scope.** The local suite runs axe-core 4.12.1 on 64 page and dialog states with the WCAG A and AA tags through 2.2 and axe best practices. It also checks the picker name and keyboard focus after dismissal. The hosted scan covered 56 states. Both used disposable contexts and a fixture for the article feed. The HTTP suite checked the live preview feed separately. Automated results cannot establish screen reader usability or WCAG conformance.

The product owner and accessibility reviewer should confirm supported versions and record the candidate hash, OS, browser, assistive technology, language, result and issue owner. Use synthetic records in a separate profile. Avoid changing a person's existing accessibility settings.

1. Use keyboard or screen reader navigation to skip the header, search for a plant, dismiss the menu, change language, filter Finder, finish and revisit the quiz, save and compare. Check the blog empty state and recovery.
2. Add two instances, distinguish their names, edit care, snooze and complete one occurrence, add a journal photo and compare dates. Check spoken status after an error and after closing the dialog.
3. Switch all four themes, verify focus visibility, use the FloraView layer list without dragging, export a PNG, and try a text-only FloraDoctor review. Verify that the public observation flow has no preview explanations.
4. On real phones repeat at large text size with reduced motion. Rotate during editing, deny an optional permission, use a synthetic image and restore a backup in a fresh profile. Record clipping, lost focus, inaccessible gestures, memory failures and wrong-language output.

## Recovery and operational rollback

The rehearsal used isolated Chrome profiles, generated images and synthetic multilingual entries. No production rollback ran. The checkout and clean archive each returned successfully from the full-catalogue fallback `cbf91b1` and the earlier 300-entry Phase 8 client. The independent archive also returned from the Phase 7 and Phase 6 clients. The three older test archives matched the application files of their phase handoffs. Differences were confined to documentation. On the older clients Eastern Bluestar retained its stored identity and accepted a journal entry while its catalogue profile was unavailable. Its linked profile and decoded photograph returned on the candidate.

1. Import a version 2 garden containing growing and archived plants, one schedule and one event. Add a linked journal photo. Claim a reward and pause earnings to stabilize the ledger. Retain an observation photo and a design background by explicit choice. Record all nine initial database rows, media digests, v1 and v2 reward values, and saved and comparison lists containing an unknown ID.
2. Simulate a version upgrade. Abort after a synthetic write completes, reopen and compare the original rows and exported backup. The aborted transaction restored the original version and bytes.
3. Open the same disposable profile on the earlier build at the same intercepted origin. Save a second journal entry. Reopen the candidate, check the single added row and all original records, then preview the older backup. Existing plant families were skipped. The latest export included both entries.
4. Restore that version 3 file in a fresh profile and export again. The garden, care history, notes and photo round-tripped. The file excluded rewards, observations and designs. A deliberately newer database in the disposable profile produced a storage alert and retained its records unchanged.

**If a future approved release fails**, the release owner should halt promotion, retain both artifacts and identify the last compatible build. Treat private telemetry, broken storage, missing entries, duplicate reward debits, inaccessible essential controls or changed indexing as reasons to stop. Record versions, symptoms and counts without collecting notes or files.

- Engineering should repeat the rehearsal with the exact candidate and proposed fallback. Keep origin, routes, database version and published asset references compatible. Keep older hashed assets available to open tabs. If a client cannot read a newer schema, preserve storage and prepare a compatible reader or forward fix.
- Save in-progress edits first. Keep the current browser profile, original keys and IndexedDB intact. Close conflicting tabs. Never clear site data or overwrite an existing garden from an older export. Download the latest garden and separate reward files where available and protect them as private, unencrypted files. Validate a copy in an isolated profile.
- Editable FloraView scenes and FloraDoctor history stay in the original profile. A PNG is a visual copy only. Garden restore adds missing families and can repair matching photo references. It cannot merge divergent journals. The reward ledger cannot merge independently edited balances. Retain both copies on conflict.
- Only an authorized operator may switch the application artifact on an approved target. Keep storage untouched. Recheck private exclusions, localized public pages, a synthetic new entry and the return path before reopening access. Phase 6 can preserve newer observation rows while lacking their UI. Prefer a compatible build with all required features. Actual hosting rollback and caching remain unverified.

See [storage contracts](companion-storage.md), [My Garden](my-garden.md), [care](plant-care.md), [journal](growth-journal.md), [FlowerBucks](flowerbucks.md), [FloraView](floraview.md) and [FloraDoctor](floradoctor.md).

## Repeat local verification

Use clean archives with Node 24, npm, cached locked dependencies, Git and installed Chrome. The pinned application is the strict comparison baseline. For recovery also build the previous 2.0 preview and the verified pre-garden production client. Keep the builds intact while the tests run. Run the Mac suite separately with Swift and WebKit. If dependencies are uncached, allow a normal locked install by omitting `--offline`.

```sh
set -e
work=$(mktemp -d)
mkdir "$work/baseline" "$work/candidate" "$work/previous" "$work/legacy"
git archive de9bd12 | tar -x -C "$work/baseline"
git archive af2c1b6 | tar -x -C "$work/previous"
git archive 4502864 | tar -x -C "$work/legacy"
git archive HEAD | tar -x -C "$work/candidate"
for build in baseline previous legacy
do
  (cd "$work/$build" && npm ci --offline --no-audit --no-fund && npm run build)
done
cd "$work/candidate"
npm ci --offline --no-audit --no-fund
npm test
npm run lint
npm run build
npm run test:build
npm run check:release -- "$work/baseline"
node --expose-gc scripts/measure-foundation.mjs
FLORASEEK_LEGACY_DIST="$work/legacy/dist" FLORASEEK_PREVIOUS_DIST="$work/previous/dist" npm run test:rollback
npm run test:release
npm run test:accessibility
npm run test:catalogue
npm run test:visibility
npm run test:companion
npm run test:garden
npm run test:care
npm run test:journal
npm run test:rewards
npm run test:designs
npm run test:doctor
```

Run `npm run test:webkit` in the candidate directory for the optional Mac suite. For additional recovery tests, extract the 300-entry revisions `50f4802` (Phase 8), `027f907` (Phase 7) and `7e09000` (Phase 6) from the original repository. Install and build each in a separate directory as above. From the candidate directory repeat `npm run test:rollback` with `FLORASEEK_PREVIOUS_DIST` pointing to each absolute dist path. Without that variable the rollback test exercises a same-build restart only. Use only trusted local builds. The Chrome harness intercepts simulated origins and the Mac test serves local files on a temporary loopback port. For an optional network check limited to the current preview, run the following from the candidate directory. This mode disables redirects. The default audit without arguments targets production.

```sh
npm run audit:crawlers -- --preview-only=https://floraseek-m8yepbuz7-floraseek.vercel.app --json="$work/preview-audit.json"
```

## Release decisions and owners

The catalogue decision is closed. The remaining roles are proposed. Local automation cannot provide independent approval or evidence from physical phones.

| Decision or issue | Responsible role | Required evidence or disposition |
| --- | --- | --- |
| Catalogue and accepted baseline | Project owner | **Resolved.** Approved all 310 entries and additional photos. Verified a clean build and reconciled the sitemap. Retain `cbf91b1` as the original catalogue snapshot. Use `de9bd12` as the current build baseline. |
| French metadata | Project owner and French editor | **Giant taro resolved.** Two other [wording proposals](editorial-review.md#other-french-descriptions-for-review) are in the Git preview for review. Obtain independent French, safety and horticultural decisions and owner acceptance before release. |
| Hardware and accessibility | QA and accessibility leads | Confirm the device matrix and record manual VoiceOver, TalkBack, NVDA, zoom, touch, photo, storage and recovery results. Resolve any essential workflow failures and rerun the affected suite. |
| Content and translations | Editorial and language reviewers | Complete independent review of the [editorial findings](editorial-review.md) in English, French and Simplified Chinese. Public FloraDoctor supports observations only. Follow the [FloraDoctor review register](floradoctor.md#editorial-review-before-public-use). Keep possible causes restricted to local preview. Publishing them requires a separate reviewed change. |
| Runtime and tooling | Frontend maintainer | Track entry size, slower-device memory and dependency maintenance. Review existing ESLint 8 and transitive deprecations and npm notices for esbuild and fsevents. The Git preview includes the audited dependency fixes. Both full and production-only npm audits reported zero known vulnerabilities at verification. |
| Field performance and privacy | Performance and privacy leads | Compare equivalent authorized field samples when available. Check the real collector and host behavior separately with synthetic sessions under an approved plan. No customer data is needed in the report. |
| Launch authorization | Release owner and project owner | Identify the production target, approved release artifact and compatible rollback artifact. Record operator, date, prior milestone acceptance, open risks and explicit authorization. Until then, keep the hosted candidate in preview only. |
