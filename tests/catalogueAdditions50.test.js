import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { plants, getPlantBySlug, getRelatedPlants, searchPlants, labelFor, formatList } from "../src/data/plants.js";
import { buildSearchIndex, discover, facets, profiles, readSelections } from "../src/data/discovery.js";
import { loadGrowingGuides, getGrowingGuide } from "../src/data/guides/load.js";
import { getQuizRecommendations } from "../src/utils/plantQuiz.js";
import { cataloguePhoto, hasPlantPhoto } from "../src/utils/plantImages.js";
import { cutouts } from "../src/floraview/cutouts.js";
import { addComparisonPlantId, getComparisonRows, readComparisonPlantIds } from "../src/utils/comparison.js";
import { readSavedPlantIds, toggleSavedPlantId } from "../src/utils/savedPlants.js";

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const baseline = read("./fixtures/catalogue-before-50.json");
const prior = read("./fixtures/catalogue-250.json");
const latest = plants.filter(plant => !Object.hasOwn(prior, plant.id));
const additions = plants.filter(plant => !Object.hasOwn(baseline, plant.id));
const guides = await loadGrowingGuides();
const hash = value => createHash("sha256").update(JSON.stringify(value)).digest("hex");
const catalog = (locale, section) => read(`../src/i18n/catalogs/${locale}/${section}.json`);
const taxonKey = value => value?.toLowerCase().replace(/\s+/g, " ").trim();
const isBotanicalAlias = value => /^[A-Z][a-z]+ (?:[a-z][a-z.-]*|×)(?: [a-z][a-z.-]*)*$/.test(value);

// Assert the additional warnings and their exact sources, then compare the
// earlier fields with the original snapshots. Never rewrite the snapshots.
function historicalProfile(id) {
  const current = profiles.find(p => p.plant.id === id);
  if (id !== "tulip" && id !== "clivia-miniata") return current;
  const profile = structuredClone(current);
  const tulip = id === "tulip";
  const taxon = tulip ? "Tulipa" : "Clivia miniata";
  const source = "https://plants.ces.ncsu.edu/plants/" + (tulip ? "tulipa" : id) + "/";
  for (const key of tulip ? ["humanToxicity"] : ["catSafety", "dogSafety", "humanToxicity"]) {
    const values = key === "humanToxicity" ? ["Toxic to humans"] : ["Toxic"];
    if (tulip) values.push("Contact irritant");
    assert.deepEqual(profile.traits[key], values);
    assert.deepEqual(profile.evidence[key], [{ taxon, source, values }]);
    assert.deepEqual(profile.index[key], values.map(value => value.toLowerCase().replaceAll(" ", "-")));
    profile.index[key] = [tulip ? "contact-irritant" : "unknown"];
    if (tulip) {
      profile.traits[key] = ["Contact irritant"];
      profile.evidence[key][0].values = ["Contact irritant"];
    } else {
      delete profile.traits[key];
      delete profile.evidence[key];
    }
  }
  return profile;
}

test("catalogue additions preserve all previous records, discovery facts and care guides", () => {
  assert.equal(Object.keys(baseline).length, 200);
  assert.equal(plants.length, 310);
  assert.equal(additions.length, 110);
  assert.equal(plants.filter(plant => plant.type !== "technique").length, 304);
  assert.equal(Object.keys(prior).length, 250);
  assert.equal(latest.length, 60);
  for (const [id, expected] of Object.entries(prior)) {
    assert.equal(hash([historicalProfile(id), guides[id]]), expected, id + " at fc89634");
  }
  for (const [id, expected] of Object.entries(baseline)) {
    assert.equal(hash(plants.find(plant => plant.id === id)), expected.plant, id + " original plant");
    assert.equal(hash(historicalProfile(id)), expected.profile, id + " original discovery facts");
    assert.equal(hash(guides[id]), expected.guide, id + " original guide");
  }
  for (const field of ["id", "slug", "name"]) {
    assert.equal(new Set(plants.map(plant => plant[field].toLowerCase())).size, plants.length, field);
  }
  const oldTaxa = new Set(profiles.filter(profile => baseline[profile.plant.id]).map(profile => taxonKey(profile.taxon)));
  const newTaxa = new Set();
  for (const plant of additions) {
    assert.ok(!oldTaxa.has(taxonKey(plant.scientificName)), plant.id + " existing taxon");
    assert.ok(!newTaxa.has(taxonKey(plant.scientificName)), plant.id + " repeated taxon");
    newTaxa.add(taxonKey(plant.scientificName));
    for (const alias of plant.alternativeNames.filter(isBotanicalAlias)) {
      assert.ok(!oldTaxa.has(taxonKey(alias)), plant.id + " existing botanical synonym");
    }
  }
});

test("all additions have detailed, distinct, sourced planting and care content", async () => {
  for (const plant of additions) {
    assert.match(plant.id, /^[a-z]+(?:-[a-z]+)+$/);
    assert.equal(getPlantBySlug(plant.slug), plant);
    for (const field of ["name", "scientificName", "summary", "shortDescription", "seoTitle", "seoDescription", "category", "difficulty", "type"]) {
      assert.ok(typeof plant[field] === "string" && plant[field].trim(), plant.id + " " + field);
    }
    assert.ok(plant.shortDescription.length >= 150, plant.id + " substantive description");
    assert.ok(plant.alternativeNames.length && plant.climates.length, plant.id);
    const guide = await getGrowingGuide(plant);
    assert.deepEqual(guide, guides[plant.id]);
    assert.ok(guide.planting.length >= 4 && guide.care.length >= 8, plant.id + " complete steps");
    const instructions = [...guide.planting, ...guide.care].map(step => step.instruction);
    assert.equal(new Set(instructions).size, instructions.length, plant.id + " unique instructions");
    assert.ok(instructions.join(" ").split(/\s+/).length >= 250, plant.id + " detailed care");
    assert.ok(guide.references.length >= 1, plant.id + " references");
    const referenceUrls = new Set(guide.references.map(reference => reference.url));
    const { traits, evidence, taxon } = profiles.find(profile => profile.plant.id === plant.id);
    assert.equal(taxon, plant.scientificName);
    for (const key of ["sunlight", "water", "soil", "humidity", "maintenance", "placement", "habit", "foliage", "frost", "height", "width", "fertiliser", "pruning", "propagationDifficulty"]) {
      assert.ok(traits[key]?.length, plant.id + " " + key);
    }
    for (const [key, values] of Object.entries(traits)) {
      if (["category", "difficulty", "climate"].includes(key)) continue;
      assert.ok(evidence[key]?.length, plant.id + " evidence " + key);
      for (const record of evidence[key]) {
        assert.equal(new URL(record.source).protocol, "https:");
        assert.ok(referenceUrls.has(record.source), plant.id + " visible source for " + key);
      }
      if (facets[key]?.unit) {
        assert.equal(values.length, 2, plant.id + " range " + key);
        assert.ok(values.every(Number.isFinite) && values[0] <= values[1], plant.id + " range " + key);
      }
    }
    for (const reference of guide.references) assert.equal(new URL(reference.url).protocol, "https:");
  }
});

test("new names, aliases, descriptions, metadata, facts and every guide step are translated", () => {
  for (const locale of ["fr", "zh-Hans"]) {
    const names = catalog(locale, "names"), descriptions = catalog(locale, "profiles");
    const shared = { ...catalog(locale, "interface"), ...catalog(locale, "finder"), ...names, ...descriptions };
    for (const plant of additions) {
      const guide = catalog(locale, "guide-" + plant.id);
      const messages = { ...shared, ...guide };
      const texts = [plant.name, ...plant.alternativeNames.filter(name => !isBotanicalAlias(name)),
        plant.summary, plant.shortDescription, plant.seoTitle, plant.seoDescription,
        ...guides[plant.id].references.map(reference => reference.title),
        ...[...guides[plant.id].planting, ...guides[plant.id].care].flatMap(step => [step.title, step.instruction, step.note].filter(Boolean)),
        ...Object.entries(plant.cultivation.traits).filter(([key]) => !facets[key]?.unit).flatMap(([, values]) => values)];
      for (const source of texts) {
        const translated = messages[source];
        assert.ok(translated?.trim(), `${locale}: ${plant.id}: ${source}`);
        if (locale === "zh-Hans") assert.match(translated, /\p{Script=Han}/u, `${plant.id}: ${source}`);
        const slots = text => [...text.matchAll(/\{\w+\}/g)].map(match => match[0]).sort();
        assert.deepEqual(slots(translated), slots(source));
      }
      for (const key of ["summary", "shortDescription", "seoTitle", "seoDescription"]) {
        assert.notEqual(descriptions[plant[key]], plant[key], `${locale}: ${plant.id}: ${key}`);
      }
      const t = text => messages[text] ?? text;
      for (const query of [plant.name, plant.scientificName, names[plant.name], ...plant.alternativeNames]) {
        assert.ok(searchPlants(query, plants, t).some(found => found.id === plant.id), `${locale}: ${plant.id}: ${query}`);
      }
    }
  }
});

test("every applicable facet and numeric interval can find each new plant", () => {
  const index = buildSearchIndex();
  for (const plant of additions) {
    const profile = profiles.find(candidate => candidate.plant.id === plant.id);
    for (const [key, facet] of Object.entries(facets)) {
      if (facet.unit) {
        const range = profile.traits[key];
        if (!range) continue; // Unknown ranges must stay unknown instead of invented precision.
        const params = new URLSearchParams([[key + "Min", range[0]], [key + "Max", range[1]]]);
        assert.ok(discover(readSelections(params), plant.scientificName, index).results.includes(profile), plant.id + " " + key);
      } else {
        for (const value of profile.index[key]) {
          const selected = readSelections(new URLSearchParams([[key, value]]));
          assert.ok(discover(selected, plant.scientificName, index).results.includes(profile), plant.id + " " + key + ":" + value);
        }
      }
    }
    const recommendations = getQuizRecommendations({ category: plant.category, difficulty: plant.difficulty }, plants.length);
    assert.ok(recommendations.some(result => result.plant.id === plant.id), plant.id + " quiz");
    assert.ok(getRelatedPlants(plant).length && !getRelatedPlants(plant).includes(plant), plant.id + " related");
    for (const key of ["catSafety", "dogSafety"]) {
      const safe = discover(readSelections(new URLSearchParams([[key, "non-toxic"]])), plant.scientificName, index).results.includes(profile);
      assert.equal(safe, profile.traits[key]?.includes("Non-toxic") ?? false, plant.id + " confirmed safety only");
    }
  }
});

test("the previous 50 have photos, retain their original fallback paths and cannot expose unprovided FloraView assets or affiliate links", () => {
  const checklist = read("../docs/catalogue-additions-50/image-checklist.json");
  assert.equal(checklist.length, 50);
  for (const plant of additions.filter(p => prior[p.id])) {
    assert.equal(plant.image, `/images/catalogue/${plant.id}.jpg`);
    assert.equal(plant.imagePending, true);
    assert.equal(plant.shopUrl, "");
    assert.ok(!cutouts.some(asset => asset.id === plant.id), plant.id);
    assert.equal(hasPlantPhoto(plant), true);
    const item = checklist.find(entry => entry.id === plant.id);
    assert.equal(item.name, plant.name);
    assert.equal(item.filename, `public${plant.image}`);
  }
});

test("all new IDs survive saved-plant and comparison storage with sourced comparison values", () => {
  const previousWindow = globalThis.window, values = new Map();
  globalThis.window = { localStorage: { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) }, dispatchEvent: () => {} };
  try {
    for (const plant of additions) {
      toggleSavedPlantId(plant.id);
      addComparisonPlantId(plant.id);
      const rows = getComparisonRows([plant], { labelFor, formatList, t: value => value, locale: "en" });
      for (const key of ["scientificName", "sunlight", "water", "height", "width"]) {
        assert.ok(rows.find(row => row.key === key)?.values.every(value => value && value !== "Unknown"), plant.id + " " + key);
      }
    }
    assert.deepEqual(readSavedPlantIds(), additions.map(plant => plant.id));
    assert.deepEqual(readComparisonPlantIds(), additions.map(plant => plant.id));
  } finally {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  }
});

test("the seven collection groups have credited responsive WebPs and retain their optional JPEG paths", () => {
  const checklist = read("../docs/catalogue-300/image-checklist.json");
  assert.equal(checklist.length, 50);
  assert.deepEqual(new Set(checklist.map(row => row.id)), new Set(latest.filter(p => p.guideGroup.startsWith("collection-")).map(p => p.id)));
  const counts = {};
  for (const { group } of checklist) counts[group] = (counts[group] || 0) + 1;
  assert.deepEqual(counts, {
    Indoor: 10, Flowers: 10, Food: 8, Natives: 7, Succulents: 5, Trees: 5, Special: 5,
  });
  for (const { id, name, scientificName, filename, thumbnail, group } of checklist) {
    const plant = getPlantBySlug(id);
    assert.equal(plant.guideGroup, "collection-" + group.toLowerCase());
    assert.equal(name, plant.name);
    assert.equal(scientificName, plant.scientificName);
    const photo = cataloguePhoto(plant);
    assert.equal(filename, "public" + photo.src);
    assert.equal(thumbnail, "public" + photo.thumbnail);
    assert.equal(plant.image, "/images/catalogue/" + id + ".jpg");
    assert.equal(plant.imagePending, true);
    assert.equal(hasPlantPhoto(plant), true);
    assert.equal(plant.shopUrl, "");
    assert.ok(!cutouts.some(asset => asset.id === id));
    assert.equal(new Set(plant.relatedPlantIds).size, 3);
    assert.deepEqual(getRelatedPlants(plant).map(other => other.id), plant.relatedPlantIds);
    assert.ok(!plant.relatedPlantIds.includes(id));
  }
});

test("new identities and aliases are distinct across the full catalogue in each locale", () => {
  const key = s => s.normalize("NFD").toLowerCase().replace(/[^\p{L}]/gu, "");
  for (const locale of ["en", "fr", "zh-Hans"]) {
    const names = locale === "en" ? {} : catalog(locale, "names");
    const descriptions = locale === "en" ? {} : catalog(locale, "profiles");
    const t = s => names[s] ?? descriptions[s] ?? s;
    const index = buildSearchIndex(t);
    const owners = new Map();
    const fields = ["seoTitle", "seoDescription", "shortDescription"];
    for (const profile of profiles) {
      const { plant, taxon } = profile;
      for (const name of [plant.name, taxon, ...(plant.alternativeNames || [])].filter(Boolean)) {
        const label = t(name);
        const other = owners.get(key(label));
        if (!prior[plant.id] || (other && !prior[other])) {
          assert.ok(!other || other === plant.id, locale + " " + label + " shared with " + other);
          assert.ok(discover({}, label, index).results.includes(profile), locale + " " + label);
        }
        owners.set(key(label), plant.id);
      }
    }
    for (const field of fields) {
      const texts = plants.map(plant => t(plant[field])).filter(Boolean);
      for (const plant of latest) assert.equal(texts.filter(s => s === t(plant[field])).length, 1, locale + " " + plant.id + " " + field);
    }
    const instructions = latest.flatMap(plant => {
      const guide = guides[plant.id];
      const local = locale === "en" ? {} : catalog(locale, "guide-" + plant.id);
      return [...guide.planting, ...guide.care].map(step => local[step.instruction] ?? step.instruction);
    });
    assert.equal(instructions.length, 720);
    assert.equal(new Set(instructions).size, 720);
  }
});

test("combined filters, conflicting safety evidence and the default three quiz results", () => {
  const index = buildSearchIndex();
  const matches = (params, query) => discover(readSelections(new URLSearchParams(params)), query, index).results.map(p => p.plant.id);
  const pets = "catSafety=non-toxic&dogSafety=non-toxic";
  assert.deepEqual(matches(pets + "&placement=indoors&sunlight=bright-indirect-light", "Araucaria excelsa"), ["araucaria-heterophylla"]);
  assert.deepEqual(matches(pets, "Tropaeolum majus"), []);
  assert.deepEqual(matches(pets, "Sago Palm"), []);
  assert.deepEqual(matches("edibility=edible-tubers&placement=outdoors", "potato"), ["solanum-tuberosum"]);
  assert.deepEqual(matches("nativeRegion=oceania&flowerColour=red-burgundy&heightMax=1000", "Callistemon viminalis"), ["melaleuca-viminalis"]);
  const top = getQuizRecommendations({ category: "Edible Plants", climate: "subtropical", spot: "sun", difficulty: "hard" });
  for (const id of ["persea-americana", "mangifera-indica"]) assert.ok(top.some(result => result.plant.id === id));
});
