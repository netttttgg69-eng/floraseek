# Floraseek 2.0 release readiness

**Hold deployment.** Local verification passed on `floraseek-2.0/release-candidate`. The catalogue decision, independent review and physical device checks below are open. No target, release date or production action has been authorized. No remote configuration, live traffic, customer records or paid services were used.

## Candidate and evidence

The application under test is `37f1572`. Checkpoint `e2452de` adds the optional WebKit test and isolates the performance measurement. The clean extraction matched all 1,498 Git files at that checkpoint. Source, production build configuration, database code, dependency versions and lockfile stayed identical between those checkpoints.

Two sets of inputs matter. **Clean** means tracked files from a Git archive and a separate offline installation from the lockfile. **Integrated** includes existing local edits. The integrated checkout contains 10 additional perennials and catalogue photo work. The 34 modified and 151 untracked files were present at intake and remain unstaged. The branch alone would omit 30 localized profile URLs relative to the checkout. Do not substitute one build for the other.

Each comparison uses the same catalogue inputs on both sides of Phase 7 handoff `027f907`. The earlier clean archive used the same application as that handoff. The integrated baseline was reconstructed from that revision and the verified pre-existing build inputs. Its six initial asset sizes and complete SEO snapshot matched the saved Phase 7 measurements. These local references have no production sign-off.

| Result | Clean | Integrated |
| --- | ---: | ---: |
| Node tests passed, none skipped | 147 | 149 |
| Chrome suites passed | 10 | 10 |
| Mac WebKit route, language and zoom combinations passed | 18 | 18 |
| Catalogue entries | 300 | 310 |
| Localized profile pages | 900 | 930 |
| Credited photo pages / placeholder pages | 750 / 150 | 930 / 0 |
| Image inventory in bytes | 96,608,729 | 112,492,393 |
| Sitemap URLs | 951 | 981 |
| JSON-LD documents validated | 2,814 | 2,904 |
| HTML heads compared | 1,354 | 1,384 |
| Static redirects compared | 393 | 393 |
| Non-indexable documents checked | 9 | 9 |

Lint with zero warnings, production build, catalogue and search validators passed for both. Additional ESLint checks covered the changed JavaScript tooling. The two extra unit tests come from the existing worktree. The original paths, binary diff and all 185 content digests matched at handoff. The archive used Node 24.18.0 and npm 11.16.0 on macOS 27.3. Offline installation resolved 303 packages with the existing deprecation and install-script notices.

### Performance and search visibility

| Bytes | Phase 7 clean | Candidate clean | Phase 7 integrated | Candidate integrated |
| --- | ---: | ---: | ---: | ---: |
| Entry JavaScript | 496,485 | 497,142 | 498,464 | 499,121 |
| Entry JavaScript gzip | 130,101 | 130,316 | 130,620 | 130,842 |
| HTML-linked JavaScript and CSS | 1,006,353 | 1,007,413 | 1,051,673 | 1,052,733 |
| Sum of individually gzipped files | 253,377 | 253,667 | 261,519 | 261,816 |

- The localized bypass link, panel focus handling, fragment handling and heading layout added 657 bytes of entry code and 403 bytes of CSS before compression. The six initial assets grew by 290 and 297 gzip bytes respectively. The integrated entry has only **879 bytes** left before the existing 500 kB warning. Keep large features lazy. Finder, garden workspace, rewards panel, FloraView, canvas, designs and FloraDoctor remain separate chunks outside the initial HTML.
- The benchmark now omits a Vite client scan that could outlive the short server-side measurement. Using the same harness on both integrated inputs, the four header search runs took 3.5–5.0 ms before and 3.9–6.8 ms after. Each returned 460 aggregate matches. The 620 warm profile translators took 27 and 30 ms respectively with retained heap deltas under 1 MB in magnitude. These small local samples vary with system load. No comparable field Core Web Vitals report was available.
- There are zero intentional changes to public URLs, canonicals, alternates, structured data, robots, sitemap, analytics or redirects. The comparison normalizes only Vite asset hashes in HTML heads. It checks the complete document list, legacy redirect documents, hosting rules and preference bridge. Separate validators check reciprocal language links, local assets, schema and exclusion of My Garden, Saved Plants and 404 in each language. In disposable copies, the comparator rejected changes to hosting status, sitemap, private indexing, redirect script and redirect body.
- Browser tests intercept the analytics script locally. They exercise the installed filter for public events, private entry and in-app navigation, query and fragment removal, DNT and GPC. Unit tests cover referral classification, unsafe referrers, existing provider identities and unavailable storage. The [analytics review](ai-referral-analytics.md) describes the separate provider checks. No live collector or crawler probe ran.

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
| Chrome 159, Playwright Core 1.66, macOS | 320, 390, 640, 768 and 1440 CSS px, keyboard, focus return, modal isolation, reduced motion, simulated touch and 2× visual zoom. Inspected accessibility trees in English, French and Simplified Chinese. | Spoken navigation, announcements and interaction with actual assistive technology |
| Native Mac WebKit, ephemeral WKWebView | My Garden, Finder and FloraView in all languages at 100% and 200% page zoom. Checked one main heading, reflow and garden backup dialog. | Safari browser controls, VoiceOver and device-specific behavior |
| Proposed physical iPhone Safari and Android Chrome | Pending hardware access | Portrait, landscape, virtual keyboard, touch targets, pinch zoom, photo input, memory pressure, file recovery and browser restart |
| Proposed desktop Safari with VoiceOver and Windows browser with NVDA | Pending independent review | Reading order, landmarks, speech, focus, live regions, errors and zoom through the main journeys |

The product owner and accessibility reviewer should confirm supported versions and record the candidate hash, OS, browser, assistive technology, language, result and issue owner. Use synthetic records in a separate profile. Avoid changing a person's existing accessibility settings.

1. Use keyboard or screen reader navigation to skip the header, search for a plant, dismiss the menu, change language, filter Finder, finish and revisit the quiz, save and compare. Check the blog empty state and recovery.
2. Add two instances, distinguish their names, edit care, snooze and complete one occurrence, add a journal photo and compare dates. Check spoken status after an error and after closing the dialog.
3. Switch all four themes, verify focus visibility, use the FloraView layer list without dragging, export a PNG, and try a text-only FloraDoctor review. Verify that the public observation flow has no preview explanations.
4. On real phones repeat at large text size with reduced motion. Rotate during editing, deny an optional permission, use a synthetic image and restore a backup in a fresh profile. Record clipping, lost focus, inaccessible gestures, memory failures and wrong-language output.

## Recovery and operational rollback

The rehearsal used isolated Chrome profiles, generated images and synthetic multilingual entries. No production rollback ran. Both builds returned successfully from the archived Phase 7 build and from the older Phase 6 build that predates FloraDoctor.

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

Use separate empty directories for archives. Keep both local builds unchanged while browser tests are running. The example uses the tracked application with the Phase 7 handoff as a comparison. It requires Node, npm, cached locked dependencies, Git and installed Chrome. Run the WebKit command separately on a Mac with Swift and WebKit.

```sh
set -e
work=$(mktemp -d)
mkdir "$work/baseline" "$work/candidate"
git archive 027f907 | tar -x -C "$work/baseline"
git archive HEAD | tar -x -C "$work/candidate"
(cd "$work/baseline" && npm ci --offline --no-audit --no-fund && npm run build)
cd "$work/candidate"
npm ci --offline --no-audit --no-fund
npm test
npm run lint
npm run build
npm run test:build
npm run check:release -- "$work/baseline"
node --expose-gc scripts/measure-foundation.mjs
FLORASEEK_PREVIOUS_DIST="$work/baseline/dist" npm run test:rollback
npm run test:release
npm run test:visibility
npm run test:companion
npm run test:garden
npm run test:care
npm run test:journal
npm run test:rewards
npm run test:designs
npm run test:doctor
```

Run `npm run test:webkit` in the candidate directory for the optional Mac suite. To repeat the older rollback, also build `7e09000` in a separate directory and pass its absolute dist path to `FLORASEEK_PREVIOUS_DIST`. Without that variable the rollback test exercises a same-build restart only. Use only trusted local builds. The Chrome harness intercepts simulated origins and the Mac test serves local files on a temporary loopback port. The live crawler audit is outside this local procedure.

## Release decisions and owners

These are proposed roles. No sign-off is implied.

| Decision or issue | Responsible role | Required evidence or disposition |
| --- | --- | --- |
| Catalogue and accepted baseline | Product and catalogue owners | Select the exact reviewed photos, content, routes and tests. Rebuild a clean commit and reconcile its sitemap against the intended public inventory. Keep unrelated local work separate. |
| Hardware and accessibility | QA and accessibility leads | Confirm the device matrix and record manual speech, zoom, touch, photo, storage and recovery results. Resolve any essential workflow failures and rerun the affected suite. |
| Content and translations | Editorial and language reviewers | Review English, French and Simplified Chinese in context. Follow the [FloraDoctor review register](floradoctor.md#editorial-review-before-public-use). Keep possible causes restricted to local preview. Publishing them requires a separate reviewed change. |
| Runtime and tooling | Frontend maintainer | Track entry size, slower-device memory and dependency maintenance. Review existing ESLint 8 and transitive deprecations and npm notices for esbuild and fsevents. No dependency bump or registry audit was performed. |
| Field performance and privacy | Performance and privacy leads | Compare equivalent authorized field samples when available. Check the real collector and host behavior separately with synthetic sessions under an approved plan. No customer data is needed in the report. |
| Launch authorization | Release owner and project owner | Identify the exact target, approved artifact and compatible rollback artifact. Record operator, date, prior milestone acceptance, open risks and explicit authorization. Until then, keep this work local. |
