import assert from "node:assert/strict";
import test from "node:test";
import { profiles } from "../src/data/discovery.js";
import { getQuizRecommendations } from "../src/utils/plantQuiz.js";

test("an indoor low-light answer requires documented placement and light, regardless of local climate", () => {
  const answers = { spot: "dim", category: "Houseplants", difficulty: "easy" };
  const results = getQuizRecommendations({ ...answers, climate: "desert" }, 200);
  assert.deepEqual(results, getQuizRecommendations({ ...answers, climate: "tropical" }, 200));
  assert.ok(results.some(({ plant }) => plant.id === "rhapis-excelsa"));
  for (const { plant, reasons } of results) {
    const { traits } = profiles.find(profile => profile.plant.id === plant.id);
    assert.ok(traits.sunlight.includes("Low indoor light") && traits.placement.includes("Indoors"));
    assert.ok(reasons.includes("Tolerates lower indoor light"));
  }
});

test("outdoor recommendations require the chosen climate and techniques need an explicit preference", () => {
  const matches = getQuizRecommendations({ spot: "sun", climate: "temperate" }, 200);
  assert.ok(matches.length);
  assert.ok(matches.every(({ plant }) => plant.climates.includes("temperate") && plant.type !== "technique"));
  assert.deepEqual(getQuizRecommendations({ spot: "sun", category: "Techniques" }), []);
  assert.ok(getQuizRecommendations({ category: "Techniques" }).every(({ plant }) => plant.type === "technique"));
});
