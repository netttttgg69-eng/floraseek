import { SAVED_PLANTS_KEY } from "../utils/savedPlants.js";
import { COMPARISON_KEY } from "../utils/comparison.js";
import { FLOWERBUCKS_STORAGE_KEY, isFlowerBuckV1 } from "../utils/flowerBucks.js";
import { languages, preferenceKey } from "../i18n/languages.js";

const ids = value => Array.isArray(value) && value.every(id => typeof id === "string");
const formats = [
  [SAVED_PLANTS_KEY, ids],
  [COMPARISON_KEY, ids],
  [FLOWERBUCKS_STORAGE_KEY, isFlowerBuckV1],
  [preferenceKey, code => languages.some(language => language.code === code)],
];

// Dry run only. Keep original strings, including duplicates and unresolved IDs.
// Never log this in-memory backup or include unrelated origin data.
export function inspectLegacy(readItem) {
  const originals = {};
  const issues = [];
  for (const [key, valid] of formats) {
    let raw;
    try {
      raw = readItem(key);
    } catch {
      issues.push({ key, reason: "unavailable" });
      continue;
    }
    if (raw === null) continue;
    originals[key] = raw;
    try {
      if (valid(key === preferenceKey ? raw : JSON.parse(raw))) continue;
    } catch { /* Preserve invalid JSON verbatim for recovery. */ }
    issues.push({ key, reason: "unrecognized" });
  }
  return { version: 1, originals, issues, ready: !issues.length };
}
