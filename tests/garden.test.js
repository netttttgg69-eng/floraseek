import test from "node:test";
import assert from "node:assert/strict";
import { exportGarden, newSpecimen, parseGarden, readGarden, restoreGarden, saveSpecimen, validDate } from "../src/garden/records.js";
import { nextRecord } from "../src/storage/companion.js";

test("two plants of one species keep separate identities, revisions and archives", async () => {
  const entries = new Map();
  const db = {
    snapshotMany: () => ({ specimens: [...entries.values()], careSettings: [], schedules: [] }),
    commit(change) {
      assert.equal(change.kind, "specimens");
      const row = nextRecord(entries.get(change.id), change);
      entries.set(row.id, row);
      return row;
    },
  };
  const one = saveSpecimen(db, newSpecimen("pothos"));
  const two = saveSpecimen(db, newSpecimen("pothos"));
  assert.notEqual(one.id, two.id);
  const archived = saveSpecimen(db, { ...one, payload: { ...one.payload, archived: true } });
  assert.equal(archived.revision, 2);
  assert.throws(() => saveSpecimen(db, one), { name: "VersionError" });
  assert.equal((await readGarden(db)).records.filter(item => !item.payload.archived)[0].id, two.id);
  saveSpecimen(db, { ...archived, payload: one.payload });
  assert.equal((await readGarden(db)).records.filter(item => !item.payload.archived).length, 2);
});

test("acquisition dates are real calendar days independent of time zone", () => {
  for (const date of ["", "2000-02-29", "2024-12-31"]) assert.ok(validDate(date));
  for (const date of ["2025-02-29", "2024-04-31", "0000-12-12", "2024-1-01", "today", null, 0]) {
    assert.equal(validDate(date), false);
  }
});

test("a v1 backup round-trips unknown species, archive status and multilingual notes without local revisions", () => {
  const row = newSpecimen("not-in-this-catalogue");
  Object.assign(row.payload, { nickname: "竹", location: "Fenêtre", acquiredOn: "2024-02-29", notes: "A\n<B>", archived: true });
  const text = exportGarden({ specimens: [{ ...row, revision: 45, updatedAt: 123 }] });
  assert.deepEqual(parseGarden(text), { specimens: [{ id: row.id, payload: row.payload }] });
  assert.equal(exportGarden(parseGarden(text)), text);
  assert.equal(text.includes("revision"), false);
  assert.deepEqual(parseGarden(exportGarden({ specimens: [] })), { specimens: [] });
});

test("reject invalid backups as a whole before writing, including duplicate IDs and future versions", () => {
  const source = JSON.parse(exportGarden({ specimens: [newSpecimen("fern"), newSpecimen("fern")] }));
  assert.throws(() => parseGarden("{"));
  for (const mutate of [
    b => b.version++, b => b.format = "other", b => b.future = true,
    b => b.specimens[1].id = b.specimens[0].id, b => b.specimens[1].revision = 9,
    b => b.specimens[1].payload.notes = "n".repeat(4001),
    b => b.specimens[1].payload.nickname = null,
    b => b.specimens[1].payload.archived = 1,
    b => b.specimens[1].payload.acquiredOn = "1900-02-29",
    b => b.specimens[1].payload.catalogueId = "../../untrusted",
    b => b.specimens[1].payload.gardenId = "foreign",
  ]) {
    const copy = structuredClone(source);
    mutate(copy);
    assert.throws(() => parseGarden(JSON.stringify(copy)), TypeError);
  }
  let called = false;
  assert.throws(() => restoreGarden({ insertMissing() { called = true; } }, { specimens: [...source.specimens, {}] }));
  assert.equal(called, false);
});

test("garden translations cover all controls and preserve interpolation slots", async () => {
  const { readFile } = await import("node:fs/promises");
  const read = path => readFile(new URL("../src/" + path, import.meta.url), "utf8");
  const sources = await Promise.all(["GardenRoute", "Workspace", "SpecimenEditor", "BackupDialog", "AddToGarden", "CareQueue", "CareDialog", "CareForms", "JournalDialog", "JournalEntry"]
    .map(name => read("garden/" + name + ".jsx")));
  sources.push(await read("garden/careLabels.js"));
  const { profiles } = await import("../src/data/discovery.js");
  const slots = text => [...text.matchAll(/\{\w+\}/g)].map(match => match[0]).sort();
  for (const locale of ["fr", "zh-Hans"]) {
    const catalog = JSON.parse(await read("i18n/catalogs/" + locale + "/garden.json"));
    const common = JSON.parse(await read("i18n/catalogs/" + locale + "/site-info.json"));
    const translated = { ...common, ...catalog };
    const finder = JSON.parse(await read("i18n/catalogs/" + locale + "/finder.json"));
    for (const profile of profiles) {
      for (const key of ["water", "wateringFrequency", "fertiliser", "maintenance"]) {
        for (const value of profile.traits[key] ?? []) assert.ok(finder[value], locale + " " + value);
      }
    }
    for (const [key, value] of Object.entries(catalog)) {
      assert.ok(value.trim());
      assert.deepEqual(slots(value), slots(key), locale + " " + key);
    }
    for (const source of sources) {
      for (const [, key] of source.matchAll(/"((?:[A-Z]|\{check\})[^"\n]*)"/g)) {
        if (!["UTC", "VersionError", "PhotoLimitError", "MissingPhotoError", "PhotoSizeError", "PhotoContextError", "QuotaExceededError"].includes(key)) assert.ok(translated[key], locale + " " + key);
      }
    }
  }
});
