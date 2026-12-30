import assert from "node:assert/strict";
import test from "node:test";
import { collectionKeys, nextRecord, openCompanion } from "../src/storage/companion.js";
import { inspectLegacy } from "../src/storage/migration.js";

const change = { kind: "specimens", id: "one", expectedRevision: 0, payload: { gardenId: "home", catalogueId: "fern" } };

test("local records use stable instance identities and explicit per-collection keys", () => {
  for (const [kind, field] of Object.entries(collectionKeys)) {
    const record = nextRecord(undefined, { ...change, kind, payload: { [field]: "value" } }, 10);
    assert.equal(record.schema, 1);
    assert.equal(record.updatedAt, 10);
    assert.equal(record.revision, 1);
    assert.throws(() => nextRecord(undefined, { ...change, kind, payload: {} }), /payload/);
  }
  assert.throws(() => nextRecord(undefined, { ...change, kind: "constructor" }), /key/);
  assert.throws(() => nextRecord(undefined, { ...change, id: "" }), /key/);
  assert.throws(() => nextRecord(undefined, { ...change, expectedRevision: undefined }), /conflict/);
});

test("stale writes, foreign keys and newer schemas cannot replace a stored record", () => {
  const record = nextRecord(undefined, change);
  const edit = { ...change, expectedRevision: 1 };
  assert.throws(() => nextRecord(record, change), /conflict/);
  assert.throws(() => nextRecord(record, { ...edit, id: "other" }), /conflict/);
  assert.throws(() => nextRecord({ ...record, schema: 2 }, edit), /schema/);
  const removed = nextRecord(record, { ...edit, payload: null });
  assert.equal(removed.deleted, true);
  assert.equal(removed.payload, null);
  assert.throws(() => nextRecord(removed, edit), /conflict/);
  assert.equal(nextRecord(removed, { ...edit, expectedRevision: 2 }).revision, 3);
  assert.equal(record.revision, 1);
});

test("missing or denied IndexedDB rejects without touching legacy storage", async () => {
  await assert.rejects(openCompanion(null), /unavailable/);
  await assert.rejects(openCompanion({ open() { throw new Error("denied"); } }), /denied/);
});

test("legacy inspection is repeatable, lossless and scoped to four preference keys", () => {
  const originals = {
    "floraseek-saved-plants": '["unknown","pothos","pothos"]',
    "floraseek-comparison": '["snake-plant"]',
    "floraseek.language": "fr",
    "floraseek-flowerbucks-state-v1": '{"balance":250}',
  };
  const read = key => { assert.ok(Object.hasOwn(originals, key)); return originals[key]; };
  const result = inspectLegacy(read);
  assert.deepEqual(result, { version: 1, originals, issues: [], ready: true });
  assert.deepEqual(inspectLegacy(read), result);
  assert.deepEqual(inspectLegacy(() => null).originals, {});
});

test("legacy inspection blocks partial or unreadable imports and preserves damaged bytes", () => {
  const result = inspectLegacy(key => {
    if (key === "floraseek.language") throw new Error("denied");
    return key === "floraseek-comparison" ? "{" : null;
  });
  assert.equal(result.ready, false);
  assert.deepEqual(result.issues.map(i => i.reason), ["unrecognized", "unavailable"]);
  assert.equal(result.originals["floraseek-comparison"], "{");
});
