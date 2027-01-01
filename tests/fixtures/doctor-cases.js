import { emptyAnswers } from "../../src/doctor/guidance.js";

export const indoor = { ...emptyAnswers(), setting: "indoor", pace: "steady" };
export const wilt = { ...indoor, symptoms: ["wilt"] };

// Each reviewed case maps to the evidence table in docs/floradoctor.md.
export const cases = [
  ["empty", emptyAnswers(), "insufficient", []],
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
