import assert from "node:assert/strict";
import test from "node:test";
import {
  assess, checkAnswers, emptyAnswers, messages, previewHost, sources, symptoms, context,
} from "../src/doctor/guidance.js";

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
