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
