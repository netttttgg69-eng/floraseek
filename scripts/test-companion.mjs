// Isolated real IndexedDB transactions. The application never imports this module.
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { resolve } from "node:path";

const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  await page.route("**/*", route => {
    const { pathname } = new URL(route.request().url());
    if (/^\/(storage\/companion|garden\/(calendar|validation|care|records))\.js$/.test(pathname)) {
      return route.fulfill({ path: resolve("src" + pathname) });
    }
    return route.fulfill({ contentType: "text/html", body: "<title>Storage test</title>" });
  });
  await page.goto("https://local.test/");
  const result = await page.evaluate(async () => {
    localStorage.setItem("floraseek-saved-plants", '["fern"]');
    const { openCompanion } = await import("/storage/companion.js");
    const first = await openCompanion();
    const second = await openCompanion();
    const create = { kind: "journal", id: "a", expectedRevision: 0, payload: { specimenId: "plant-1" } };
    await first.commit(create);
    const edit = { ...create, expectedRevision: 1 };
    const concurrent = await Promise.allSettled([first.commit(edit), second.commit(edit)]);
    await first.commit({ ...create, id: "b" });
    await first.commit({ ...create, kind: "doctor" });
    const [row] = await second.page("journal", { limit: 1 });
    const rest = await second.page("journal", { after: row.id });
    const invalid = await second.commit({ ...edit, expectedRevision: 2, payload: {} })
      .then(() => false, error => error.message.includes("payload"));
    await first.commit({ ...edit, expectedRevision: 2, payload: null });
    first.close();
    second.close();
    const reopened = await openCompanion();
    const saved = await reopened.get("journal", "a");
    const batch = [create, { ...create, id: "b" }, { ...create, id: "c" }];
    const added = await reopened.insertMissing("journal", batch);
    const repeated = await reopened.insertMissing("journal", batch);
    const rows = await reopened.snapshot("journal");
    // Force a failure after the first insert is queued, before the second.
    const original = IDBObjectStore.prototype.add;
    IDBObjectStore.prototype.add = function (record) {
      if (record.id === "e") throw new DOMException("Quota", "QuotaExceededError");
      return original.call(this, record);
    };
    const failed = await reopened.insertMissing("journal", ["d", "e"].map(id => ({ ...create, id })))
      .then(() => false, error => error.name === "QuotaExceededError");
    IDBObjectStore.prototype.add = original;
    const rolledBack = await reopened.get("journal", "d") === undefined;
    reopened.close();
    return {
      added, repeated, failed, rolledBack, ids: rows.map(r => r.id), stillDeleted: rows[0].deleted,
      conflicts: concurrent.filter(r => r.status === "rejected" && r.reason.message.includes("conflict")).length,
      invalid, first: row.id, rest: rest.map(r => r.id), revision: saved.revision, deleted: saved.deleted,
      legacy: localStorage.getItem("floraseek-saved-plants"),
    };
  });
  assert.deepEqual(result, {
    added: 1, repeated: 0, failed: true, rolledBack: true, ids: ["a", "b", "c"], stillDeleted: true,
    conflicts: 1, invalid: true, first: "a", rest: ["b"], revision: 3, deleted: true, legacy: '["fern"]',
  });
  console.log("IndexedDB conflict, batch rollback, repeat restore, pagination, reopen and legacy preservation passed.");
  const care = await page.evaluate(async () => {
    const { openCompanion } = await import("/storage/companion.js");
    const { scheduleDraft, careChange, defaultSettings } = await import("/garden/care.js");
    const { newSpecimen, readHistory, saveSpecimen, backupKinds, exportGarden, parseGarden, restoreGarden } =
      await import("/garden/records.js");
    const db = await openCompanion();
    const other = await openCompanion();
    const plant = await saveSpecimen(db, newSpecimen("fern"));
    const owner = { plant, settings: defaultSettings(plant.id) };
    const draft = scheduleDraft(plant.id, "2024-02-29");
    const [record] = await db.commitBatch(careChange(owner, {
      action: "edit", record: draft, values: { ...draft.payload, every: 7 },
    }));
    const batch = careChange(owner, { action: "complete", record }, "2024-03-01");
    const rejected = promise => promise.then(() => "", error => error.name);
    const original = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (row) {
      if (row.kind === "careEvents") throw new DOMException("Full", "QuotaExceededError");
      return original.call(this, row);
    };
    const quota = await rejected(db.commitBatch(batch));
    IDBObjectStore.prototype.put = original;
    const intact = (await db.get("schedules", record.id)).revision === 1 && !(await readHistory(db, plant.id)).length;
    const outcomes = await Promise.all([rejected(db.commitBatch(batch)), rejected(other.commitBatch(batch))]);
    const replay = await rejected(other.commitBatch(batch));
    const next = await db.get("schedules", record.id);
    const events = await readHistory(db, plant.id);
    const otherHistory = await readHistory(db, plant.id.slice(0, -1));
    const stale = careChange(owner, { action: "skip", record: next }, "2024-03-02");
    await db.commitBatch(careChange(owner, { action: "settings", values: { paused: true } }));
    const paused = await rejected(other.commitBatch(stale));
    const backup = parseGarden(exportGarden(await db.snapshotMany(backupKinds)));
    await saveSpecimen(db, { ...plant, payload: { ...plant.payload, archived: true } });
    const archived = await rejected(other.commitBatch(careChange(owner, { action: "settings", values: { paused: false } })));
    const repeated = await restoreGarden(db, backup);
    const existing = (await db.get("specimens", plant.id)).payload.archived;
    const collision = { ...backup.specimens[0], id: "other" };
    const conflict = await rejected(db.insertMissing("specimens", [collision], [
      { parentId: "other", kind: "schedules", id: next.id, payload: next.payload },
    ]));
    const rollback = !await db.get("specimens", "other");
    db.close();
    other.close();
    return { quota, intact, outcomes: outcomes.sort(), replay, due: next.payload.scheduledOn,
      revision: next.revision, count: events.length, unrelated: otherHistory.length,
      paused, archived, repeated, existing, conflict, rollback };
  });
  assert.deepEqual(care, {
    quota: "QuotaExceededError", intact: true, outcomes: ["", "VersionError"], replay: "VersionError",
    due: "2024-03-07", revision: 2, count: 1, unrelated: 0, paused: "VersionError", archived: "VersionError",
    repeated: 0, existing: true, conflict: "ConstraintError", rollback: true,
  });
  console.log("Atomic care completion, replay, parent guards, history isolation and restore collisions passed.");
} finally {
  await browser.close();
}
