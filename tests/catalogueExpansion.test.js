import { loadGrowingGuides } from "../src/data/guides/load.js";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { plants, getPlantBySlug, getRelatedPlants, searchPlants, filterPlants, labelFor, formatList } from "../src/data/plants.js";
import { profiles, buildSearchIndex, discover, readSelections } from "../src/data/discovery.js";
import { getQuizRecommendations, quizQuestions } from "../src/utils/plantQuiz.js";
import { cutouts } from "../src/floraview/cutouts.js";
import { getComparisonRows, addComparisonPlantId, readComparisonPlantIds, removeComparisonPlantId } from "../src/utils/comparison.js";
import { toggleSavedPlantId, readSavedPlantIds } from "../src/utils/savedPlants.js";
import { indoorPicks, lowMaintenancePicks } from "../src/data/recommendations.js";

const growingGuides = await loadGrowingGuides();

const baseline = JSON.parse(readFileSync(new URL("./fixtures/original-catalogue.json", import.meta.url)));
const previousCatalogue = JSON.parse(readFileSync(new URL("./fixtures/catalogue-before-50.json", import.meta.url)));
// Keep the original expansion's checks scoped to its 60 source-reviewed taxa.
// catalogueAdditions50.test.js independently audits the next 50 and the full baseline.
const additions = plants.filter(plant => !Object.hasOwn(baseline, plant.id) && Object.hasOwn(previousCatalogue, plant.id));
const readCatalog = (locale, section) => JSON.parse(readFileSync(new URL(`../src/i18n/catalogs/${locale}/${section}.json`, import.meta.url)));

test("250 unique catalogue entries preserve the original 140 profiles and previous 60 additions", () => {
  assert.equal(plants.length, 250);
  assert.equal(additions.length, 60);
  assert.equal(plants.filter(plant => plant.type === "technique").length, 6);
  for (const key of ["id", "slug", "name"]) assert.equal(new Set(plants.map(plant => plant[key].toLowerCase())).size, plants.length, key);
  for (const [id, hash] of Object.entries(baseline)) {
    assert.equal(createHash("sha256").update(JSON.stringify(plants.find(plant => plant.id === id))).digest("hex"), hash, id);
  }
  const oldTaxa = new Set(profiles.filter(p => baseline[p.plant.id]).map(p => p.taxon?.toLowerCase()));
  assert.equal(new Set(additions.map(p => p.scientificName.toLowerCase())).size, 60);
  for (const plant of additions) assert.ok(!oldTaxa.has(plant.scientificName.toLowerCase()), plant.id);
});

test("every addition has a substantive referenced profile, structured traits and a safe image contract", () => {
  for (const plant of additions) {
    for (const field of ["name", "scientificName", "summary", "shortDescription", "seoTitle", "seoDescription", "category", "difficulty", "type"])
      assert.ok(typeof plant[field] === "string" && plant[field].trim(), `${plant.id}: ${field}`);
    assert.ok(plant.shortDescription.length >= 150, plant.id + " description");
    assert.ok(plant.alternativeNames.length && plant.climates.length, plant.id);
    assert.equal(getPlantBySlug(plant.slug), plant);
    assert.equal(plant.image, `/images/catalogue/${plant.id}.jpg`);
    assert.equal(plant.imagePending, true);
    assert.equal(plant.shopUrl, "", "Do not invent affiliate destinations");
    assert.ok(!cutouts.some(asset => asset.id === plant.id), plant.id + " lacks a transparent cutout");
    assert.ok(growingGuides[plant.id].planting.length >= 4, plant.id + " planting");
    assert.ok(growingGuides[plant.id].care.length >= 8, plant.id + " care");
    const instructions = [...growingGuides[plant.id].planting, ...growingGuides[plant.id].care].map(step => step.instruction);
    assert.equal(new Set(instructions).size, instructions.length, plant.id);
    const guideText = [...growingGuides[plant.id].planting, ...growingGuides[plant.id].care]
      .flatMap(step => [step.instruction, step.note].filter(Boolean)).join(" ");
    assert.ok(guideText.split(/\s+/).length >= 250, plant.id + " care detail");
    const profile = profiles.find(p => p.plant.id === plant.id);
    for (const key of ["sunlight", "water", "soil", "humidity", "temperature", "maintenance", "speed", "placement", "habit", "foliage", "frost"])
      assert.ok(profile.traits[key]?.length, `${plant.id}: ${key}`);
    for (const key of ["height", "width"]) {
      // NParks, RHS and CSIRO describe this variable epiphyte without a defensible
      // mature species interval. Unknown must not inherit a dwarf cultivar's size.
      if (plant.id === "dischidia-nummularia") assert.equal(profile.traits[key], undefined);
      else assert.ok(profile.traits[key]?.length, `${plant.id}: ${key}`);
    }
    assert.ok(growingGuides[plant.id].references.length >= 1);
    for (const reference of growingGuides[plant.id].references) assert.equal(new URL(reference.url).protocol, "https:");
  }
});

test("all three languages expose new names, scientific identities, descriptions, guides and SEO", () => {
  for (const locale of ["fr", "zh-Hans"]) {
    const names = readCatalog(locale, "names"), descriptions = readCatalog(locale, "profiles");
    const t = key => names[key] ?? descriptions[key] ?? key;
    for (const plant of additions) {
      assert.ok(names[plant.name], `${locale}: ${plant.name}`);
      for (const field of ["summary", "shortDescription", "seoTitle", "seoDescription"]) {
        const value = descriptions[plant[field]];
        assert.ok(value?.trim() && value !== plant[field], `${locale}: ${plant.id} ${field}`);
        if (locale === "zh-Hans") assert.match(value, /\p{Script=Han}/u);
      }
      const guide = readCatalog(locale, "guide-" + plant.id);
      for (const step of [...growingGuides[plant.id].planting, ...growingGuides[plant.id].care]) {
        for (const text of [step.title, step.instruction, step.note].filter(Boolean)) assert.ok(guide[text], `${locale}: ${plant.id}: ${text}`);
      }
      for (const query of [plant.name, plant.scientificName, names[plant.name], ...plant.alternativeNames])
        assert.ok(searchPlants(query, plants, t).some(found => found.id === plant.id), `${locale}: ${query}`);
    }
  }
});

test("advanced filters, related suggestions and quiz scoring include the additions", () => {
  const index = buildSearchIndex();
  for (const plant of additions) {
    const profile = profiles.find(p => p.plant.id === plant.id);
    assert.ok(filterPlants({category: plant.category, difficulty: plant.difficulty}).includes(plant));
    for (const key of ["sunlight", "placement", "water", "soil", "maintenance", "catSafety", "dogSafety"]) {
      for (const value of profile.index[key]) {
        const selected = readSelections(new URLSearchParams([[key, value]]));
        assert.ok(discover(selected, plant.scientificName, index).results.some(p => p.plant.id === plant.id), plant.id + key);
      }
    }
    assert.ok(getQuizRecommendations({ category: plant.category, difficulty: plant.difficulty }, plants.length).some(result => result.plant.id === plant.id), plant.id);
    assert.ok(getRelatedPlants(plant).length && !getRelatedPlants(plant).includes(plant));
    assert.ok(getRelatedPlants(plant).every(other => other.category === plant.category), plant.id + " related category");
  }
  let combinations = [{}];
  for (const q of quizQuestions) combinations = combinations.flatMap(answers => q.options.map(option => ({...answers, [q.id]: option.value})));
  const topIds = new Set(combinations.flatMap(answers => getQuizRecommendations(answers).map(result => result.plant.id)));
  assert.ok(additions.filter(plant => topIds.has(plant.id)).length >= 10, "New entries must appear among actual top-three results");
  for (const picks of [indoorPicks, lowMaintenancePicks]) assert.ok(picks.some(pick => additions.some(plant => plant.slug === pick.slug)));
});

test("new IDs persist in saved lists and comparisons with translated numeric and care values", () => {
  const values = new Map();
  const previousWindow = globalThis.window;
  globalThis.window = { localStorage: { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) }, dispatchEvent: () => {} };
  try {
    for (const plant of additions) { toggleSavedPlantId(plant.id); addComparisonPlantId(plant.id); }
    assert.deepEqual(readSavedPlantIds(), additions.map(plant => plant.id));
    assert.deepEqual(readComparisonPlantIds(), additions.map(plant => plant.id));
    toggleSavedPlantId(additions[0].id); removeComparisonPlantId(additions[0].id);
    assert.equal(readSavedPlantIds().length, 59);
    assert.equal(readComparisonPlantIds().length, 59);
    const rows = getComparisonRows(additions.slice(0, 2), {labelFor, formatList, t: value => value, locale: "en"});
    for (const key of ["scientificName", "sunlight", "water", "height", "width", "temperature"]) assert.ok(rows.some(row => row.key === key), key);
    assert.ok(rows.find(row => row.key === "height").values.every(value => value.endsWith(" cm")));
    const mixed = getComparisonRows([getPlantBySlug("peace-lily"), getPlantBySlug("pachira-aquatica")], {
      labelFor, formatList, t: value => value, locale: "en", profileFor: id => profiles.find(profile => profile.plant.id === id),
    });
    assert.deepEqual(mixed.find(row => row.key === "catSafety").values, ["Toxic", "Non-toxic"]);
    assert.equal(mixed.find(row => row.key === "scientificName").values[0], "Spathiphyllum");
    assert.ok(mixed.find(row => row.key === "sunlight").values.every(value => value !== "Unknown"));
  } finally {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  }
});
