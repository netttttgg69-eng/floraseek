# Floraseek 2.0 · Final release preparation

### GitHub release candidate

- [x] Resumed at `5d3c116`. Fetched origin. The candidate was nine commits ahead of `0d560a1` with no incoming commits. No tracked edits. Saved checksums for all seven untracked promotional files outside the repository. Keep those files and private Search Console material out of Git. Production remains on hold.
- [x] Reviewed the release, device, editorial, analytics, prior search and recovery records. The last verified production deployment used `e55a4b4`. The separate local worktree has one newer brand commit, `bcd27e4`, with six predicted conflicts. Reconcile it on the candidate only. Preserve the existing 2.0 storage, localized profiles, accessibility and public FloraDoctor restrictions.
- [x] Verified both requested French proposals against ASPCA and NC State. The species entry for Jack-in-the-pulpit discusses ingestion and does not support the earlier dermatitis attribution. The genus record specifically covers possible irritation from leaf sap and fruit pulp. Keep the wording conditional and record independent approval as pending before release.
- [x] Corrected just the two flagged French profile descriptions for candidate review. Reproduced the earlier omission in a failing test, then passed all seven editorial tests. Recorded the precise texts and corrected the citation in the [review register](docs/editorial-review.md#other-french-descriptions-for-review). Independent decisions remain open.
- [x] Integrated the existing brand identity commit on the release branch. Reconciled six conflicts by keeping the decoded fragment handling, preference notice and all previous translations while adding the new copy and official links. The merged candidate passed lint, 157 tests, both build validators and the Chrome visibility suite. Accessibility detected one 18 px tall photo credit profile link on the 320 px French About page. Resolve and rerun before pushing.
- [x] The live read-only audit returned 135 responses. Seven user-agent checks flagged only the existing short Contact page at 110 characters. No redirect or noindex problems. Built the actual current production revision `e55a4b4` offline for a storage rehearsal. The first accessibility retest passed credit target sizing and revealed two overflowing headings in the new 667 px About check at 200% text. Adjusted the grid to respond to enlarged text.
- [x] Fixed the credit links’ minimum size and made the policy grid stack when text is enlarged. All 68 local axe states and 231 reflow checks now pass, including About and Contact. Measured every profile link in the credits list, including deferred items. Automated colour review remains incomplete.
- [x] Tested a read-only visit to Saved Plants and Compare on an offline copy of production `e55a4b4` using a synthetic 2.0 garden. On return, all nine record envelopes, attachment hashes, comparison and saved IDs, legacy reward state and v2 ledger matched. The production version cannot show new species or companion views. Rehearsed rollback and return with `af2c1b6`, including edits, failed upgrades, stale imports, fresh-profile restore and newer-version rejection. Added automated checks for host-specific noindex, favicons, official profiles and snippet directives. The 22 focused SEO and editorial tests and focused lint passed.
- [ ] Finish production preparation

### Earlier testing preview

**[Earlier preview · af2c1b6](https://floraseek-5sztrxs10-floraseek.vercel.app/) · Production remains on hold.** On recovery inspect this section, Git status and recent commits on `floraseek-2.0/release-candidate`. Retain the same host throughout a test cycle. Each preview has independent browser storage. Use synthetic fixtures and keep production, user records, system settings and the seven unrelated promotional files unchanged.

### Approved French giant taro description

- [x] Resumed at `93a2c25` with a clean tracked tree and the same seven untracked promotional files. The user authorized one French metadata correction. Rechecked the [RHS species profile](https://www.rhs.org.uk/plants/197177/alocasia-macrorrhizos/details) and the existing French care warning. Use the independent build of `f643ed3` as the baseline. Keep all other metadata and public safety gates intact.
- [x] Reproduced the omission in a failing editorial test. Updated the runtime French entry and its translation source together. The six editorial tests passed. The 156-character description now starts with the ingestion warning and distinguishes edible taro before giving care tips. Added browser assertions for the canonical URL and three description fields after Finder navigation and reload in every language.
- [x] Lint, 155 unit tests, production build and both static validators passed. The unmodified strict comparison rejected the old French head as expected. Compared every head independently after normalizing Vite filenames. Only the French giant taro page changed, with exactly three substitutions in the description, Open Graph and WebPage JSON-LD. The strict checker passed against a disposable baseline copy with just those substitutions. All 1,384 heads, 393 redirects, sitemap, robots, hosting rules and preference bridge verified. Entry stayed 495,395 bytes. Linked assets rose six gzip bytes to 260,835.
- [x] Rollback and return preserved synthetic records and attachments. Chrome passed release and catalogue journeys including all three giant taro locales through Finder and reload. WebKit passed 36 cases. Local axe passed 64 states and 189 reflow checks with colour contrast still requiring manual review.
- [x] Strengthened the build validator to compare one description, one Open Graph description and one WebPage description on all 930 profiles. Both validators and focused lint passed. The private review reader now includes all 170 custom title and description pairs in three languages. Checked all 324 items at 320 and 1440 px, filtering and the exact French text, without outbound requests.
- [x] All 11 Chrome suites passed including FloraDoctor’s restricted public result, FloraView, FlowerBucks, journal, care, storage, visibility and garden recovery. Added an isolated crawler audit mode for the preview to prevent accidental live-site checks. Mocked tests proved that every request stays on the selected host and redirects are disabled. Missing noindex headers, incorrect canonical and Open Graph URLs and accidental HTML noindex directives are reported. Focused lint passed on all modified scripts and tests.
- [x] Latest checkout passed lint, all 156 Node tests, production build, 981 prerendered indexable routes and both static validators. Repeating the strict checks from the packaged commit before the approved preview refresh.
- [x] A fresh offline install from the archive of `af2c1b6` passed lint, all 156 tests, production build, both validators and the strict comparison with the working build. All files under `dist/assets` matched. Verified 1,472 input hashes in the local preview rehearsal. Confirmed the original Vercel project, earlier preview and production deployment ID before proceeding.
- [x] Vercel verified 1,472 candidate inputs and generated 981 indexable routes for `af2c1b6` in a 26-second build. [Preview](https://floraseek-5sztrxs10-floraseek.vercel.app/) `dpl_G35mhHEQCojSXCYX9QqP1TAWjwER` reached READY with no aliases. Confirmed the production ID was unchanged. Generated the new device QR in temporary storage and verified the decoded URL.
- [x] All 27 hosted pages matched the local archive, including the three descriptions, WebPage and canonical on each giant taro variant. All 42 HTTP checks, three Chrome journeys, 36 WebKit checks and 56 hosted axe states passed. Only colour contrast was marked incomplete. The preview-only crawler audit returned 134 expected successes and three expected 404s. All 137 responses carried noindex, with zero findings. No preview error or fatal groups in the 15-minute runtime query.
- [x] On the physical Mac in a Safari private window, tested the French giant taro route. Option-Tab and Return reached main content. The expanded care guide exposed the ingestion warning and distinction from food taro. Added two synthetic specimens with accented nicknames, verified both headings and action names after reload, and reopened Care, Journal and FloraDoctor with Escape then Space. The French introduction described the limits on diagnosis. Speech and mobile testing remain open. Safari timed out during window cleanup. Avoid sending a second close shortcut without confirming the active window.
- [x] Repeated the isolated four-theme tests on the clean build. No axe colour violations in 224 combinations. Sampled minima were 7.74:1 for dialog copy, 8.10:1 for gallery labels and 7.22:1 for FloraView body text over the bundled photo. Manual display and speech checks remain open. Safari still timed out on read-only checks, so private window closure remains unconfirmed.
- [x] Screened all 310 English page descriptions for risk terms and compared the 18 matches in French and Simplified Chinese. Of 12 explicitly mentioning toxicity, poison or danger, the French tarragon snippet uses general animal precautions. The French Jack-in-the-pulpit snippet also retains a precaution without specifying irritation. Checked ASPCA and NC State records, recorded proposals for separate review and preserved those metadata fields. The user authorized only the French giant taro change.
- [x] Updated the review register, device steps, release report, roadmap and QR. Verified 116 local links and fragments in the final documents, 19 distinct preview links, QR bytes and script coverage. All 185 original files accounted for. The French profile catalogue is the only additional change among those hashes since the previous preview. The seven promotional files still match. No application files changed after packaging. Repeating the browser tests on the clean archive.
- [x] The clean archive passed all 11 Chrome suites, the accessibility suite and all 36 WebKit checks. Strict comparison against a fresh build of `3aecae9` passed. Compared the HTML of all 1,384 documents with `f643ed3` after accounting for the approved text, Vite filenames and randomized homepage galleries. No other changes. All 19 preview links passed HTTPS checks on retry after one timeout. The final Vercel query showed no preview error or fatal groups, no aliases and the unchanged production ID.
- [x] Finish SEO verification and handoff. The [preview](https://floraseek-5sztrxs10-floraseek.vercel.app/fr/plants/alocasia-macrorrhizos), [device matrix](docs/device-testing.md), [review register](docs/editorial-review.md) and [release report](docs/release-readiness.md) are current. Resume at the open checks below. No production deployment, Git push, settings changes or data migration.

### Editorial, language and horticultural review

- [x] Resumed from `1413e4a` with seven unrelated promotional files still untracked. The prior device testing preview served `080a0c5`. Keep this pass on the candidate branch and use no personal records.
- [x] Read the FloraDoctor revision 1 register and rechecked the three university extension sources for five conditional patterns. Retain the observation-only public gate and the existing interpretation of saved answers. Independent sign-off remains open.
- [x] Scanned 320 catalog files per translated locale, covering 18,106 entries. No missing placeholders, empty values or duplicate JSON keys. Checked numeric differences and references. Found an ambiguous French palm label, imprecise moisture and leaf-spacing translations, and form text that implied public interpretation. Read the ten new perennial source pages and checked the indoor guidance against the original observations.
- [x] Revised the trilingual FloraDoctor introduction and privacy notice so the public form no longer promises a comparison. Clarified wet substrate, uncertain readings, leaf spacing and follow-up wording. Kept all revision 1 fields, rules, escalation paths and data intact. Expanded local browser tests for all three public locales and both steady and rapid changes. Passed 149 tests, lint, build, both validators, strict release comparison and the full doctor suite including private history, failure and recovery.
- [x] Qualified shared localized names with scientific names where people choose a plant, preserving canonical labels and both search results. Added tests for all 18,106 translated entries, unique choice labels in all languages, nickname precedence and the two palms. Passed 152 unit tests, lint, build, static and strict release checks. Automatic review initially hit a usage limit before Chrome ran. On resumption checked the working tree and branch again. The branch now tracks its remote. No network Git operations requested.
- [x] Approval review resumed. The isolated catalogue browser suite passed in English, French and Simplified Chinese, including both French palm choices through Finder, saving and comparison at 320 px. No credits purchased or external data changed.
- [x] Updated pet exposure advice before symptoms in English, French and Simplified Chinese. Removed an unsupported beginner-watering generalization and described both wet and dry conditions for a drooping peace lily. Clarified localized giant taro and bamboo palm precautions. Standardized the NC State publisher label including 119 French guide citations without a translated title. Evidence links in the review register. All 154 unit tests, lint, build, static validators and release comparison passed. All 415 published safety and edibility fields have a source and a named taxon. No cat or dog status conflicts detected.
- [x] Expanded the build validator to compare every rendered planting and care list, including legacy pages, steps, notes and source links. Verified 8,151 steps, 216 notes and 2,055 citation occurrences across 930 profiles. The initial WebKit run exited without diagnostics. The repeat passed 36/36. Axe passed 64 states and 189 reflow checks. The journal suite stopped during disposable profile cleanup after its English journey. Added bounded retries for that temporary directory only.
- [x] Retested journal cleanup and all three journal journeys successfully. The branch already has an independently created Git preview at `0d560a1`. Confirmed the original project and unchanged production ID. Preserve that preview, prior storage origins and the remote branch. Prepare the full editorial build from a separate archive.
- [x] Completed all 11 existing local Chrome suites including rollback to the previous preview build. Verified a fresh offline archive of `f643ed3` with lint, 154 unit tests, production build, all catalogue and search validators and strict comparison with `080a0c5`. Confirmed 1,384 matching heads, 393 unchanged redirects and a 142-byte increase in the compressed initial assets. The preview-only rehearsal verified all 1,472 build inputs including the new name helper.
- [x] The [editorial preview](https://floraseek-es4llpthv-floraseek.vercel.app/) is READY under `dpl_BYyS5j6JFUhuDWwsoXcpcZ9Rg5JK`. Vercel verified 1,472 hashes for `f643ed3`, 981 indexable URLs and a 28-second preview build. No aliases, Git push or configuration changes. Generated and decoded the new QR locally.
- [x] Verified 27 preview pages against the clean archive across the three languages, including both palms, giant taro, sago palm, three perennials, pet guidance and the beginner article. All 42 HTTP checks, three Chrome journeys, 56 hosted axe states and 36 hosted WebKit checks passed. Automatic contrast review remains incomplete. No error or fatal groups in the 15-minute preview query. Production ID remains unchanged.
- [x] Added a local-only three-column reviewer for the 310 profiles and 14 FloraDoctor fixtures. Used the same cases as the tests, corrected the blank case to start with every answer unknown and verified the observation-only public result on all 46,080 combinations. Lint and 154 tests passed. Checked 324 review items at 320 and 1440 px, navigation and filtering with zero external requests. Review HTML stays outside the deployed site.
- [x] Finish editorial verification and handoff. Published no production changes. Updated the [review register](docs/editorial-review.md), [FloraDoctor evidence](docs/floradoctor.md), [device checklist](docs/device-testing.md), QR, roadmap and [release report](docs/release-readiness.md). Verified 16 testing links, the decoded QR and all local documentation links. Five of 185 original files have intentional code-only changes in FactSource, PlantGuides, DiscoveryResult, ComparePage and the catalogue build validator. The other 180 original hashes match, including the seven promotional files. No application code changed after preview packaging. Continue with the independent decisions below.

### Open checks

- [ ] Physical iPhone Safari and Android Chrome with real touch, rotation, on-screen keyboard, file selection, storage restart and recovery. No phones connected.
- [ ] Spoken VoiceOver, TalkBack and NVDA checks with real users of these tools. Review colour, focus visibility and live announcements on the target hardware. Use the [test matrix](docs/device-testing.md#evidence-to-retain-locally).
- [ ] Obtain independent language, editorial, safety and horticultural decisions in the [review register](docs/editorial-review.md). Review the [two additional French proposals](docs/editorial-review.md#other-french-descriptions-for-review) separately. Keep FloraDoctor explanations unavailable on public hosts. Retain the [release decisions](docs/release-readiness.md#release-decisions-and-owners) for field performance, privacy and compatible rollback.
- [ ] Stop before production. A production artifact and release authorization remain outstanding. Never promote this preview adapter.

### Earlier device results on 080a0c5

- [x] Inspected the preview handoff and tracked tree. This Mac runs macOS 27.3 and Safari 27.3. No recognized iOS or Android hardware on USB, no mobile tooling, VoiceOver inactive and terminal accessibility control unavailable. An initial SafariDriver session disconnected. Kept system settings unchanged. Installed cached axe-core 4.12.1 in an isolated temporary directory and began a scan of the verified preview.
- [x] Record device coverage and reproducible issues. Used a separate private Safari 27.3 window on the physical Mac and closed it afterward. Passed Option-Tab bypass, keyboard backup dialog dismissal and focus, adding Eastern Bluestar, watering setup, snooze, early confirmation, date progression, reload and journal entry. Native accessibility exposed duplicated picker names and loss of the care and journal opener after pointer activation. Axe found an invalid Finder heading role, a consequent level skip and a Saved Plants heading skip across the four viewport and language combinations. No spoken output or phone result claimed.
- [x] Kept Finder’s live match count as a real heading, used level two for Saved Plants cards and removed duplicated image names inside the plant picker. Made garden dialog openers reliable focus targets on pointer activation. All 149 tests, lint, both static validators, production build and comparison against 9a8b1ec passed. The text resize stress test identified additional narrow navigation, filter and FloraView layout issues.
- [x] Retested the same 56 route and dialog states with axe-core. All reported zero automated violations after the fixes. The 390 px navigation had extended 183 px beyond the layout viewport at 200% root text. Added a two-row header when space runs out, text wrapping, adaptable filters and room for longer FloraView labels. Retested narrow screens and adjusted the closing CSS rules before final verification.
- [x] Added a development-only axe-core dependency and `npm run test:accessibility`. All 64 local states, 189 text reflow checks, all 11 existing Chrome suites including rollback and storage recovery, and 36 ephemeral WebKit checks passed. Reviewed incomplete axe results. Flagged blog filter semantics and FloraView copy over a bright photo for follow-up. French body copy measured as low as 1.65:1 across its line boxes.
- [x] Address confirmed defects and retest. Gave the blog category filters and compact card details named groups. Extended the FloraView gradient to the width of its text. Across three languages and five width and text settings per language, the lowest sampled body contrast over the room photo rose from 1.65:1 to 7.22:1. All 64 axe states, 189 reflow checks, 36 WebKit checks, 149 tests, lint, build and validators passed again. Axe still needs human contrast review. All 1,384 page heads and 393 redirects match the previous preview, with a 298-byte increase in compressed initial assets.
- [x] Clean archive `080a0c5` passed offline install, lint, all 149 unit tests, production build, both static validators and comparison against `9a8b1ec`. Verified all 185 original file hashes. Rehearsed the preview-only build and checked SHA-256 for all 1,471 application inputs. Confirmed the same Vercel project, prior preview and production ID before refreshing the preview.
- [x] Repeated all 11 Chrome regression suites on `080a0c5` including rollback to the earlier preview, failed imports, storage denial, multi-tab conflicts, journal media, care cadence, garden restoration, rewards and local design recovery. All passed. The linked bundle is 260,687 bytes compressed. The existing preview stays available on its own browser storage origin.
- [x] Vercel confirmed [preview 080a0c5](https://floraseek-1kia7vqz9-floraseek.vercel.app/) READY under `dpl_9uWMKVWRHuYLYs6rhQpdK6w76Lzd` with no aliases. Remote logs confirm 1,471 input hashes, a 23-second build and 981 indexable URLs. The previous production deployment ID is unchanged. Generated and decoded a new local testing QR code.
- [x] The refreshed preview passed all 42 HTTP cases, the three localized Chrome journeys, all 36 ephemeral WebKit checks and 56 hosted axe scans. Only contrast needs human review in axe. The preview-specific 15-minute log query returned no error or fatal groups. The expected optional feedback tag on the preference bridge is blocked by its original CSP.
- [x] Retested on the physical Mac in a fresh Safari 27.3 private window. Option-Tab and Return reached main content. The picker exposed Eastern Bluestar once and the specimen saved as Window A. Click, Escape and immediate Space reopened the same Care, Journal and FloraDoctor dialogs. Yellow leaves, wet soil, dim light and stable pace displayed the review notice with no explanations. Sent Command-W only in the test window. Safari reported no window and timed out on the follow-up state query, so return to the original window was unconfirmed.
- [x] Supplemental offline colour checks on all four FlowerBucks themes reported zero automated violations over 224 theme and state combinations. For sampled opaque text and background pairs, the lowest computed contrast was 7.74:1 in the dialogs and 8.10:1 in the gallery. Clipping, translucency, assistive technology and display conditions still require human checks.
- [x] Document candidate, results and remaining gates. Updated the [test guide](docs/device-testing.md), [QR code](docs/preview-qr.png), [release report](docs/release-readiness.md) and [roadmap](FLORASEEK_2_ROADMAP.md). Checked all 12 tester destinations and anchors, document links, command coverage and original hashes. Commits a3f86c6, 390ce82, da116aa and 080a0c5 contain the fixes and automated regression checks.

## Prior device testing preview

**[Earlier preview](https://floraseek-51fifoewa-floraseek.vercel.app/) · Stop before production deployment.** The approved preview runs `9a8b1ec` from `floraseek-2.0/release-candidate`. This approval supersedes earlier local-only notes for this preview. No production release, domain or protection changes, migration, purchase, repository push or messages to testers. On recovery inspect Git status and recent commits, then verify the existing deployment before creating another build.

- [x] Confirmed the clean tracked tree, 185 original digests and seven unrelated untracked promotional files. Only documentation changed between `3458b0c` and `9a8b1ec`. Confirmed the existing Vercel project `floraseek/floraseek`, Vite, Node 24 and the current production deployment. The project reports no password or SSO requirement. Treat the preview as public. Use synthetic fixtures only.
- [x] Extracted the build inputs in a temporary directory. The first local test run lacked three photo register fixtures. Restored the tracked docs to the local test directory and passed 149 tests, lint, production build, both validators and comparison with the earlier verified archive. All 1,384 heads and 393 redirects matched. No change to initial assets.
- [x] The first Vercel file-reference submission reported missing files. Used the project's earlier preview approach for the 153 MB source set. A temporary preview build command assembles files from pinned public revision `2eb1a0d` and the submitted changes, verifying all 1,471 inputs against the candidate with SHA-256. No tests, project notes, secrets, Mac metadata, Wix archive or unrelated working files in the upload. The local rehearsal produced the same 2,708 output paths. Only the three randomized homepage galleries varied. The preview build guard rejected simulated production mode.
- [x] The first hosted attempt `dpl_3UgJyPDSTY9ouyE6DCNGNWf9wBQU` stopped before compilation when Vercel injected its project name into vercel.json. Allowed that one field only if it matches floraseek. Rehearsed the fix without altering any application or routing inputs. Verified the same 1,471 inputs in the remote log of the new build.
- [x] Vercel reported READY for `dpl_5TYokMNbD9jcLgrZ6rWW95WSszGj` with a preview target and no aliases. Build completed in 27 seconds with 981 prerendered URLs. Rechecked production deployment `dpl_BCmaC12KtRVWrbAab4xzNxqPyCFL` after testing. It is unchanged.
- [x] Verified 42 HTTP cases on the preview without credentials. All carried noindex, including the localized 404s and redirects. The public feed returned eight articles. Checked the compiled entry, sitemap, robots, full and thumbnail photos against local bytes. The preference bridge initially differed by the exact appended Vercel feedback tag. Original bytes and restrictive CSP verified independently. The preview host cannot initiate production preference transfer.
- [x] Hosted Chrome checks passed in three languages at 390, 320 and 1440 px using isolated contexts, with telemetry stubbed and off-host traffic blocked. Checked keyboard bypass, dialog focus and return, observation review gate, Finder, profile and image, save, compare, synthetic garden reload, export and FloraView. Ephemeral Mac WebKit passed 36 hosted checks at 100%, 200% and 400%. No error or fatal groups appeared in the deployment-specific preview log query. Actual speech and physical device results remain open.
- [x] Prepared the [device and accessibility checklist](docs/device-testing.md), test image link, local results matrix and [QR code](docs/preview-qr.png). The QR decoder returned the exact preview root. Verified all 12 unique tester destinations and anchors, local document links, Git scope and the 185 original file digests. Updated the [roadmap](FLORASEEK_2_ROADMAP.md) and [hosted verification evidence](docs/release-readiness.md#hosted-checks).

**Stopped before production.** The preview accepts unauthenticated sessions and carries noindex headers. Use test data only. Physical iPhone and Android testing, real VoiceOver, TalkBack and NVDA results, independent editorial, safety, horticultural and language review and explicit production approval are outstanding. Do not promote the temporary preview build. It is restricted to the preview environment. Preserve this URL for consistent local browser storage.

## Approved 310-entry release candidate history

These earlier checkpoints describe the state before preview approval. The active deployment and next manual checks are recorded above.

Work locally on `floraseek-2.0/release-candidate`. **Stop before deployment.** The project owner approved the full 310-entry catalogue with additional photos. Keep unrelated changes, storage and production untouched. No push, external sharing, new accounts, purchases or migrations. On recovery inspect Git status, recent commits, this file and the [readiness report](docs/release-readiness.md). Resume at the first open checkpoint.

- [x] Checked handoff `50f4802`, the empty index, 185 checksums, original binary diff and integrated SEO snapshot against the previous verification. Identified 178 catalogue paths covering ten perennials, 60 full WebP and thumbnail pairs, profile facts and sources, loading, metadata, translations, tests and registers. Exclude all seven files under docs/promotion. Original evidence is in `/private/tmp/flora-310/before`.
- [x] Integrate the approved catalogue and photo files. The 149 baseline tests, lint and both existing build validators passed. Preserved the integrated release as a local comparison input. Committed the verified 178 catalogue paths together to keep profile loading, image credits, multilingual guides and validation consistent. Installed 303 locked packages offline in the clean check directory.
- [x] Recorded the 310-entry baseline in `cbf91b1`. The main entry had 879 bytes of headroom under 500 kB. Kept formatting and existing reward keys in a small shared module and deferred wallet mutations to the existing wallet chunk. No change to events, key strings, state, storage or timing. The entry now measures 494,910 bytes. Initial gzip fell by 1,427 bytes and the combined entry, wallet and session gzip fell by 187 bytes. All 149 tests, lint, production build, both validators, head comparison and release checks passed.
- [x] The independent offline build of `cbf91b1` matched every approved page head and all six initial assets. Use it for like-for-like comparison and as the 310-entry local fallback. Tested that an Eastern Bluestar retains data and a new journal entry across this build and a 300-entry fallback. Mac WebKit passed 36 cases, now including a perennial, actual WebP decoding and 400% zoom. Chrome decoded all 120 images and exercised all ten perennials in three languages. The stricter repeat also checks each guide instruction in order.
- [x] Reconcile all 300-entry routes, media and metadata with the approved release. The independent archive and checkout retained all 951 sitemap entries and alternates. Only 30 new localized perennial URLs were added. Older heads gained scientific name aliases and keywords on 342 pages, credited images on 150 and ten entries on each of three Flower lists. All 393 redirects, robots, hosting rules and 120 new photo digests matched. The clean archive passed the new catalogue suite and round trips via the earlier Phase 8, 7 and 6 clients.
- [x] Verified all 1,645 Git files in the independent archive of `3458b0c`. All 185 original file digests still match. The prior 300 plant records, discovery profiles, English guides, 17,486 existing translation values and all earlier files under public/images remain unchanged. Both candidate builds passed 149 tests, lint, production builds, static validators, comparison with `cbf91b1` and 36 WebKit checks each.
- [x] Updated the release report and roadmap to use the approved catalogue. The older three archives matched all application inputs of the phase handoffs. An extra offline Chrome check decoded all 565 image files in the clean build. Each 320 px credits list had 310 localized profile links, 310 licence links, no overflow and working scientific-name search and empty-state recovery.
- [x] Verify clean and working builds, device coverage and recovery. Both builds finished all 11 Chrome suites in addition to the unit, lint, build, validation and WebKit checks. The three-language runs used disposable profiles. The full-catalogue fallback retained all records, including private attachments, the new plant ID and an additional journal entry written on the older build. Earlier 300-entry clients preserved the unrecognized ID through return. Aborted upgrades, future versions, duplicate imports, backups, legacy preferences and rewards passed.
- [x] Update release evidence, outstanding decisions and handoff. All 69 local links and fragments in the roadmap, progress file and release report resolve. All package test commands are documented. Verified the index, branch, original content and whitespace checks. Only the three handoff documents changed after the test revision.

## 310-entry verification

The [current report](docs/release-readiness.md) records the approved baseline `cbf91b1`, runtime `8b31729`, verification revision `3458b0c`, reproducible commands and review owners. The earlier handoff `50f4802` remains a downgrade test case.

| Check | Checkout | Independent archive |
| --- | ---: | ---: |
| Node tests, zero skipped | 149 passed | 149 passed |
| Lint, build, catalogue, search and baseline comparison | Passed | Passed |
| Chrome suites | 11 passed | 11 passed |
| WebKit at 100%, 200% and 400% | 36 passed | 36 passed |
| Credited pages / placeholder pages | 930 / 0 | 930 / 0 |
| Sitemap URLs / JSON-LD documents | 981 / 2,904 | 981 / 2,904 |
| Matched heads / redirect documents | 1,384 / 393 | 1,384 / 393 |
| Initial JavaScript and CSS gzip | 260,389 bytes | 260,389 bytes |

**Local checks complete. Stopped before deployment.** The catalogue decision is resolved. Seven pre-existing promotional files remain untracked. No changes to user storage, production, remote branches, hosting, analytics configuration or dependencies.

**Outstanding reviews.** QA needs access to physical iPhone and Android devices and real screen readers. Independent editorial, horticultural, safety and language reviews remain open. Keep FloraDoctor explanations restricted to local preview. No comparable field measurements were available and no live collector, crawler or host rollback was tested. The release owner still needs to confirm the target, release and rollback artifacts and separate launch authorization. Recheck any changed application before promotion.

## Prior Phase 8 verification history

The following notes describe the original handoff. The approval and checks above supersede the earlier catalogue decision and file counts.

Approved for local pre-deployment work only on `floraseek-2.0/release-candidate`. **Stop before deployment.** No push, live changes, external processing, accounts, spending or irreversible migrations. On recovery inspect Git status, recent commits, this file and the [roadmap](FLORASEEK_2_ROADMAP.md). Resume at the first open checkpoint and stage only named Phase 8 files.

- [x] Verified Phase 7 handoff `027f907` and created the local branch. Empty index, all 34 modified and 151 untracked files matched, including the binary patch. SEO snapshot unchanged. All 149 baseline tests and lint passed. Temporary comparison files in `/private/tmp/flora-phase8/before`.
- [x] Reviewed the interaction principles and header. Add a localized keyboard bypass and restore focus on mobile panel dismissal. Use isolated Chrome and synthetic backups. Test both the integrated tree and a separate Git archive because their catalogue and SEO inputs differ. Real assistive technology and hardware review, editorial approval and target selection remain separate.
- [x] Keyboard navigation and localized layout. Added a theme-aware bypass link, mobile search and menu entry and Escape focus, plus safe fragment scrolling for unusual shared links. Preserved the main landmark and preregistered destinations. All 149 tests, lint, build, both validators and Phase 7 head comparison passed. Browser review follows.
- [x] Accessibility and privacy regression checks. Added npm run test:release with Chrome accessibility tree, landmark, keyboard, touch, 2× visual zoom, five layout widths and reduced-motion checks. Verified the queued analytics filter, GPC, DNT, malformed fragments, private deep links and in-app transitions with a local script stub. Passed in all locales. Screenshots caught a separate 320px English heading overlap.
- [x] Mobile headline clearance. Kept the leaf clear of the heading without constraining rotating words. Checked 320, 390 and 608px bounds and inspected fresh phone screenshots. The updated release browser tests, 149 tests, lint, build, head comparison and both validators passed. Independently installed 303 locked packages offline in the clean archive directory. npm reports existing deprecation and install-script warnings.
- [x] Recovery and rollback rehearsal. Added npm run test:rollback. Verified genuine local Phase 6 and 7 rollbacks with a journal write on the older client and successful return. Checked v2 to v3 garden restore, existing plant skips, private backup separation, aborted upgrade after a synthetic delete, future database refusal, all nine original rows, media digests, legacy and live rewards, saved and comparison bytes. All profiles were disposable.
- [x] Release comparisons and performance checks. Added npm run check:release for two local builds. Reconstructed the integrated Phase 7 build from verified source inputs. Confirmed all 1,384 heads, 393 redirect documents, hosting rules, preference bridge, robots and sitemap. Initial gzip grew 262 bytes at ac471a4. Warm translations covered 620 profiles, search took 3.9–5.4 ms with 460 matches. No field measurements used. Recheck after final navigation changes.
- [x] Added handling for Escape after tabbing back to the mobile opener, a localized search close label and keyboard tests. The 149 tests and lint passed. Verify the additional interactions on the final builds.
- [x] Application revision `37f1572` passed 147 clean and 149 integrated tests, lint, builds and validators. Both matched Phase 7 SEO, including 393 redirects each. Initial gzip deltas are +290 and +297 bytes. Extra keyboard checks passed. Offscreen Mac WebKit passed 18 route, locale and zoom combinations per build with ephemeral storage. Real phone and assistive technology tests remain open.
- [x] Stabilize the SSR benchmark and retain repeatable WebKit checks. The short SSR-only benchmark could close during Vite client dependency discovery. Disabled that unused scan for this measurement only, then ran the identical harness on both inputs. Added optional Mac npm run test:webkit and verified 18 checks on the integrated build. All ten Chrome suites passed on both versions of application revision 37f1572.
- [x] Full integrated and clean candidate verification. Both builds passed all ten Chrome suites, the Mac WebKit suite and the Phase 6 and 7 rollback tests. The clean archive matched all 1,498 committed files at e2452de. Extra lint on changed JS tooling passed. Five deliberate mutations to disposable comparison fixtures correctly failed. All 185 original hashes, binary diff and empty index verified.
- [x] Workflow review, release gates and handoff. Documented the five interaction principles across the workflows, test commands, known issues, proposed owners, deployment hold and recovery plan in the [release readiness report](docs/release-readiness.md). Updated the roadmap. No release action authorized.

**Stopped before deployment.** Local checks are complete on the development branch. Production, remote branches, the original 34 edits and 151 untracked files remain untouched. No live profiles, uploads, migrations, new accounts, spending or external messages. Do not promote the clean archive or the working tree without the content decision and outstanding release reviews.

## Phase 8 verification

Application `37f1572` and verification tools `e2452de`. The production code and build inputs stayed the same after `37f1572`. Comparison baseline `027f907`. The clean archive used a fresh offline install from the lockfile. Results below include English, French and Simplified Chinese.

| Check | Clean | Integrated |
| --- | ---: | ---: |
| Node tests, zero skipped | 147 passed | 149 passed |
| Lint, production build, catalogue and search validation | Passed | Passed |
| Chrome suites including accessibility, storage and rollback | 10 passed | 10 passed |
| WebKit checks at 100% and 200% | 18 passed | 18 passed |
| Phase 7 HTML heads matched | 1,354 | 1,384 |
| Redirect documents matched | 393 | 393 |
| Sitemap URLs / JSON-LD documents | 951 / 2,814 | 981 / 2,904 |
| Initial JS and CSS gzip | 253,667 bytes | 261,816 bytes |

**Recovery.** Verified v2 import, v3 export and fresh-profile restore, failed upgrade rollback and future-version refusal. The same disposable profile retained private media, preferences and a new journal entry across separate Phase 6 and 7 fallback runs and returns. No real browser storage or live host was involved.

**Remaining decisions.** The tracked catalogue has 300 entries and 150 localized placeholder pages. The checkout has 310 entries and no placeholders. Preserve the separate work until the catalogue owner selects the release inputs. Physical mobile and actual screen reader checks, independent horticultural, safety and language approvals, and product approval of a target and rollback artifact remain outstanding. Keep the FloraDoctor public guidance restriction. No comparable field data was available. Reverify any changed candidate before requesting separate launch authorization.

## Phase 7 history

Approved through Phase 7 on `floraseek-2.0/floradoctor`. Stop before Phase 8. No deployment, push, production changes, paid services, accounts, external processing, private uploads or irreversible migrations. On recovery inspect Git status, recent commits, this checkpoint and [the roadmap](FLORASEEK_2_ROADMAP.md). Resume at the first open item. Stage only named Phase 7 files.

- [x] Verified the Phase 6 handoff `7e09000`. The 34 tracked edits and 151 untracked files match all 185 previous hashes. The binary patch matches, the index is empty and the generated SEO snapshot is unchanged. Baseline 143 unit tests and lint passed. Local copies in `/private/tmp/flora-phase7/before`.
- [x] Reviewed the private My Garden route, specimen and journal identifiers, media preparation, existing doctor collection and analytics exclusion. Reviewed University of Maryland Extension guidance on water stress and University of Minnesota Extension guidance on indoor light. Limit initial suggestions to observable environmental patterns in indoor potted plants. Use no external inference. Hold public guidance for editorial, safety and language sign-off.
- [x] Guidance rules, evidence and reviewed cases. Defined five conditional patterns using structured observations only. Added supporting clues, citations, follow-up observations and escalation, with abstention for rapid changes, conflicts, insufficient detail and unsupported scope. Reviewed 14 cases and exercised all 46,080 input combinations. Three focused tests and lint passed. Interpretation defaults off outside the local preview.
- [x] Optional local observation history and deletion. Save a versioned doctor payload only by explicit action. A separate unchecked choice includes a processed JPEG. Parent and Growth Journal revisions guard references without copying journal content. A standalone session needs no plant or storage. Deletion clears the observation payload, with no garden or journal changes. Ten focused tests and lint passed.
- [x] Private multilingual workflow and accessibility. Added a lazy dialog to the garden header and plant cards. Drafts work without a photo or login, with reference-only notes, optional journal links, explicit photo consent and private history inspection and deletion. Added French and Simplified Chinese UI and guidance. Resolved two Fast Refresh warnings by extracting shared labels. Fixed an untranslated Chinese accessible name found in the first full run. All 149 tests, lint, production build, both validators and SEO comparison passed.
- [x] Browser, privacy and failure checks. Added npm run test:doctor to exercise the local preview and a simulated public host in isolated Chrome profiles. All three languages passed. Covered failed image input, opt-in retention, private text, garden and journal separation, reload, plant isolation, quota, concurrent deletion and denied storage. Checked for unexpected requests, logging, navigation and analytics. The screenshots identified result spacing and scroll position improvements.
- [x] Refine dialog navigation and final privacy controls. Restored scroll position and keyboard focus at the start of each view, tightened result spacing and added a loopback-only preview label. Updated the garden backup notice and privacy page in three languages. Verified all 149 tests, lint, build, both validators, SEO comparison and the revised doctor suite. Full browser regression in progress.
- [x] Prepared the [evidence register and sign-off process](docs/floradoctor.md) and [storage contract](docs/companion-storage.md#floradoctor-observations). The independent Git archive of `c06e352` passed 147 tests, lint, production build, both validators and SEO comparison to its Phase 6 archive. Both browser runs are underway. Keep possible cause suggestions local pending external editorial decisions. Do not transmit observations for review.
- [x] Full regression, preservation and handoff. All eight browser suites passed on the integrated build and the clean archive. Confirmed the two Phase 6 SEO snapshots, all 185 original file hashes, the binary patch and the empty index. Updated the [roadmap](FLORASEEK_2_ROADMAP.md). Only documentation has changed since the verified code checkpoint.

**Phase 7 local development is complete. Stop before Phase 8.** No deployment, push, production edits, new account, spending, live data access or external observation processing occurred. Public cause suggestions are deliberately disabled pending independent reviews. The 34 previously modified files and 151 untracked files remain unstaged.

## Phase 7 verification

The tested code is `c06e352` on `floraseek-2.0/floradoctor`, based on `7e09000`. The second run used a fresh Git archive of that code with the installed dependencies. All browser checks ran against completed local production builds in disposable Chrome profiles. No real observations were read and no production request or crawler probe was needed.

| Check | Integrated working tree | Clean Git archive |
| --- | ---: | ---: |
| npm test | 149 passed | 147 passed |
| npm run lint | Passed | Passed |
| npm run build | Passed | Passed |
| npm run test:build | Both validators passed | Both validators passed |
| npm run test:doctor | Passed | Passed |
| npm run test:designs | Passed | Passed |
| npm run test:rewards | Passed | Passed |
| npm run test:journal | Passed | Passed |
| npm run test:care | Passed | Passed |
| npm run test:companion | Passed | Passed |
| npm run test:visibility | Passed | Passed |
| npm run test:garden | Passed | Passed |
| Sitemap URLs | 981 | 951 |
| Localized plant pages | 930 | 900 |
| JSON-LD documents | 2,904 | 2,814 |
| Non-indexable pages checked | 9 | 9 |

**Guidance and evidence.** FloraDoctor compares structured observations for indoor potted plants. It uses no automated photo interpretation or external processing. Five possible patterns cover moisture shortage, excess moisture, dim light, strong light and mineral buildup. The evidence register links each one to a university extension source. Fourteen fixtures and exhaustive combinations tested insufficient information, ambiguous observations, conflicting readings, unsupported settings and escalation. These are behavior tests and cannot establish diagnostic accuracy.

**Release boundary.** Suggestions are local previews at localhost, 127.0.0.1 or IPv6 loopback. Other hosts keep the observation workflow with a review notice. The public-host check confirms that no cause suggestions are rendered. Automated translation coverage and implementation review are complete. Independent horticultural, safety and language sign-off remain outstanding before any public release of guidance. The review checklist is in [the FloraDoctor guide](docs/floradoctor.md#editorial-review-before-public-use). No approval is inferred from the automated results.

**Browser coverage.** English at 1440 px, French at 320 px and Simplified Chinese at 390 px passed keyboard, touch, modal focus, layout, conflicting and ambiguous evidence, rapid decline, optional photo failure, text review, reload and deletion. The public-host simulation used 768 px. Separate scenarios checked denied storage, opt-in JPEG retention, plant isolation, linked journal entries, unchanged backup content, quota recovery and concurrent deletion. Request, console and navigation checks monitored for unexpected personal data and analytics. Physical devices and non-Chromium engines remain unverified.

**Data and recovery.** Saving and retaining the photo require separate choices. Photos are capped at 12 MiB input, 1,800 pixels on the long side and 2 MiB of processed JPEG data. History is local, manually deletable and excluded from backups. It can be lost with the browser profile. There is no synchronization. The history list currently reads all local observation records on demand. Previously saved garden, journal, care, design and reward records require no conversion.

**Performance and preservation.** Homepage asset references measured 261,519 gzip bytes, up 99 from Phase 6. The JS entry measured 498,464 raw bytes. The private dialog loads 7.41 kB gzip of JS and 1.03 kB of CSS on demand. Translated garden routes also load the relevant 4.31 or 4.55 kB gzip dictionary. These are bundle measurements. All 1,384 integrated and 1,354 archive HTML head snapshots matched their respective Phase 6 baselines after excluding generated asset references. Both sitemap and robots files matched. The existing catalogue changes explain the workspace's two extra tests, 310 versus 300 catalogue entries and zero versus 150 localized placeholder pages. The original file hashes and unstaged binary diff matched the previous checkpoint.

## Phase 6 history

Approved through Phase 6 on `floraseek-2.0/floraview-expansion`. Stop before FloraDoctor. No deployment, push, production branch edits, payment, accounts, uploads or irreversible migration. On recovery inspect Git status and recent commits, this checkpoint and [the roadmap](FLORASEEK_2_ROADMAP.md). Continue at the first open item. Stage only named Phase 6 files.

- [x] Verified the Phase 5 handoff at `66a0c30`. All 34 modified and 151 untracked files match the original checksums and the binary patch matches exactly. The index was empty. Integrated baseline 135 unit tests, lint and comparison to the Phase 5 generated SEO snapshot passed. Copies in `/private/tmp/flora-phase6/before`.
- [x] Reviewed editing, local photo decoding, export, the 22 credited cutouts and the companion database. Preserve relative coordinates and plant order. Save only by explicit choice. Default to a layout without private media and reopen it on a neutral canvas at the same aspect ratio. Resolve assets only from the existing registry.
- [x] Versioned scene contract and local photo handling. Scene v1 validates normalized transforms, reset positions, unique IDs, dimensions, asset references and drawing order. Use the existing photo decoder and export path to create metadata-free background PNGs only on request. Missing media permits a neutral recovery draft. Verified seven focused tests including the 22 local registry entries and previews. Lint passed.
- [x] Transactional library and recovery. Use revision-guarded writes in the existing database with design metadata separate from optional PNGs. New snapshots have independent IDs. Renaming never rewrites the photo. Duplicate defaults to layout only and a confirmed removal affects just its own photo. Set limits of 100 designs, 128 layers per save, 32 MiB per retained PNG and 96 MiB per library. Fourteen focused tests and lint passed.
- [x] Accessible editor controls, translations and privacy. Integrated the design library into the existing editor, with explicit saves, rename, duplicate, confirmed delete, unsaved-canvas warning, local photo choice, recovery prompts and a neutral canvas. Updated the misleading session-only guide text and loaded controls in English, French and Simplified Chinese. All 142 unit tests, lint, production build, both validators and SEO comparison passed.
- [x] Checked emulated touch drags, keyboard movement, rotation, layer order, naming, duplicate and reopen on the sample room. Restarted local Chrome using the same disposable profile across 1440 → 390, 320 → 768 and 390 → 1440 px. All three language runs produced identical PNG bytes before and after reopening and landscape rotation. Checked screenshots for overflow.
- [x] Browser interaction, recovery and reference image comparisons. Synthetic 4800 × 3600 JPEG after a background replacement passed bounded preview, local retention, exact PNG comparison across restart, independent duplication and removal. Corrected the quota fixture to intercept IndexedDB add for new records. A forced error after writing photo bytes rolled back both records. Stale tabs, blocked storage, missing cutouts and photos, a newer scene and saving a recovered copy passed. The browser suite blocked external requests and checked for unexpected transfers.
- [x] Review accessibility, load cost and recovery edge cases. Moved the design dialog and storage logic behind an on-demand import. Editor JS dropped from 9.48 to 5.35 kB gzip in this iteration. Added full-width labeled buttons on small screens, a date guard and a test confirming that the photo cap does not prevent layout-only duplication. Rechecked the 320 px French screenshot. Integrated 143 tests, lint, build, validators, SEO comparison and all design browser checks passed. Remaining suites in progress.
- [x] All seven browser suites passed on the integrated build. A separate archive at `1c3002f` passed 141 unit tests, lint, production build, both validators and comparison to the Phase 5 clean SEO snapshot. Its new design suite also passed. Documented the [editor](docs/floraview.md) and [storage contract](docs/companion-storage.md#floraview-designs) while the remaining archive browser tests ran.
- [x] Complete regression, preservation and handoff. Both final builds passed all checks below. A separate repeated-photo run verified cleanup of export canvases and temporary object URLs. The Phase 5 binary patch and 185 original file hashes match, and the index is empty. The changes after the tested code checkpoint are documentation only.

**Phase 6 is complete. Stop before Phase 7.** No remaining milestone blockers. No production branch edits, push, deployment, live data access, external service, account, purchase or irreversible migration. The 34 pre-existing modified files and 151 untracked files remain unstaged. FloraDoctor requires separate approval.

## Phase 6 verification

Verified code at `1c3002f` on `floraseek-2.0/floraview-expansion`, based on the Phase 5 handoff `66a0c30`. The integrated workspace includes the existing catalogue changes. A clean Git archive of the code checkpoint used only committed source with the installed dependencies. Both builds were completed before starting their browser suites. The external crawler audit was outside local test scope.

| Check | Integrated working tree | Clean Git archive |
| --- | ---: | ---: |
| npm test | 143 passed | 141 passed |
| npm run lint | Passed | Passed |
| npm run build | Passed | Passed |
| npm run test:build | Both validators passed | Both validators passed |
| npm run test:designs | Passed | Passed |
| npm run test:rewards | Passed | Passed |
| npm run test:journal | Passed | Passed |
| npm run test:care | Passed | Passed |
| npm run test:companion | Passed | Passed |
| npm run test:visibility | Passed | Passed |
| npm run test:garden | Passed | Passed |
| Sitemap URLs | 981 | 951 |
| Localized plant pages | 930 | 900 |
| JSON-LD documents | 2,904 | 2,814 |
| Non-indexable pages checked | 9 | 9 |

**Reference images.** In disposable local Chrome profiles, sample-room designs with multiple layers, touch dragging, keyboard movements, scaling, rotation and reordering produced byte-identical PNGs before and after browser restart at a different width. English ran at 1440 and 390 px, French at 320 and 768 px and Simplified Chinese at 390 and 1440 px. Each run also checked an 844 × 390 landscape viewport. The replacement room test used a synthetic 4800 × 3600 JPEG. It retained the original plant transforms and produced an identical PNG after reopening with the optional photo enabled. The layout-only path stored no photo.

**Failure handling and privacy.** Tested conflicting renames, duplicate names, independent photo copies, scoped removal, transaction rollback, exhausted photo budget, unavailable IndexedDB and session-only PNG export. A newer scene stayed read-only. A missing background and retired cutout prompted recovery. Saving the available layers as a new design preserved both original records. Browser checks used a local build with synthetic records, blocked external traffic and checks for unexpected data transfers. Existing garden, reward and journal formats remain unchanged.

**Resource checks.** In an additional integrated run at 390 px, consecutive synthetic 4800 × 3600, 3888 × 5184 and 6000 × 4000 replacements and PNG downloads released all nine temporary object URLs. All three full export canvases were cleared or collected. The largest export was 16,000,216 pixels after dimension rounding. This verifies resource cleanup in Chrome. It does not measure peak device RAM. Physical phones, memory-constrained devices, Safari and Firefox remain unverified.

**Performance.** Initial integrated home asset references measured 261,420 gzip bytes, up 97 from Phase 5. The primary JS entry was 498,198 bytes before compression. FloraView route JS was 5.35 kB gzip, previously 4.60 kB. The new route stylesheet was 0.88 kB gzip. The design dialog JS was 5.28 kB gzip and loads on demand. The existing canvas remains lazy. These are asset measurements, with no field speed measurements.

**Preservation.** All 1,384 integrated HTML head snapshots and 1,354 clean archive head snapshots matched their respective Phase 5 baselines after excluding generated asset references. The sitemap and robots files matched exactly. The integrated catalogue has 310 entries and zero localized placeholder pages. The clean archive has 300 entries and the existing 150 localized placeholders. The two extra workspace tests and catalogue differences belong to the preserved changes. The earlier independent comparison also confirmed the contents of the three shared files across older milestones.

**Local storage limits.** Each explicit save creates a new named snapshot. Room photos default to off, including when duplicating. Up to 100 designs, 128 plant instances per save, 32 MiB per retained room and 96 MiB of retained photos per library. Browser limits can be lower. Editable scenes belong to one origin and browser profile. No server recovery or cross-device transfer of editable scenes is available. PNG downloads are flattened images. See [the editor guide](docs/floraview.md) for safe use and recovery.

## Phase 5 history

Approved through milestone 5 on `floraseek-2.0/flowerbucks`. Stop before Phase 6. No production edits, deployment, spending, accounts, external messages or irreversible migration. On recovery inspect `git status -sb`, `git log -8 --oneline`, this file and [the roadmap](FLORASEEK_2_ROADMAP.md). Resume at the first open checkpoint. Stage only named Phase 5 files.

- [x] Verified Growth Journal handoff `7dcd888`. All 34 tracked edits and 151 untracked files match the previous checksums and binary diff. Nothing staged. Baseline 125 unit tests and lint passed, 261,490 gzip bytes of initial assets. Preserved diff, checksums, test output and generated SEO snapshot in `/private/tmp/flora-phase5/before`.
- [x] Reviewed v1 and the reward policy. Retain the original four themes, one welcome claim, configured active browsing rate and fractional progress. Serialize conflicting actions. Use monotonic elapsed time. Opt-in achievements are once per milestone with voluntary claims. Do not award watering, feeding, repeating or skipping care, purchases, streaks or time pressure. Core features stay independent.
- [x] Ledger, migration and event replay rules. Defined a v2 opening snapshot and bounded receipts for four optional milestones worth 30 each and the three theme purchases. Replay verifies available funds, unique keys and selected theme. A contiguous activity counter retains subinterval progress. Stable garden, schedule and journal IDs qualify, with no care actions or reward for repetition. Five focused tests and lint passed.
- [x] Local transactions, consent, backup and recovery. Use an exclusive Web Lock and atomic single-item replacement with an IndexedDB mutex fallback. Stage and verify only after explicit confirmation. Re-read the v1 source before publishing, keep the original, stop on damaged/newer data and support retry or discard after interruption. Separate reward files never merge balances. Fourteen focused tests and lint passed.
- [x] Translated theme, achievement and activity controls. Added a lazy dialog with previews, eligibility checks, pause and resume, cost explanations, a balance breakdown and private file actions. Translation and variable checks for French and Simplified Chinese passed. All 134 tests, lint, production build and build validators passed. Generated SEO snapshot matches Phase 4.
- [x] Browser verification, recovery and interaction checks. Added npm run test:rewards. Local Chrome passed EN 1440, FR 320 with Web Locks disabled, zh-Hans 390 and competing purchases at 768. Covered simultaneous claims and unlocks, insufficient funds, opt-in, pause and resume, file separation, interrupted publication, retry, rollback, second device and unsupported data. Reviewed screenshots. All ten reward unit tests passed, including clock jumps, idling and suspension.
- [x] Review recovery, legacy transfer and privacy boundaries. Serialized the old www transfer, waiting for the bridge only when no reward keys exist. Recheck under the lock before importing. Added a delayed-response browser regression, translated privacy copy, feedback focus and a 16 MiB input guard. Integrated 135 tests, lint, build, both validators and SEO comparison passed. Reward browser tests passed again. Full regression and clean archive checks pending.
- [x] Final verification, preservation and handoff. Both builds and all automated checks passed at code checkpoint `d5cd418`. Rechecked the original files, unstaged diff and SEO snapshots. Recorded the [reward policy and restore instructions](docs/flowerbucks.md), [storage contract](docs/companion-storage.md#flowerbucks-20) and [roadmap status](FLORASEEK_2_ROADMAP.md). Only documentation changed after that code checkpoint.

**Phase 5 is complete. Stop before Phase 6.** No open milestone blockers. No deployment, push, production branch edits, live user data access, new dependencies, paid services or accounts. FloraView Expansion requires separate approval. The working tree still contains the original 34 modified and 151 untracked files. Leave them unstaged.

## Phase 5 verification

Code checkpoint `d5cd418` on `floraseek-2.0/flowerbucks` descends from `7dcd888`. The second run used a separate Git archive containing only committed source and a link to installed dependencies. Each set of browser suites used its own completed build and disposable local Chrome profiles with synthetic data. All existing test scripts were included. The live crawler audit was outside the local verification scope.

| Check | Integrated working tree | Clean Git archive |
| --- | ---: | ---: |
| npm test | 135 passed | 133 passed |
| npm run lint | Passed | Passed |
| npm run build | Passed | Passed |
| npm run test:build | Both validators passed | Both validators passed |
| npm run test:rewards | Passed | Passed |
| npm run test:journal | Passed | Passed |
| npm run test:care | Passed | Passed |
| npm run test:companion | Passed | Passed |
| npm run test:visibility | Passed | Passed |
| npm run test:garden | Passed | Passed |
| Sitemap URLs | 981 | 951 |
| Localized catalogue pages | 930 | 900 |
| JSON-LD documents | 2,904 | 2,814 |
| Non-indexable pages checked | 9 | 9 |

**Acceptance evidence.** All four original themes round-trip with the selected appearance, balance, daily claims, settings and partial progress. Replaying a milestone with a different specimen, repeating an unlock, skipping a sequence, overspending, invalid files and spending ahead of earnings are covered by unit tests. A simulated clock moved forward and backward across dates, then tested idle, suspended, hidden and unfocused intervals. Two real tabs queued behind the same lock to exercise duplicate claims, duplicate unlocks and competing purchases. A delayed old-host response preserved a newer local record.

**Recovery and access.** Tests cover cancellation before activation, a forced failure after staging, discard, retry after reload, paused restore to a fresh browser profile, v1 byte preservation, unknown versions, failed theme writes, separation of garden and reward backups, and a restored garden with all four milestones already claimed. The browser suite exercised English at 1440 px, French at 320 px with the IndexedDB lock fallback, Simplified Chinese at 390 px and competing purchases at 768 px. Existing suites covered discovery, quiz, blog, comparisons, saved plants, FloraView, garden, care, journal and storage failures. Keyboard, touch and reduced-motion checks used Chrome emulation. Physical devices, Safari and Firefox remain untested.

**Preservation.** All 185 previously changed files matched their Phase 4 checksums and the unstaged binary diff matched byte for byte. The earlier three shared-file changes also passed the isolated preservation check. No pre-existing edits entered the Phase 5 commits. Both builds matched their corresponding Phase 4 HTML head snapshots after excluding generated asset references, including all 1,384 integrated HTML pages. Sitemap and robots files were unchanged. The uncommitted catalogue work accounts for the extra two tests, 310 versus 300 entries and zero versus 150 localized placeholder pages.

**Performance.** Integrated home asset references measured 261,323 gzip bytes, down 167 from Phase 4. The JS entry is 498,018 raw bytes. This measure excludes deferred loads. The reward session and wallet load after mounting and add about 3.73 kB gzip combined. The panel loads on demand with 4.12 kB gzip of JS and 0.85 kB of CSS. The eligibility module loads only when needed. This is a bundle comparison, with no field speed measurements.

**Limits.** Rewards stay local and cosmetic. Previously opened v1 clients do not participate in v2 locking. Existing v2 balances cannot be merged or replaced through file restore. Keep a private download before changing devices or rolling back the code. There is no synchronization, backup service or tamper protection. An independent copy on another device can diverge. Future pricing changes must preserve the existing replay rules for old receipts.

## Phase 4 history

Approved through milestone 4 on local branch `floraseek-2.0/growth-journal`. Stop before Phase 5. No production edits, deployment, spending, accounts, uploads or irreversible migration. To recover inspect `git status -sb`, `git log -8 --oneline`, this file and [the roadmap](FLORASEEK_2_ROADMAP.md). Resume at the first open item. Stage only named Phase 4 files.

- [x] Verified the Phase 3 handoff at `3c48a4d`. Original 34 modified and 151 untracked files match Phase 3 checksums and binary diff, nothing staged. Snapshot of hashes, unstaged patch, SEO and baseline tests in `/private/tmp/flora-phase4/before`. Baseline 118 tests and lint passed. Integrated home assets measured 261,453 bytes gzip.
- [x] Journal model, date order and local photo preparation. Added calendar-day observations, stable ordering and measurement differences for height, spread and leaves. Reuse the FloraView decoder and flatten to a fresh JPEG up to 1,800 px and 2 MiB. Limit input to 12 MiB and storage to 128 distinct photos or 32 MiB. Four domain tests and lint passed. Real image orientation and failure handling remain for browser verification.
- [x] Atomic attachment handling and compatible backups. Separate content-addressed photo records share one IndexedDB transaction with entries. A last-reference check protects shared images. Added version 3 JSON with strict graph checks, optional per-plant export, missing-attachment repair and fallback to existing v1 and v2. All 19 journal, care and garden unit tests plus lint passed. Chrome verified interrupted add and delete, cross-tab replay, shared photos, repair and last-reference cleanup.
- [x] Timeline, measurements, care links, editor and comparison. Connected personal journal views to growing and archived cards. Added text and photo editor, event links, comparisons with numeric differences, delete confirmation, full and single-plant downloads and backup repair preview. Updated EN, FR and zh-Hans controls and privacy copy. All 125 tests, lint and build passed. Browser checks follow.
- [x] Localized recovery, privacy and browser checks. Added npm run test:journal. In isolated Chrome, EN 1440, FR 320 and zh-Hans 390 passed rotated JPEG, metadata removal, oversized and invalid files, Los Angeles to Tokyo restart, conditional care links, draft conflicts, shared photos, comparison, archive, quota rollback and v3 restore. Screenshots identified narrow desktop comparison columns and previews captured before decoding.
- [x] Refine layouts, preview checks and recovery. Widened the comparison dialog, simplified selectors, aligned card controls and added image decode checks and a missing-photo repair flow in the browser suite. EN and FR passed before an overlapping rebuild interrupted the zh-Hans run by replacing dist. Rebuilt fully and confirmed the asset was present. All 125 tests, lint, both validators and baseline SEO comparison passed. Run the full browser suites on finished builds.
- [x] Completed integrated journal rerun against stable assets in all three locales, including the new attachment repair test. The independent archive built from `075e2ca` passed its 123 unit tests, lint and both validators. All original 185 uncommitted files and their unstaged patch matched the Phase 3 handoff. Prepared the [Growth Journal guide](docs/growth-journal.md), [storage contract](docs/companion-storage.md) and updates to garden and care instructions.
- [x] Final verification, preservation and handoff. Both completed builds passed every suite below. The interrupted browser run was repeated in full after the rebuild, including all three languages. Verified all 185 original files, their binary patch, the generated SEO snapshot and an empty Git index. Documentation is the only change since code checkpoint 075e2ca.

**Phase 4 is complete. Stop before Phase 5.** No open milestone blockers. No production changes, deployment, push, live garden access or spending occurred. The 34 pre-existing modified files and 151 untracked files remain unstaged.

## Phase 4 verification

Code checkpoint `075e2ca`. The working tree includes the existing catalogue work. The clean archive uses only committed files and installed dependencies. All browser checks use synthetic records in disposable local Chrome profiles. Use the completed build before starting browser tests and leave its dist directory unchanged until they finish.

| Check | Integrated working tree | Clean Git archive |
| --- | ---: | ---: |
| npm test | 125 passed | 123 passed |
| npm run lint | Passed | Passed |
| npm run build | Passed | Passed |
| npm run test:build | Both passed | Both passed |
| npm run test:journal | Passed | Passed |
| npm run test:care | Passed | Passed |
| npm run test:companion | Passed | Passed |
| npm run test:visibility | Passed | Passed |
| npm run test:garden | Passed | Passed |
| Sitemap URLs | 981 | 951 |
| Localized catalogue pages | 930 | 900 |
| JSON-LD documents | 2,904 | 2,814 |
| Non-indexable pages checked | 9 | 9 |

**Browser coverage.** Production assets ran in disposable Chrome profiles with external traffic blocked. Both copies passed keyboard, touch, private-route and storage checks. The journal suite exercised English at 1440 px, French at 320 px and Simplified Chinese at 390 px. It covered a rotated JPEG, EXIF removal, invalid and oversized files, a Los Angeles to Tokyo restart, cross-tab conflicts, care links, comparisons, scoped export, corrupt backups, repair and quota failures. The existing visibility suite also covered tablet widths and the one-time www import. Physical phones and non-Chromium engines were not tested.

**Preservation.** The integrated site contains 310 entries and zero placeholder profile pages. The clean archive contains 300 entries and the existing 150 localized placeholder pages. The original unstaged catalogue additions, photographs and tests explain the differences. All 1,384 integrated HTML heads matched the Phase 3 baseline after excluding generated asset references. Sitemap and robots hashes matched exactly.

**Performance.** Initial home assets measured 261,490 gzip bytes, up 37 bytes. The primary JS entry is 499,557 bytes before compression, close to the 500 kB Vite warning threshold. Garden workspace JS grew from 14.25 to 20.95 kB gzip and CSS from 2.01 to 2.67 kB. Shared photo decoding is a separate 1.16 kB gzip chunk. Journals and images stay off public routes.

**Decisions and limits.** The database remains version 1. Journal photos have a separate, bounded collection in the same store. A local observation accepts one optional photo. The whole garden allows 128 distinct JPEG copies and 32 MiB. Photo processing and backup verification require a secure browser context. Text observations work independently. Backups are unencrypted and can contain private photos and locations. Version 3 requires the new importer. Other clients omit journal data when exporting. Large JSON files and long histories are processed in memory. No external upload, automatic migration, new dependency, account flow or reward change was introduced.

## Phase 3 history

Approved through milestone 3 on local branch `floraseek-2.0/plant-care`. Stop before Phase 4. No deployment, production edits, accounts, spending or irreversible migration. For recovery inspect `git status -sb`, `git log -8 --oneline`, this file and [the roadmap](FLORASEEK_2_ROADMAP.md). Resume at the first open item. Stage only named Phase 3 files.

- [x] Verified My Garden checkpoint `d57407e` and all 185 existing changed files against original checksums. 34 modified and 151 untracked files, none staged. Saved their SHA-256 list, binary diff, generated SEO hashes and test baseline under `/private/tmp/flora-phase3/before`. All 111 tests and lint passed. Initial home assets measured 261,438 bytes gzip.
- [x] Calendar rules, queue indexes and care actions. Local date-only arithmetic preserves monthly anchors, advances past missed slots, and keeps snoozes separate. Created per-plant and date-sorted indexes, validation and guarded change plans. Ten care and garden tests plus lint passed, including DST, travel, leap days, pause, archive and overdue cases.
- [x] Atomic storage, history and compatible backup. Added revision guards and transactional multi-record writes. Read history by indexed specimen prefix and export all four collections from one snapshot. v1 remains readable and is still emitted without care. v2 restores whole missing families only. Eleven focused tests and lint passed. Isolated Chrome passed concurrent completion, replay, quota rollback, pause/archive conflicts, prefix isolation and child collision rollback.
- [x] Private garden controls, evidence and optional alerts. Integrated per-plant controls, queue, pause, history and conditional catalogue citations. Blank interval with optional presets. A generic alert can be requested explicitly for this open garden, once per local day. Updated privacy text and translations, reusing existing Finder terms. All 118 tests, lint and production build passed. Workspace loads only under My Garden (13.86 kB gzip JS).
- [x] Translations and interaction checks. Shared the local browser harness between garden and care suites. Both passed EN 1440, FR 320 and zh-Hans 390 including keyboard, touch, calendar actions, two-tab drafts, restart and v1/v2 restore. Notification permission was simulated for denied, unsupported and granted cases. Screenshot review found a focus outline near the close button and repeated source links to refine.
- [x] Interaction and recovery refinements. Grouped shared citations, separated focus outlines from dialog controls, added keyboard focus recovery when a queue row disappears, early-action confirmation, undo snooze and strict monthly anchors. A lint finding on a nonbreaking space was fixed. Twelve focused tests, 118 total, lint, build, validators and updated care browser flows passed. Reviewed updated narrow layouts.
- [x] First independent archive check. All 116 unit tests, lint, production build, validators, visibility, IndexedDB and My Garden passed. The care browser test exposed a reference to getProfileById, present only in the pre-existing unstaged catalogue edits. Changed the lazy evidence loader to look up the exported profiles array available in both trees. No edit to the shared catalogue. Prepared care, backup and recovery documentation.
- [x] Final verification, preservation and handoff. Rebuilt the working tree and a fresh Git archive after correcting the evidence lookup. Both passed every suite below. All source links in the care fixtures appeared. Verified all pre-existing file checksums and the unstaged binary diff against the start of Phase 3. The final commit changes documentation only.

**Phase 3 is complete. Stop before Phase 4.** No milestone blockers remain. No live garden, production branch or external account was accessed. No deployment, push, paid service, schema upgrade or background reminder was introduced.

## Phase 3 verification

The code checkpoint is `a6c5d25`. The clean Git archive used installed dependencies and excluded all pre-existing local edits. Test profiles contained only synthetic data. The [care guide](docs/plant-care.md) covers interactions, recurrence examples and optional alert behavior. The [storage contract](docs/companion-storage.md) covers database compatibility, conflict protection and recovery.

| Check | Integrated working tree | Clean Git archive |
| --- | ---: | ---: |
| npm test | 118 passed | 116 passed |
| npm run lint | Passed | Passed |
| npm run build | Passed | Passed |
| npm run test:build | Both passed | Both passed |
| npm run test:companion | Passed | Passed |
| npm run test:visibility | Passed | Passed |
| npm run test:garden | Passed | Passed |
| npm run test:care | Passed | Passed |
| Sitemap URLs | 981 | 951 |
| Localized catalogue pages | 930 | 900 |
| JSON-LD documents | 2,904 | 2,814 |
| Non-indexable pages checked | 9 | 9 |

**Regression coverage.** Both builds passed the Chrome suites for care, backups and My Garden, including the independent catalogue evidence check. The existing checks covered Finder, quiz, saved and compared plants, FloraView, FlowerBucks, blog, themes, translations, the www import and unavailable storage. The core visibility matrix covered all three languages at 320, 390, 768 and 1440 pixels. Per-language care checks used 1440 pixels in English, 320 in French and 390 in Simplified Chinese.

**Preservation.** The integrated build retains 310 catalogue entries and zero placeholder pages. The clean branch retains 300 entries and the 150 pre-existing localized placeholder pages. The extra entries, photos and two tests are among the unstaged changes. All 1,384 generated HTML heads matched the integrated Phase 2 baseline after excluding generated asset references. Sitemap and robots content matched byte for byte. No public route, canonical or analytics behavior changed.

**Performance.** Initial home assets measured 261,453 gzip bytes, up 15 bytes from Phase 2. The main entry measured 499,509 bytes before compression. The garden workspace grew from 6.98 to 14.25 kB gzip JS and 1.41 to 2.01 kB gzip CSS. The calendar and care controls load with the private workspace. The editor loads catalogue evidence on demand and reuses existing Finder terms. The garden reads history per specimen and keeps date and parent indexes in memory.

**Limits.** Care uses the device calendar. There is no inferred season or mandatory climate lookup. Intervals are user choices. Browser alerts are generic, off by default and limited to an explicitly enabled open view. Browser tests simulate permission and delivery. Real system alert delivery, physical devices and other browser engines were outside the local Chrome checks. Very large gardens or backups may need paginated reads in the future. Files containing care require the Phase 3 importer. Keep them private and retain them before reverting to a Phase 2 client.

## Phase 2 history

Approved scope is milestone 2 only. Work locally on `floraseek-2.0/my-garden`. Do not deploy, switch production branches, introduce accounts, change existing user data or start Phase 3. On recovery check `git status -sb`, `git log -8 --oneline`, the progress below and [the roadmap](FLORASEEK_2_ROADMAP.md). Continue from the first unchecked step.

- [x] Started from foundation `df98b7d`. Verified the original 34 modified and 151 untracked files match the Phase 1 checksums. No staged changes. Retained the diff, paths, checksums and generated SEO baseline under local scratch `/private/tmp/flora-phase2/before`. Baseline lint and all 106 tests passed. Stage only Phase 2 hunks in shared files and verify the original bytes by reversing those hunks in scratch copies.
- [x] Data contract, local export and atomic restore. One implicit home garden, UUID specimens, date-only fields, strict versioned JSON and an insert-only transaction that preserves existing IDs and tombstones. Nine focused tests, lint and isolated Chrome IndexedDB tests passed, including an injected mid-batch quota failure. No legacy migration.
- [x] Private route, catalogue entry points and translated navigation. Created a localized, lazy /my-garden route excluded from analytics and the sitemap. Public navigation and private route shell are in place. Add actions on catalogue profiles and saved cards follow with the editor. All 110 tests, lint, build and both validators passed, with nine non-indexable documents.
- [x] Garden view, specimen editor and archive. Connected profile and saved-card actions to a searchable plant chooser and localized editor. Added individual notes, dates, archive/restore and file preview/download controls. Checked desktop and narrow screenshots, fixed a delayed focus race and header collision. Lint, build, 111 tests and initial isolated Chrome flows passed in all three languages.
- [x] Browser coverage, recovery and interaction checks. Added npm run test:garden. Isolated Chrome profiles passed real browser restarts, two-tab draft protection, backup round trips, repeated imports, recovery of unknown species, storage denial/retry, quota failures and responsive navigation in English, French and Simplified Chinese. Verified the three localized layouts at 320–1440 CSS pixels across the suite.
- [x] Improved keyboard focus after saves, added a way back from the picker without losing draft fields, kept confirmations translated after language changes and clarified shared browser and backup privacy. Expanded touch checks passed in all locales, along with 111 unit tests, lint and build. Verified all original 185 paths and contents by reversing only the Phase 2 patch on copies of three shared files.
- [x] Final regression, preservation and handoff. Verified code commit `15edfa7`. The final checkpoint updates documentation only. [My Garden guide](docs/my-garden.md) and [storage contract](docs/companion-storage.md) describe use and recovery.

**Phase 2 is complete. Stop before Phase 3.** No blockers remain in this milestone. No live user data was accessed, no saved entries were converted and no schema migration, push, deployment or purchase occurred.

## Phase 2 verification

| Check | Integrated working tree | Clean Git archive |
| --- | ---: | ---: |
| npm test | 111 passed | 109 passed |
| npm run lint | Passed | Passed |
| npm run build | Passed | Passed |
| npm run test:build | Both passed | Both passed |
| npm run test:visibility | Passed | Passed |
| npm run test:companion | Passed | Passed |
| npm run test:garden | Passed | Passed |
| Sitemap URLs | 981 | 951 |
| Localized catalogue pages | 930 | 900 |
| JSON-LD documents | 2,904 | 2,814 |
| Non-indexable pages checked | 9 | 9 |

The clean archive used installed dependencies. The original uncommitted catalogue additions explain the differing counts. Local working-tree checks include all 310 catalogue entries, with no placeholder profile pages. The independent archive has the original 300 entries. Existing routes remain intact. All 1,381 original HTML heads matched the Phase 2 baseline after excluding generated build references. Sitemap and robots content matched exactly. The three new private garden pages have no indexable language alternates or structured data.

Initial HTML-linked JS and CSS now total 261,438 bytes compressed, up 651 bytes from Phase 1. The lazy workspace module is 6.98 kB gzip plus 1.41 kB of CSS, excluding shared dependencies and language resources. No package installation or change to the lockfile was required.

Original work remains unstaged. The files `src/App.jsx`, `src/pages/PlantPage.jsx` and `src/utils/meta.js` contain both prior work and isolated Phase 2 edits. Reversing only the committed Phase 2 hunks in temporary copies recovered their exact initial bytes. All other prior files matched directly. The 34 modified and 151 untracked paths match the original list.

Chrome tests used temporary browser profiles, synthetic data and intercepted local files. They exercised keyboard and emulated touch in all three languages, restart persistence, duplicate species, saving and removing a shortlist item, editing, archiving, two-tab conflicts, plain-text backup downloads, confirmed additive restore, invalid files, unknown IDs and blocked or full storage. Existing discovery, quiz, comparison, blog, FlowerBucks and FloraView checks also passed. Physical devices, other browser engines and hosted analytics ingestion remain unverified.

Backups include locations and notes. Anyone with the file or the same browser profile can read them. Clearing browser data can remove the garden. Restore deliberately skips existing specimen IDs and never rolls back a newer edit. These are documented design decisions. No care schedule, notification or later milestone was implemented.

## Phase 1 history

### Checkpoints

- [x] Created the branch from `codex/seo-brand-visibility` at `2eb1a0d`. There were no staged changes. The working tree includes 34 modified and 151 untracked files covering 310 catalogue entries, photos, translations, SEO, tests and promotional material. Kept them in place and recorded SHA-256 checksums in temporary local scratch space (`/private/tmp/flora-phase1/original.sha`). Baseline and final integration checks use this tree. A separate Git archive checks the committed tree.
- [x] Baseline on Node 24.18.0 and npm 11.16.0. All 94 tests, zero-warning lint, production build, both build validators and Chrome visibility tests passed. Chrome needed sandbox permission to launch. The offline suite uses isolated synthetic preferences and local files. 981 indexable URLs, 930 localized profiles, 2,904 JSON-LD documents. Entry 497,921 bytes (129,826 gzip). Saved local head, sitemap and robots fingerprints for comparison.
- [x] Recorded the architecture, dependencies, feature findings and performance baseline in [the audit](docs/foundation-audit.md). Found unsafe storage access, per-card subscriptions, eager quiz ranking and repeated dictionary copies. No dependency upgrades needed.
- [x] Guarded legacy preference and climate storage. Failed changes keep the last saved state and manual failures show a translated notice. Failed imports can retry. Shared two native listeners per active list with per-ID snapshots. Lint and 100 tests passed, including six new storage cases.
- [x] Prepared dormant IndexedDB v1 records for eight collections, revision checks, paged reads and a read-only legacy inspector. Five contract tests, lint and the isolated Chrome transaction suite passed. [Storage and rollback](docs/companion-storage.md) covers future approval gates. No migration ran.
- [x] Integrated [shared design primitives](docs/foundation-design.md), native theme dialog, translated loading and error feedback, quiz arrow keys, heading focus and results-only ranking. Lint, build and expanded Chrome checks passed. The interim entry reached 500.16 kB, triggering the default Vite warning. Resolved in the performance step.
- [x] Measured translator reuse and lazy search indexing, deferred climate lookup, optimized photo credit filtering and added responsive lazy sizes. 106 tests, lint, production build, build validators and expanded Chrome suite passed. Entry 497,561 bytes, no size warning. Initial gzip across scripts and CSS grew 766 bytes. All 1,381 HTML heads matched after excluding generated asset references, plus identical sitemap and robots files.
- [x] Defined requirements, dependencies and acceptance criteria for [all eight milestones](FLORASEEK_2_ROADMAP.md). Phase 2, future synchronization and launch remain approval decisions.
- [x] A clean Git archive passed 104 tests, lint, build, static checks and Chrome (951 URLs). Verified the French 320px Theme Garden visually and gave labels the full row before swatches and actions. Hardened malformed numeric reward values. Expanded Chrome coverage for real cross-document events, quota failures and backdrop dismissal. Lint, production build, preference tests and Chrome passed. Final integrated entry 497,612 bytes, combined initial gzip 260,787 bytes (+814).
- [x] Completed the final verification below against code commit `14a6e9d`. The final checkpoint changes only this report. Phase 1 is complete. Stop here until Phase 2 is approved.

Production crawler probes are outside the local regression suite. No production changes or remote operations planned.

### Final verification

| Check | Integrated local working tree | Clean Git archive |
| --- | ---: | ---: |
| npm test | 106 passed | 104 passed |
| npm run lint | Passed, zero warnings | Passed, zero warnings |
| npm run build | Passed | Passed |
| npm run test:build | Both validators passed | Both validators passed |
| npm run test:visibility | Passed | Passed |
| Indexable URLs | 981 | 951 |
| Localized catalogue pages | 930 | 900 |
| JSON-LD documents | 2,904 | 2,814 |
| Photo placeholders | 0 | 150 |

The archive used the installed dependencies with a fresh extraction of committed files. The different counts are expected. The 10 additional perennials, new tests, catalogue photos and other original edits remain in the user's checkout. The committed catalogue has 300 entries and previously pending photos for 50 of them. The integrated checkout has 310 entries. No original file was included in a Phase 1 commit if it was already modified or untracked. All 185 original SHA-256 checksums matched, the staged diff was empty and `git diff --check 2eb1a0d..HEAD` passed.

- `npm run test:companion` passed against isolated real IndexedDB. Checked conflicting writes, abort, paging across collections, deletion markers, reopen and legacy data preservation.
- Chrome covered the home page, navigation, metadata, languages and quiz at 320, 390, 768 and 1440 CSS pixels in English, French and Simplified Chinese. The full tools path ran at 1440 English, 768 French and 390 Chinese. It included filters, profile search, saving, comparison and a FloraView sample-room PNG export. Additional checks covered the blog, credits, theme switching and persistence, keyboard focus, reduced motion, cross-document updates, denied and full storage, climate selection and the one-time www transfer.
- Compared 1,381 generated HTML heads after removing generated script and stylesheet asset references. They matched the integrated baseline. The sitemap and robots files also matched byte for byte. The validator found all 930 credited profile pages and checked 6,120 guide steps.
- Production settings, route definitions, analytics implementation, plant records, dependency versions and the lockfile were unchanged. No push, deployment, account connection, purchase or live data migration occurred.

### Remaining limits and decisions

No unresolved Phase 1 blocker. The browser suite uses synthetic state and local fixtures. Physical phones, Safari, Firefox, assistive technology, real provider uptime, production analytics ingestion and field performance have not been verified. Concurrent legacy localStorage modifications can still race. Use revision-checked transactions for future companion features. The migration inspector is a dry run. A future cutover requires a verified export and restore path.

Keep the pre-existing catalogue work separate until its owner decides how to integrate it. Do not infer permission to begin My Garden, enable synchronization or launch from completion of this checkpoint.
