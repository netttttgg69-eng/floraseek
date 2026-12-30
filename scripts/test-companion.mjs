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
    reopened.close();
    return {
      conflicts: concurrent.filter(r => r.status === "rejected" && r.reason.message.includes("conflict")).length,
      invalid, first: row.id, rest: rest.map(r => r.id), revision: saved.revision, deleted: saved.deleted,
      legacy: localStorage.getItem("floraseek-saved-plants"),
    };
  });
  assert.deepEqual(result, {
    conflicts: 1, invalid: true, first: "a", rest: ["b"], revision: 3, deleted: true, legacy: '["fern"]',
  });
  console.log("IndexedDB conflict, abort, pagination, reopen and legacy preservation passed.");
} finally {
  await browser.close();
}
