import assert from "node:assert/strict";
import test from "node:test";
import { checkEntry, chronological, measurementChange, newEntry } from "../src/garden/journal.js";
import { checkCapacity, photoUsage, photoLimits, prepareJournalPhoto, readPhotoFile } from "../src/garden/journalPhotos.js";
import { localDay } from "../src/garden/calendar.js";

function entry(patch = {}, parent = "ivy") {
  const row = newEntry(parent, "2024-02-29");
  return { ...row, payload: { ...row.payload, note: "New leaf", ...patch } };
}

test("journal accepts a note, measurements or a photo alone and rejects mismatched identities", () => {
  assert.ok(checkEntry(entry()));
  assert.ok(checkEntry(entry({ note: "", leafCount: 0 })));
  assert.ok(checkEntry(entry({ note: "", photoId: "a".repeat(64) })));
  assert.ok(checkEntry(entry({ careEventId: "ivy:feed:1" })));
  for (const bad of [
    { on: "2025-02-29" }, { on: "" }, { createdAt: -1 }, { note: "  " }, { note: "a".repeat(4001) },
    { leafCount: 1.4 }, { heightCm: 0.001 }, { heightCm: Infinity }, { spreadCm: -1 }, { heightCm: "1" },
    { photoId: "https://example.com" }, { careEventId: "other:feed:1" }, { extra: 1 },
  ]) assert.throws(() => checkEntry(entry(bad)), TypeError);
  assert.throws(() => checkEntry({ ...entry(), id: "iv:fake" }));
  assert.throws(() => checkEntry({ ...entry(), id: "ivy:more:parts" }));
});

test("calendar order and same-day ties survive changing device zones and backup order", () => {
  const instant = new Date("2026-01-01T03:00:00Z");
  const a = entry({ on: localDay(instant, "America/New_York"), createdAt: 3 });
  const b = entry({ on: localDay(instant, "Asia/Tokyo"), createdAt: 2 });
  const c = entry({ on: b.payload.on, createdAt: 4 });
  assert.deepEqual([c, b, a].sort(chronological), [a, b, c]);
  assert.equal(a.payload.on, "2025-12-31");
  assert.equal(b.payload.on, "2026-01-01");
});

test("comparison distinguishes a zero measurement from an absent value", () => {
  const a = entry({ heightCm: 1.1, leafCount: 3 });
  const b = entry({ heightCm: 1.3, leafCount: 0 });
  assert.equal(measurementChange(a, b, "leafCount"), -3);
  assert.equal(measurementChange(a, b, "heightCm"), 0.2);
  assert.equal(measurementChange(a, b, "spreadCm"), null);
});

test("source and collection limits are bounded and rejected before decoding", async () => {
  await assert.rejects(prepareJournalPhoto({ size: photoLimits.source + 1 }), { name: "PhotoSizeError" });
  await assert.rejects(prepareJournalPhoto(new Blob(["<svg/>"], { type: "image/jpeg" })), { name: "PhotoFormatError" });
  await assert.rejects(readPhotoFile({ id: "b".repeat(64), jpeg: "AAAA" }));
  assert.deepEqual(photoUsage([{ deleted: true }, { payload: { blob: new Blob(["abc"]) } }]), { bytes: 3, count: 1 });
  checkCapacity({ bytes: photoLimits.total, count: photoLimits.count });
  assert.throws(() => checkCapacity({ bytes: photoLimits.total + 1, count: 1 }), { name: "PhotoLimitError" });
  assert.throws(() => checkCapacity({ bytes: 1, count: photoLimits.count + 1 }), { name: "PhotoLimitError" });
});

import { decodeBackup, encodeBackup, restoreBackup } from "../src/garden/journalBackup.js";
import { newSpecimen } from "../src/garden/records.js";
import { photoChanges } from "../src/garden/journalStore.js";

function fixture() {
  const specimens = ["ivy", "fern"].map(id => ({ ...newSpecimen("pothos"), id }));
  return { specimens, careSettings: [], schedules: [], careEvents: [],
    journal: [entry(), entry({ heightCm: 0.5 }, "fern")], journalPhotos: [] };
}

test("per-plant and full exports strip revisions, retain observations and accept legacy formats", async () => {
  const snapshot = fixture();
  const text = await encodeBackup(snapshot);
  assert.equal(JSON.parse(text).version, 3);
  assert.ok(!text.includes("revision"));
  assert.equal(await encodeBackup(await decodeBackup(text)), text);
  const one = await decodeBackup(await encodeBackup(snapshot, "ivy"));
  assert.equal(one.journal.length, 1);
  assert.equal(one.specimens.length, 1);
  assert.equal(one.journal[0].payload.specimenId, "ivy");
  snapshot.journal = [];
  assert.equal(JSON.parse(await encodeBackup(snapshot)).version, 1);
  snapshot.careSettings.push({ id: "ivy", payload: { specimenId: "ivy", growth: "", season: "", paused: true } });
  const legacy = await encodeBackup(snapshot);
  assert.equal(JSON.parse(legacy).version, 2);
  assert.equal((await decodeBackup(legacy)).careSettings[0].payload.paused, true);
});

test("reject incomplete, duplicate or foreign observations and orphan references before writing", async () => {
  const original = JSON.parse(await encodeBackup(fixture()));
  for (const change of [
    b => b.journal[0].payload.photoId = "a".repeat(64), b => b.journal[0].revision = 1,
    b => b.journal[0].payload.careEventId = "ivy:fake:1", b => b.journal[0].payload.specimenId = "fern",
    b => b.journal.push(b.journal[0]), b => b.specimens.pop(), b => b.version = 4, b => b.version = 2,
    b => delete b.journalPhotos, b => b.journalPhotos.push({ id: "a".repeat(64), url: "https://example.com" }),
  ]) {
    const broken = structuredClone(original);
    change(broken);
    await assert.rejects(decodeBackup(JSON.stringify(broken)));
  }
  let called = false;
  const invalid = await decodeBackup(JSON.stringify(original));
  invalid.journal[0].payload.note = "";
  await assert.rejects(restoreBackup({ updateCollections() { called = true; } }, invalid));
  assert.equal(called, false);
});

test("at the photo cap a replacement or a shared photo remains possible", () => {
  const photo = id => ({ id: id.toString(16).padStart(64, "0"), revision: 1,
    payload: { type: "image/jpeg", blob: new Blob(["test"], { type: "image/jpeg" }) } });
  const all = new Map(Array.from({ length: photoLimits.count }, (_, i) => [photo(i).id, photo(i)]));
  assert.deepEqual(photoChanges(all, [photo(0)]), []);
  assert.throws(() => photoChanges(all, [photo(200)]), { name: "PhotoLimitError" });
  assert.equal(photoChanges(all, [photo(200)], photo(0).id).length, 2);
});
