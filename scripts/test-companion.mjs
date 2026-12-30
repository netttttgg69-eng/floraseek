// Isolated real IndexedDB transactions. The application never imports this module.
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { resolve } from "node:path";

const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  await page.route("**/*", route => new URL(route.request().url()).pathname === "/companion.js"
    ? route.fulfill({ path: resolve("src/storage/companion.js") })
    : route.fulfill({ contentType: "text/html", body: "<title>Storage test</title>" }));
  await page.goto("https://local.test/");
  const result = await page.evaluate(async () => {
    localStorage.setItem("floraseek-saved-plants", '["fern"]');
    const { openCompanion } = await import("/companion.js");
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
} finally {
  await browser.close();
}
