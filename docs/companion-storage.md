# Local companion storage

## Boundary

Existing preferences retain their original keys. The Phase 2 My Garden workspace opens IndexedDB only when visited. The migration inspector stays outside the application. There is no startup migration, network transport, login, background uploader or new tracking. Nothing makes the entire site available offline. IndexedDB operations can run locally once the code is available.

| Current key | Format and treatment |
| --- | --- |
| floraseek-saved-plants | Ordered string IDs. Read unique IDs in memory and preserve unresolved strings. A shortlist does not establish ownership. |
| floraseek-comparison | Ordered string IDs. Keep separate from saved plants and owned specimens. |
| floraseek-flowerbucks-state-v1 | Partial or full v1 cosmetic balance, claims, activity, settings and themes. Never spend or earn as a migration side effect. |
| floraseek.language | Raw en, fr or zh-Hans preference. Deep links retain their language. |
| floraseek-climate-results | Disposable location cache. Exclude from migration, sync and backup. |
| floraseek.importedFromWww | Existing origin transfer marker. Keep the www bridge separate. A failed preference write does not mark a transfer complete. |

The current localStorage operations are synchronous and can still race across tabs. Unknown list formats, invalid JSON and unsupported reward shapes block replacement. A manual write failure raises a translated alert. Automatic reward failures are quiet. Existing preferences, photos and cached locations stay out of analytics.

## Database contract

The garden hook calls `openCompanion()` on mount and closes its handle on teardown. Database `floraseek-companion` version 1 has a records store keyed by [kind, id]. Generate a stable opaque ID once per entity. Use catalogue IDs as references, never as specimen identity. Each record has schema 1, revision, updatedAt (epoch milliseconds), deleted and payload. The storage layer validates the envelope and the required text field below. Feature-specific validators and indexes belong with their future consumers.

| Kind | Required field | Intended payload |
| --- | --- | --- |
| gardens | name | Named place and optional conditions |
| specimens | gardenId | Individual profile, catalogueId, nickname, location, acquisition date, notes and archive state |
| schedules | specimenId | Local recurrence, zone, next check and completion history references |
| journal | specimenId | Observation time, note and optional media identifiers |
| designs | name | Versioned scene geometry, layer order, asset references |
| achievements | ruleId | Rule version and unique event reference for deduplication |
| seasonal | gardenId | Region or hemisphere preference, source version and expiry |
| doctor | specimenId | User observations, local evidence and guidance version |

Use `get(kind, id)` for a single record. Use `page(kind, { after, limit })` for ordered ID pages of 50 by default and at most 250. Pages include tombstones. Filter them from normal UI. `commit({ kind, id, expectedRevision, payload })` inserts at revision zero or replaces the exact revision read. A null payload records a deletion with no prior content. A tombstone prevents stale resurrection but is not an undo log. A restore needs a retained copy and the current revision. The transaction checks the previous record and writes atomically, reports success only on completion, and rejects stale writes or unsupported schemas. Reload on conflict and let the person reconcile independent changes. Close handles on teardown. Older tabs close on version changes. Surface storage denial, blocked upgrades and quota errors before implying a save.

Do not put image data in list records. Before adding photos, introduce a separate blob store with size limits, reference and orphan checks and atomic attachment updates. Add parent and due-date indexes in an additive version upgrade once query shapes are fixed. Multi-record invariants require a single transaction before shipping those consumers.

## My Garden backup contract

Phase 2 uses only `specimens`. The single home garden is implicit. Users can add any botanical profile, including multiple specimens from one catalogue entry. Gardening techniques stay outside the chooser. The user must explicitly save each plant. Opening a plant or clicking the shortlist heart never creates an owned specimen. Archiving is an ordinary revision-checked edit and retains all data. No permanent removal control is included.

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
- A single readonly snapshot supplies the export. The archive is included. Shortlists, comparison data, rewards, photos, storage revisions and browser preferences are excluded. Backup files are plain text and user-controlled.
- `parseGarden` validates the complete file before any writes. It rejects extra or missing fields, unsupported versions, invalid values and duplicate specimen IDs. Catalogue IDs that are absent locally remain readable and exportable. Edit the plant to link it to another profile.
- The user sees counts and explicitly confirms the restore. `insertMissing` checks IDs again in a single read-write transaction before inserting. Existing records, edits, archived items and deletion markers win. Invalid input or an aborted transaction leaves the previous records intact. To recover an earlier version without overwriting local changes, open the backup in a separate fresh browser profile and compare.
- Cross-tab notifications carry only a change signal. Focus and page restoration also refresh the snapshot. A stale edit keeps the local draft visible and blocks saving until the current version is reviewed. Revisions are checked again inside the transaction.
- No account or network service stores the garden. People sharing a browser profile can see it. Storage may be cleared by the browser or lost at the end of a private session. A browser profile and a site origin define the storage boundary. A local development garden is separate from a production garden.
- The UI holds all specimens in memory. Large gardens or very large files may need paging, streaming validation or a worker in future. The existing bounded database page method is available for list views. No routine import from the old saved list is planned.

## Legacy preference migration and recovery

1. Run `inspectLegacy(key => localStorage.getItem(key))` only for a requested preview. It captures exact strings for the four allowlisted preferences in memory and reports unavailable or unrecognized values. Do not log this output. Empty storage is valid. Unknown schemas or read failures stop import.
2. Before enabling any migration, implement and verify a user-controlled local export and restore. Compare original bytes immediately before copying and restart on any change. Never create owned specimens from saved IDs automatically.
3. Copy into an isolated staging store with a versioned, deterministic source key per item. Write the batch and its checkpoint in one transaction. Retry by the same key. Validate counts, order, references, balances and read-back, then switch the read pointer only after explicit acceptance. Retain original keys and a verified export. No destructive cleanup is authorized.
4. On failure abort staging, keep legacy reads authoritative and report the failing step. After cutover, export any newer edits before rolling the pointer back. Never overwrite either side blindly. Test with denied storage, malformed data, quota, interruption and two tabs. A newer database must remain untouched by an older client.

Optional synchronization needs a separate consent decision covering retention and deletion. Keep local editing independent. Scope records to the opted-in account, use an atomic outbox with idempotent mutation IDs, track server versions separately from local revisions and reconcile tombstones before pruning. Never resolve conflicts by wall-clock timestamp alone. Private notes, photos, observations and locations require explicit sharing choices. No sync code or service is enabled.

Run `node --test tests/companion.test.js tests/preferences.test.js` and `npm run test:companion` (local Chrome) for the contracts and real IndexedDB transaction checks. Run `npm test` and, after a fresh build, `npm run test:garden` for the garden format and browser workflows.
