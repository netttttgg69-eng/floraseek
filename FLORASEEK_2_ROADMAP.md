# Floraseek 2.0 roadmap

Phases 1–7 are implemented on local development branches. See [My Garden](docs/my-garden.md), [Plant Care System](docs/plant-care.md), [Growth Journal](docs/growth-journal.md), [FlowerBucks 2.0](docs/flowerbucks.md), [FloraView Expansion](docs/floraview.md) and [FloraDoctor](docs/floradoctor.md). FloraDoctor guidance is restricted to local preview pending independent review. Phase 8 includes the authorized [device testing preview](docs/device-testing.md). **Stop before production deployment.** Launch, accounts, synchronization, external processing and spending each need a separate decision. Keep the catalogue, Finder and personal tools usable without signing in.

## 1. Foundation

**Requirements.** Isolate development and preserve existing work. Audit features, dependencies and performance. Reuse the botanical theme, accessible controls, responsive cards and real loading states. Harden current preferences and prepare versioned local data contracts. Keep the published URLs, analytics safeguards and three languages intact.

**Dependencies.** The current React and Vite project, original working tree, local Chrome and offline fixtures. See [audit](docs/foundation-audit.md), [design](docs/foundation-design.md), [storage](docs/companion-storage.md) and [checkpoints](PROGRESS.md).

**Acceptance criteria**

- Original tracked edits and untracked files retain their checksums. Only Phase 1 files enter foundation commits. A clean branch archive builds independently.
- Unit tests, lint, production build, both static validators and isolated browser checks pass. Compare generated metadata, sitemap and robots with the same working-tree baseline. Report bundle changes.
- Exercise existing plant discovery, quiz, saved lists, comparison, theme rewards, FloraView export, blog and translations. Check reduced motion, keyboard use, narrow screens and storage denial.
- Verify migration preview, transaction rollback, newer data protection and revision conflicts with synthetic records. No live migration, account flow or deployment.

## 2. My Garden

**Requirements.** Keep saved plants as a shortlist. Offer an explicit action to add an owned plant from a profile or saved list. Support multiple specimens of one species, nicknames, location, acquisition date, notes and an archive with restore. Make personal pages private and exclude them from search listings and analytics. Offer local export and restore before importing anything.

**Dependencies.** Approval to begin Phase 2, the record contract, catalogue ID mapping, translated forms, storage availability feedback and a reviewed backup format.

**Acceptance criteria**

- Two plants with the same catalogue ID can be created, edited and restored independently after a browser restart. Removing a saved item never removes a specimen.
- Importing the same backup twice produces no duplicates. Unknown catalogue IDs remain recoverable. Invalid input and quota failures leave the previous garden readable.
- Verify keyboard and touch flows, empty states, local export round trips and two-tab conflicts in all three languages without a server.

## 3. Plant Care System

Implemented on `floraseek-2.0/plant-care`. [Calendar rules and examples](docs/plant-care.md), [atomic storage and backups](docs/companion-storage.md) and [verification results](PROGRESS.md) document the decisions. Optional browser alerts require explicit activation in the open garden. The in-app queue remains available without permission.

**Requirements.** Give each specimen editable checks for watering, feeding and other care. Separate suggestions from completed work. Support snooze, skip, history and an upcoming queue. Use season and locally chosen growing conditions only when available. Provide an in-app alternative to optional notifications.

**Dependencies.** Specimen identity, reviewed care evidence, local recurrence and timezone rules, parent and due-date indexes, and a decision on notification permissions.

**Acceptance criteria**

- Test month ends, leap days, daylight-saving transitions, overdue checks and timezone changes against agreed examples.
- Completion creates one history event and advances one schedule atomically. Replaying the action cannot duplicate either. Pausing a plant preserves history.
- A person can change or decline every suggested interval. Denied notifications and absent climate data leave the queue usable.

## 4. Growth Journal

Implemented on `floraseek-2.0/growth-journal`. See [journal workflows and photo limits](docs/growth-journal.md), [version 3 backups and recovery](docs/companion-storage.md) and [verification results](PROGRESS.md). Journal and photo records share the existing database so a single transaction protects all attachment references.

**Requirements.** Record dated notes, measurements and optional photos for each specimen. Provide a timeline, editing, comparison and export. Keep media local by default and explain storage use.

**Dependencies.** Garden identifiers, care event links, a bounded blob store, media validation, orientation handling, backup and attachment recovery.

**Acceptance criteria**

- Notes and photos survive reload, filter to the correct specimen and appear in chronological order across timezone changes.
- Interrupted writes leave no orphan attachment or broken entry. Oversized files and low quota produce actionable errors. A text-only entry works independently.
- Backups restore notes and media together. Deleting one entry never removes a photo referenced elsewhere. No background uploads.

## 5. FlowerBucks 2.0

**Complete on the local development branch.** See the [reward policy and recovery guide](docs/flowerbucks.md), [storage contract](docs/companion-storage.md#flowerbucks-20) and [verification results](PROGRESS.md#phase-5-verification).

**Requirements.** Preserve balances, unlocked themes and selected appearance. Add transparent, optional achievements tied to meaningful actions. Retain cosmetic-only rewards and avoid incentives to overwater or repeat unnecessary care.

**Dependencies.** Legacy v1 validation, stable event identifiers from earlier milestones, a reviewed reward policy and a transactional ledger with unique event keys.

**Acceptance criteria**

- Approved migration fixtures preserve balances, claims and all four themes. Interrupted imports can be retried and rolled back.
- Replayed events, concurrent tabs and clock changes cannot award or spend the same event twice. Test insufficient funds and restored devices.
- Every reward has a visible explanation. Core care and discovery remain available with no engagement, payment or account requirement.

## 6. FloraView Expansion

**Complete on the local development branch.** See the [editor guide](docs/floraview.md), [storage contract](docs/companion-storage.md#floraview-designs) and [verification results](PROGRESS.md#phase-6-verification).

**Requirements.** Keep sample rooms, local uploads, positioning and PNG export. Add explicit named saves, duplicate, reopen and rename. Store normalized geometry, layer order, stable asset IDs and optional background references. Let people choose whether a room photo is retained.

**Dependencies.** Versioned scene format, licensed cutout registry, journal media handling, device memory tests and storage limits.

**Acceptance criteria**

- Reopening a design at different screen sizes preserves order, rotation, relative scale and placement. Compare exported images with a reference scene.
- Missing assets, unsupported scenes and low storage offer recovery without overwriting the original. Existing session-only editing still works.
- Test touch, keyboard, rotation, a replaced background and large valid photos. Neither a preview nor a save uploads a private image.

## 7. FloraDoctor

**Local implementation and verification complete.** See the [observation workflow and evidence register](docs/floradoctor.md), [storage contract](docs/companion-storage.md#floradoctor-observations) and [test results](PROGRESS.md#phase-7-verification). Public guidance remains on hold for independent horticultural, safety and translation review. No external processing or publication has been approved.

**Requirements.** Collect symptoms and growing context with optional photos. Present possible causes, uncertainty, evidence and next observations. Keep private history optional. Avoid unsupported diagnoses or treatment instructions. Establish an editorial review process before public use.

**Dependencies.** Reviewed content sources, specimen and journal references, a defined safety review, localized guidance and explicit approval for any external processing.

**Acceptance criteria**

- Reviewed fixtures include ambiguous cases, insufficient information and conflicting evidence. Each path shows uncertainty or a clear abstention and appropriate escalation.
- A person can use the text workflow without uploading a photo, inspect retained observations and delete them. No private data appears in URLs, logs or analytics.
- All published guidance passes source, safety and translation review. A failed optional service leaves a usable local observation flow.

## 8. UX, Testing and Launch

**The approved 310-entry catalogue and photos are available on the [verified preview](docs/device-testing.md). Production remains on hold.** See the [release readiness report](docs/release-readiness.md) and [310-entry verification](PROGRESS.md#310-entry-verification) for the comparison baseline, checks and recovery results. The approved [French giant taro correction](docs/editorial-review.md#french-giant-taro) passed metadata checks. The earlier physical Mac retest covered Safari keyboard navigation, the French guide, two specimens after reload and dialog focus. An [editorial and horticultural first pass](docs/editorial-review.md) is complete on the revised preview. See the [production release and rollback plan](docs/production-release.md) for the verified Git revision, current fallback and remaining approvals. Physical device, speech and contrast tests, independent content reviews and final launch authorization remain open. Public FloraDoctor explanations remain disabled pending review.

**Requirements.** Review all workflows against the five [interaction principles](docs/foundation-design.md). Confirm privacy boundaries, recoverability, performance budgets, multilingual parity, SEO continuity and operational rollback.

**Dependencies.** Accepted prior milestones, signed-off content, a supported device matrix, representative local backups, a release candidate, an approved deployment target and explicit launch authorization.

**Acceptance criteria**

- Run unit, integration, storage, build and browser suites on a clean candidate. Verify screen readers, keyboard, reduced motion, zoom and touch on representative desktop and physical mobile browsers.
- Compare bundles, field performance when available, sitemap, redirects, canonical tags, alternates, structured data, analytics filtering and private-page exclusions with approved baselines. Explain every intentional change.
- Rehearse backup restoration, failed upgrades and rollback without losing new entries. Document known issues and owners. Resolve release-blocking issues and obtain launch approval before deploying.
