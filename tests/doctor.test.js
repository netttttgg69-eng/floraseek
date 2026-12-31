import assert from "node:assert/strict";
import test from "node:test";
import {
  assess, checkAnswers, emptyAnswers, messages, previewHost, sources, symptoms, context,
} from "../src/doctor/guidance.js";

import { checkObservation, observationBatch, standalone } from "../src/doctor/history.js";
import { newEntry } from "../src/garden/journal.js";

const indoor = { ...emptyAnswers(), setting: "indoor", pace: "steady" };
const wilt = { ...indoor, symptoms: ["wilt"] };

// Each reviewed case maps to the evidence table in docs/floradoctor.md.
const cases = [
  ["empty", {}, "insufficient", []],
  ["missing setting", { ...wilt, setting: "unknown", moisture: "dry" }, "insufficient", []],
  ["no supporting context", wilt, "insufficient", []],
  ["different setting", { ...wilt, setting: "other", moisture: "dry" }, "outside", []],
  ["moisture conflict overrides light", { symptoms: ["leggy"], moisture: "mixed", light: "dim" }, "conflict", []],
  ["rapid decline overrides matching evidence", { ...wilt, pace: "rapid", moisture: "wet" }, "rapid", []],
  ["unsupported symptom", { symptoms: ["other", "tips"], crust: true }, "unmatched", []],
  ["no match", { ...wilt, moisture: "usual" }, "unmatched", []],
  ["wilting in dry mix", { ...wilt, moisture: "dry" }, "possible", ["dry"]],
  ["wilting in wet mix", { ...wilt, moisture: "wet" }, "possible", ["wet"]],
  ["elongation", { symptoms: ["leggy"], light: "dim" }, "possible", ["dim"]],
  ["bleaching", { symptoms: ["pale"], light: "direct" }, "possible", ["sun"]],
  ["tips with deposits", { symptoms: ["tips"], crust: true }, "possible", ["salts"]],
  ["ambiguous yellowing", { symptoms: ["yellow"], light: "dim", moisture: "wet" }, "ambiguous", ["wet", "dim"]],
];

test("reviewed indoor plant fixtures show supported clues or abstain and always offer escalation", () => {
  for (const [label, input, code, ids] of cases) {
    const result = assess({ ...indoor, ...input }, true);
    assert.equal(result.code, code, label);
    assert.deepEqual(result.matches.map(rule => rule.id), ids, label);
    assert.ok(result.escalation.includes("horticulturist"));
    assert.ok(result.summary);
    for (const rule of result.matches) {
      assert.ok(rule.evidence.length >= 2 && rule.explanation && rule.next);
      assert.match(sources[rule.source].url, /^https:\/\/(www\.)?extension\.(umd|umn)\.edu\//);
    }
  }
});

test("malformed answers are rejected and public guidance stays closed by default", () => {
  const answers = { ...wilt, moisture: "dry" };
  for (const changes of [{ symptoms: ["wilt", "wilt"] }, { symptoms: ["toString"] },
    { moisture: [] }, { notes: "PrivateNote" }, { crust: 1 }, { setting: "other place" }, { pace: null }]) {
    assert.throws(() => checkAnswers({ ...answers, ...changes }));
  }
  for (const host of ["floraseek.org", "localhost.invalid", "example.org", ""]) assert.equal(previewHost(host), false);
  assert.equal(previewHost("127.0.0.1"), true);
  assert.equal(assess(answers).code, "review");
  assert.deepEqual(assess(answers, false).matches, []);
});

test("all structured inputs respect scope, conflicting evidence and rapid changes", () => {
  const signs = Object.keys(symptoms);
  const choices = id => ["unknown", ...Object.keys(context[id].options)];
  const outcomes = new Set();
  for (let mask = 0; mask < 2 ** signs.length; mask++) {
    const selected = signs.filter((_, index) => mask & (1 << index));
    for (const setting of choices("setting")) for (const moisture of choices("moisture")) {
      for (const light of choices("light")) for (const pace of choices("pace")) for (const crust of [true, false]) {
        const result = assess({ symptoms: selected, setting, moisture, light, pace, crust }, true);
        outcomes.add(result.code);
        if (pace === "rapid") assert.equal(result.code, "rapid");
        if (pace === "rapid" || setting !== "indoor" || moisture === "mixed" || selected.includes("other")) {
          assert.equal(result.matches.length, 0);
        }
        assert.ok(result.escalation && result.summary);
      }
    }
  }
  assert.deepEqual(outcomes, new Set(Object.keys(messages).filter(id => id !== "review")));
});

const input = {
  day: "2024-02-29", answers: wilt, note: "PrivateNote",
  photo: new Blob(["local"], { type: "image/jpeg" }),
};

test("history is independent of diagnoses and optional media is kept only on explicit request", () => {
  const batch = observationBatch(input);
  assert.deepEqual(batch.guards, []);
  const [row] = batch.changes;
  assert.equal(row.kind, "doctor");
  assert.equal(row.expectedRevision, 0);
  assert.equal(row.payload.specimenId, standalone);
  assert.equal(row.payload.photo, null);
  assert.equal(observationBatch({ ...input, keep: true }).changes[0].payload.photo, input.photo);
  for (const changes of [{ version: 2 }, { note: "a".repeat(1201) }, { day: "2024-02-30" },
    { photo: "https://private.invalid" }, { journalRevision: 1 }, { cause: "anything" }, { specimenId: "" }]) {
    assert.throws(() => checkObservation({ ...row, payload: { ...row.payload, ...changes } }));
  }
});

test("a journal reference requires an exact parent and revision and never copies private content", () => {
  const specimen = { id: "plant", revision: 3 };
  const journal = { ...newEntry("plant", input.day), revision: 4 };
  journal.payload.note = "PrivateJournal";
  const batch = observationBatch({ ...input, specimen, journal });
  assert.deepEqual(batch.guards, [
    { kind: "specimens", id: "plant", expectedRevision: 3 },
    { kind: "journal", id: journal.id, expectedRevision: 4 },
  ]);
  assert.equal(batch.changes.length, 1);
  assert.equal(batch.changes[0].payload.journalId, journal.id);
  assert.equal(JSON.stringify(batch).includes("PrivateJournal"), false);
  assert.throws(() => observationBatch({ ...input, journal }));
  assert.throws(() => observationBatch({ ...input, journal, specimen: { ...specimen, id: "other" } }));
  assert.throws(() => observationBatch({ ...input, journal: { ...journal, revision: 0 }, specimen }));
});

test("FloraDoctor controls, source links and uncertainty are available in both translated locales", async () => {
  const { readFile, readdir } = await import("node:fs/promises");
  const keys = new Set();
  for (const file of await readdir("src/doctor")) {
    if (!/\.jsx?$/.test(file)) continue;
    const source = await readFile("src/doctor/" + file, "utf8");
    for (const [, key] of source.matchAll(/"([A-Z][^"\n]*)"/g)) if (key !== "VersionError") keys.add(key);
  }
  for (const lang of ["fr", "zh-Hans"]) {
    const dictionary = {};
    for (const section of ["interface", "site-info", "garden", "doctor"]) {
      Object.assign(dictionary, JSON.parse(await readFile("src/i18n/catalogs/" + lang + "/" + section + ".json")));
    }
    const slots = value => (value.match(/\{\w+\}/g) ?? []).sort();
    for (const key of keys) {
      assert.ok(dictionary[key]?.trim(), lang + " " + key);
      assert.notEqual(dictionary[key], key);
      assert.deepEqual(slots(key), slots(dictionary[key]));
    }
    for (const value of Object.values(messages)) {
      assert.match(dictionary[value], lang === "fr" ? /ne |pas |autres|insuffisantes|contredisent|révision|d’autres/i : /无法|不足|不|审核/);
    }
  }
});
