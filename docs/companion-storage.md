# Local companion storage

## Boundary

Existing preferences retain their original keys. The My Garden workspace opens IndexedDB when visited. FlowerBucks can also open it for optional achievement checks and as a transaction lock on browsers without Web Locks. FloraView opens the database on demand for the saved design library. FloraDoctor opens short-lived connections for requested journal references and history operations. The migration inspector stays outside the application. There is no startup migration, network transport, login, background uploader or new tracking. Nothing makes the entire site available offline. IndexedDB operations can run locally once the code is available.

| Current key | Format and treatment |
| --- | --- |
| floraseek-saved-plants | Ordered string IDs. Read unique IDs in memory and preserve unresolved strings. A shortlist does not establish ownership. |
| floraseek-comparison | Ordered string IDs. Keep separate from saved plants and owned specimens. |
| floraseek-flowerbucks-state-v1 | Partial or full v1 cosmetic balance, claims, activity, settings and themes. Never spend or earn as a migration side effect. |
| floraseek-flowerbucks-ledger-v2 | Explicitly activated opening snapshot, settings, selected theme, activity counters and bounded receipts. |
| floraseek-flowerbucks-ledger-v2-pending | Temporary verified import proposal and exact v1 source string, if any. |
| floraseek.language | Raw en, fr or zh-Hans preference. Deep links retain their language. |
| floraseek-climate-results | Disposable location cache. Exclude from migration, sync and backup. |
| floraseek.importedFromWww | Existing origin transfer marker. Keep the www bridge separate. A failed preference write does not mark a transfer complete. |

Saved lists and comparison writes use synchronous localStorage operations and can still race across tabs. FlowerBucks serializes updates as described below. Unknown list formats, invalid JSON and unsupported reward shapes block replacement. A manual write failure raises a translated alert. Automatic reward failures are quiet. Existing preferences, photos and cached locations stay out of analytics.

## Database contract

The garden hook calls `openCompanion()` on mount and closes its handle on teardown. Database `floraseek-companion` version 1 has a records store keyed by [kind, id]. Generate a stable opaque ID once per entity. Use catalogue IDs as references, never as specimen identity. Each record has schema 1, revision, updatedAt (epoch milliseconds), deleted and payload. The storage layer validates the envelope and the required text field below. Garden-specific validators and queue indexes live alongside their consumers.

| Kind | Required field | Intended payload |
| --- | --- | --- |
| gardens | name | Named place and optional conditions |
| specimens | gardenId | Individual profile, catalogueId, nickname, location, acquisition date, notes and archive state |
| schedules | specimenId | Check type, label, local recurrence, anchor day, snooze, enabled flag and sequence |
| careSettings | specimenId | Plant-wide pause flag, optional season and growth stage |
| careEvents | scheduleId | Immutable occurrence, specimen, type, label, due date, action and local action date |
| journal | specimenId | Local observation day, creation instant, note, measurements, optional care event and photo IDs |
| journalPhotos | type | Bounded JPEG blobs keyed separately from entry metadata |
| designs | name | FloraView scene version, frame dimensions, background choice and ordered plant layers |
| designPhotos | type | Opt-in background PNG Blob paired to one design by its ID |
| achievements | ruleId | Reserved. The local v2 ledger keeps receipts and balance together in one preference. |
| seasonal | gardenId | Region or hemisphere preference, source version and expiry |
| doctor | specimenId | Optional private observation, structured answers, date, note, reference IDs, media choice and guidance version |

Use `get(kind, id)` for a single record. Use `page(kind, { after, limit })` for ordered ID pages of 50 by default and at most 250. Pages include tombstones. Filter them from normal UI. `commit({ kind, id, expectedRevision, payload })` inserts at revision zero or replaces the exact revision read. A null payload records a deletion with no prior content. A tombstone prevents stale resurrection but is not an undo log. A restore needs a retained copy and the current revision. The transaction checks the previous record and writes atomically, reports success only on completion, and rejects stale writes or unsupported schemas. Reload on conflict and let the person reconcile independent changes. Close handles on teardown. Older tabs close on version changes. Surface storage denial, blocked upgrades and quota errors before implying a save.

The journal keeps images outside list records in a dedicated collection in the same transactional store. The shared database version remains 1.

## My Garden backup contract

The original Phase 2 format uses only `specimens`. The single home garden is implicit. Users can add any botanical profile, including multiple specimens from one catalogue entry. Gardening techniques stay outside the chooser. The user must explicitly save each plant. Opening a plant or clicking the shortlist heart never creates an owned specimen. Archiving is an ordinary revision-checked edit and retains all data. No permanent removal control is included.

A download is UTF-8 JSON. This example shows the entire v1 shape with fictional values.

```json
{
  "format": "floraseek-garden",
  "version": 1,
  "specimens": [
    {
      "id": "7f40573e-2f2a-4671-8faa-78931983fd70",
      "payload": {
        "gardenId": "home",
        "catalogueId": "pothos",
        "nickname": "Ivy",
        "location": "East window",
        "acquiredOn": "2024-02-29",
        "notes": "Gift from a friend",
        "archived": false
      }
    }
  ]
}
```

- The identifier is generated once for each specimen. Both identifiers accept 1 to 128 ASCII letters, digits, hyphens or underscores. Nickname, location and notes are strings limited to 100, 160 and 4,000 UTF-16 code units. Empty strings are valid. The date is empty or a real YYYY-MM-DD calendar day displayed without timezone drift. Archived is a boolean.
- A single readonly snapshot supplies the export. The archive is included. Shortlists, comparison data, rewards, storage revisions and browser preferences are excluded. Journal photos are included only in file version 3. Backup files are plain text and user-controlled.
- `parseGarden` validates the complete file before any writes. It rejects extra or missing fields, unsupported versions, invalid values and duplicate specimen IDs. Catalogue IDs that are absent locally remain readable and exportable. Edit the plant to link it to another profile.
- The user sees counts and explicitly confirms the restore. `insertMissing` checks IDs again in a single read-write transaction before inserting. Existing records, edits, archived items and deletion markers win. Invalid input or an aborted transaction leaves the previous records intact. To recover an earlier version without overwriting local changes, open the backup in a separate fresh browser profile and compare.
- Cross-tab notifications carry only a change signal. Focus and page restoration also refresh the snapshot. A stale edit keeps the local draft visible and blocks saving until the current version is reviewed. Revisions are checked again inside the transaction.
- No account or network service stores the garden. People sharing a browser profile can see it. Storage may be cleared by the browser or lost at the end of a private session. A browser profile and a site origin define the storage boundary. A local development garden is separate from a production garden.
- The UI holds all specimens in memory. Large gardens or very large files may need paging, streaming validation or a worker in future. The existing bounded database page method is available for list views. No routine import from the old saved list is planned.

## Care records and version 2 backups

The IndexedDB version and record schema remain **1**. The new kinds use the existing store. Older Phase 2 clients query only specimens. They cannot export the care kinds. Use the latest client to make a complete backup before reverting code. No row is rewritten automatically.

- `snapshotMany` reads related kinds in one transaction. The garden indexes current schedules by specimen and sorts active checks by effective due date. The existing compound primary key provides indexed history reads using the specimen ID and a colon prefix. IDs cannot contain that separator. No database upgrade or persistent derived rows are needed.
- `commitBatch` checks related revisions in the same read-write transaction as its writes. A care action guards the specimen and pause settings, compares the exact schedule revision, advances the schedule and inserts one event at expected revision zero. Event IDs combine specimen ID, schedule ID and the next sequence number. A stale replay or a competing edit aborts the transaction. A quota failure while writing the event also rolls back the schedule.
- Skip and completion increment the schedule sequence. Snooze, undo snooze, editing, disabling, pausing and archiving never invent an event. A schedule keeps its identity through edits. History preserves the original type and label. No user-facing permanent deletion is provided.
- Downloads without care or journals still use file version 1. Version 2 adds three required arrays named `careSettings`, `schedules` and `careEvents` to the v1 shape. Each contains only ID and payload. Settings are keyed by the specimen ID. Checks have opaque IDs. Each event must match a schedule of the same specimen. Sequences must be unique, positive and complete through the schedule counter. Local revisions, notification permissions, reminder state and climate caches stay out of the file.
- Import validates the entire graph before preview and again before writing. A missing specimen and all its records are added together. An existing specimen or deletion marker skips its entire family, even when the file has additional checks. A conflicting child ID under a new specimen aborts the whole restore. To inspect a different version of an existing plant, restore into a separate empty browser profile.
- See [care rules and examples](plant-care.md) and run `npm run test:care` after a production build. The storage suite exercises forced rollback, stale replays, concurrent tabs, parent guards and key collisions.

## Observations and version 3 backups

Phase 4 adds two collections in the existing object store. No database upgrade, automatic conversion or new preference key is required. The garden workspace fetches journal data only on demand. `snapshotMany` reads the current specimen’s events and journal rows using ordered parent prefixes in the same transaction as the bounded photo collection. Blobs are referenced by handle and rendered with temporary object URLs revoked on change or unmount.

- An entry ID combines the specimen ID and an opaque generated ID separated by a colon. The payload contains `specimenId`, `on`, `createdAt`, `note`, `heightCm`, `spreadCm`, `leafCount`, `careEventId` and `photoId`. Absent measurements are null. Absent links are empty strings. A care link must resolve to an event belonging to this specimen.
- The media collection stores a JPEG type and Blob under the SHA-256 digest of the compressed bytes. The app uses the browser’s Web Crypto implementation. The ID checks file consistency and enables sharing. It provides no encryption or proof of authorship. The preview and backup limits are documented in the [journal guide](growth-journal.md).
- Compression, hashing and decoding happen before writes. A new text observation needs only a guarded batch. For photo edits, deletion and version 3 restore, `updateCollections` runs a synchronous plan over a consistent read-write transaction. It verifies revisions, computes references and checks post-change capacity before committing. The last live reference releases the blob through a payload-free tombstone. Reusing the same content ID can repopulate that slot. An interrupt, conflict or quota error rolls back every queued change.
- A version 3 JSON document extends version 2 with `journal` and `journalPhotos`. Entries are ID and payload pairs. Each distinct photo is serialized once as an ID and a base64 `jpeg` string. Original images, file names, local revision tokens and object URLs are excluded. The importer checks the complete graph, field shapes, dates, measurements, care links, matching image IDs, decoded dimensions and count and size limits. Missing, duplicate or unreferenced attachments invalidate the file.
- A version 3 restore adds complete missing families in one transaction. Existing specimens and deletion markers win. For a missing photo only, the importer can repair a matching local entry with the same photo ID. It checks again inside the transaction. No profile or journal content is updated during repair. Downloads containing no observations continue to emit the lowest applicable version.
- Photo bytes and count are capped. Large text histories and JSON backups are still held in memory. A future scale-up may need a streaming format and persistent reference indexes. Current users can export individual plants separately.

## FloraDoctor observations

The [observation guide and review register](floradoctor.md) describe the local preview, publication restrictions and recovery. FloraDoctor uses the existing private My Garden route, the reserved `doctor` kind and the existing version 1 database and record envelope. No startup migration, service request, new public page, URL parameter, analytics event or automatic save is added.

- **Draft.** Structured answers, the current plant selection, optional journal reference, note and prepared image live in component memory. Only structured choices enter the comparison function. Closing the dialog discards the draft. Reviewing a check does not write a history row. Opening an existing history row never invokes an external service.
- **Save.** An explicit save creates a new opaque ID and a revision-checked snapshot. The version 1 payload holds `day` as a local calendar date, `specimenId`, `journalId`, `journalRevision`, `answers`, `note` and `photo`. Unlinked observations use `@standalone`, which cannot be a specimen ID. A missing journal link is represented by an empty ID and revision zero. A strict validator checks allowed selections, real dates, IDs and the 1,200-character note limit. No inferred diagnosis or free-form analysis is stored.
- **References.** Only an explicit link request reads journal entries for one specimen. The save transaction checks the current specimen and journal revisions along with the new observation ID. A mismatch or deleted parent aborts the write. Revisit the selections, remove a stale link or retry. No journal text, photo, care event or specimen nickname is copied. A later inspection can resolve the referenced entry only when its plant and revision still match. Individual plant cards scope history to their IDs. The garden header can inspect all observations.
- **Media.** Reuse the journal image pipeline for JPG, PNG or WebP inputs up to 12 MiB. The oriented, flattened JPEG has a longest side up to 1,800 pixels and a 2 MiB size limit. Image preparation can fail independently of the text flow. Only a separate checked option places that JPEG Blob in the observation. The original file and filename are omitted. The photo is a personal visual reference and is never analysed. A temporary object URL is revoked on change or unmount.
- **Retention.** Garden backups, FlowerBucks files and FloraView designs do not include this collection. There is no account copy, automatic expiry or synchronization. History currently reads the collection on request. Individual image size and available browser storage limit retention. A large collection may eventually need pagination. Photos decode only for a draft or a selected observation.
- **Deletion and recovery.** Confirmed deletion replaces the exact expected revision with a payload-free tombstone. It drops the observation and its local media together. A stale deletion cannot erase a different version. Refresh history after a conflict. Unsupported payloads are left unchanged. Storage errors and quota failures do not record partial data. A failed save leaves the draft available for another attempt. Storage denial still permits a private text check.

Run `node --test tests/doctor.test.js` and, after building, `npm run test:doctor` for fixture, local history, deletion, privacy and host behavior.

## FloraView designs

See the [FloraView guide](floraview.md) for user controls, privacy, format limits and recovery. The IndexedDB version and record envelope stay at 1. The two collections use existing compound keys in the records store. Neither a preview nor a PNG download writes a design. No migration reads the older garden, reward, journal or preference formats.

- **Scene.** A `designs` payload contains `version` 1, `name`, source `width` and `height`, `background` and `layers`. The background is null for layout only, `sample-room` for the fixed bundled asset or `local` for a PNG identified by the same design ID. No user-supplied URL is resolved. The plain canvas uses the stored aspect ratio, including for exports.
- **Geometry.** Layers are stored back to front. Each has a unique positive instance ID, a catalogue cutout ID, normalized centre coordinates, relative size, rotation in degrees and an original transform for reset. The renderers share `plantBounds`. Position uses the respective frame axis. Size represents the longest cutout edge relative to the shorter frame edge. The next instance starts beyond the highest restored ID. Missing registry IDs or failed decodes are excluded only from a user-approved working copy.
- **Photos.** Each `designPhotos` payload contains a MIME type and a PNG Blob. Rendering the background alone at export resolution removes source metadata. The logic reuses the local image decoder shared with journal photos. Opening checks the type, byte limit, PNG signature, image header and decoded dimensions against the saved frame. Local object URLs are revoked after decoding. The library list reads scene metadata only. The new media stays separate from journal data and its capacity budget.
- **Atomic changes.** Save and duplicate create fresh IDs. A synchronous plan inside `updateCollections` checks name conflicts, source revisions, limits and ID collisions before writing. Encoding happens before the transaction. A failed write rolls back the scene and any attached photo. Rename changes only the metadata. A confirmed removal writes payload-free tombstones for the design and its optional image together. Each duplicate has its own attachment key, so removing a copy cannot release another design's photo.
- **Validation and recovery.** Unsupported scene payloads with readable envelopes are shown without mutation controls. A bad database envelope or inaccessible storage can prevent opening the library. Preserve the records and use session editing and PNG export. Never clear storage to retry. There is no editable file import or cross-profile synchronization. Keep the same profile and origin for later editing.

Run `node --test tests/designs.test.js tests/floraView.test.js tests/companion.test.js` for the contracts. After a production build, `npm run test:designs` exercises local Chrome with synthetic media, isolated profiles, blocked external requests and byte comparisons of exported PNGs.

## FlowerBucks 2.0

The [reward guide](flowerbucks.md) describes consent, rates, prices, pause, privacy and restore. These rules apply specifically to FlowerBucks. Other potential preference migrations still follow the plan below.

- **Reading.** Check the live key first. Validate the whole v2 file and replay receipts. If absent, validate the v1 value and read the pending key. Unrecognized live data never triggers a fallback write. The old www bridge waits for a validated postMessage and checks all three keys again under the same lock. A new profile waits for that transfer or the existing timeout before claiming a welcome reward.
- **Activation.** Preview in memory. A confirmed proposal contains the exact previous string or null, a candidate export and its origin flag. Under the lock, recheck the source, stage, read back, validate and publish with one atomic replacement of the live key. Leave v1 in place. A valid pending proposal can be retried or discarded before publication. Once published, live data wins even if cleanup was interrupted. Corrupted staging data is preserved for inspection. No automatic deletion or merge is attempted.
- **Transactions.** New clients serialize the read, check and replace operation with an exclusive Web Lock named after the live key. Without Web Locks a read-write IndexedDB transaction over the records store supplies mutual exclusion, with no row updates. The localStorage replacement is the commit point. There is no cross-store commit. When neither lock is available, writes stop. Existing older clients do not participate in this lock. Close them before moving a profile.
- **Receipts.** A version 2 ledger contains the normalized v1 opening snapshot, selected theme, enabled flag, cumulative milliseconds, a monotonic sequence and at most seven receipts. One key per milestone and paid theme prevents repeat awards and purchases. Each receipt records its source ID and elapsed time. The replay checks the funds available at each purchase. Activity accepts the next sequence only and retains the opening partial interval. Keep v2 prices and amounts stable. A future pricing change needs a versioned policy so it cannot reprice old receipts.
- **Eligibility.** Only the enabled achievement view and claim requests read specimens, schedules and journal metadata. A fresh read-only snapshot is checked at claim time. No writes to the garden are needed. A claim records the qualifying ID and remains valid if a later edit changes the garden. Event replay is independent of wall-clock timestamps and garden restoration.
- **Files.** The reward JSON has format `floraseek-flowerbucks` and a versioned `ledger`. The file picker rejects inputs larger than 16 MiB before reading text. Available browser storage can be much smaller. The user needs room for both the pending and live copies during activation. Export does not mutate browser storage. Garden formats 1–3 and the IndexedDB database version are unchanged.

## Legacy preference migration and recovery

1. Run `inspectLegacy(key => localStorage.getItem(key))` only for a requested preview. It captures exact strings for the four allowlisted preferences in memory and reports unavailable or unrecognized values. Do not log this output. Empty storage is valid. Unknown schemas or read failures stop import.
2. Before enabling any migration, implement and verify a user-controlled local export and restore. Compare original bytes immediately before copying and restart on any change. Never create owned specimens from saved IDs automatically.
3. Copy into an isolated staging store with a versioned, deterministic source key per item. Write the batch and its checkpoint in one transaction. Retry by the same key. Validate counts, order, references, balances and read-back, then switch the read pointer only after explicit acceptance. Retain original keys and a verified export. No destructive cleanup is authorized.
4. On failure abort staging, keep legacy reads authoritative and report the failing step. After cutover, export any newer edits before rolling the pointer back. Never overwrite either side blindly. Test with denied storage, malformed data, quota, interruption and two tabs. A newer database must remain untouched by an older client.

Optional synchronization needs a separate consent decision covering retention and deletion. Keep local editing independent. Scope records to the opted-in account, use an atomic outbox with idempotent mutation IDs, track server versions separately from local revisions and reconcile tombstones before pruning. Never resolve conflicts by wall-clock timestamp alone. Private notes, photos, observations and locations require explicit sharing choices. No sync code or service is enabled.

Run `node --test tests/companion.test.js tests/preferences.test.js` and `npm run test:companion` (local Chrome) for the contracts and real IndexedDB transaction checks. Run `npm test` and, after a fresh build, `npm run test:garden` for the garden format and browser workflows.
