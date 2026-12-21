import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { answerGuides, standaloneAnswerPaths } from "../src/data/answerGuides.js";
import { getPlantBySlug } from "../src/data/plants.js";
import { petsById } from "../src/data/discoveryPets.js";
import { buildSearchIndex, discover, readSelections } from "../src/data/discovery.js";

test("new editorial catalogs preserve established translations for shared labels", () => {
  for (const locale of ["fr", "zh-Hans"]) {
    const read = section => JSON.parse(readFileSync(new URL(`../src/i18n/catalogs/${locale}/${section}.json`, import.meta.url)));
    const existing = Object.assign({}, ...["interface", "names", "profiles", "finder", "journal"].map(read));
    for (const section of ["answers", "site-info"]) {
      for (const [key, value] of Object.entries(read(section))) {
        if (Object.hasOwn(existing, key)) assert.equal(value, existing[key], `${locale}/${section}: ${key}`);
      }
    }
  }
});

test("pet recommendations match sourced species records and their linked Finder filter", () => {
  const guide = answerGuides["/pet-safe-houseplants"];
  const filter = guide.links.find(link => link.to.startsWith("/finder?"));
  const selections = readSelections(new URLSearchParams(filter.to.split("?")[1]));
  const results = discover(selections, "", buildSearchIndex(value => value)).results;
  for (const row of guide.table.rows) {
    const plant = getPlantBySlug(row.slug);
    const record = petsById[plant.id];
    assert.equal(record.taxon, row.taxon);
    assert.deepEqual(record.traits.catSafety, ["Non-toxic"]);
    assert.deepEqual(record.traits.dogSafety, ["Non-toxic"]);
    assert.ok(row.sources.some(source => source.href === record.source));
    assert.ok(results.some(profile => profile.plant.id === plant.id), row.slug);
  }
});

test("every visible answer and source label has French and Simplified Chinese translations", () => {
  const strings = new Set(["Plant", "Sources for this recommendation"]);
  function walk(value, key) {
    if (typeof value === "string" && !["href", "to", "slug", "taxon", "updatedAt"].includes(key)) strings.add(value);
    else if (value && typeof value === "object") for (const [childKey, child] of Object.entries(value)) walk(child, childKey);
  }
  for (const guide of Object.values(answerGuides)) walk(guide);
  for (const locale of ["fr", "zh-Hans"]) {
    const catalog = JSON.parse(readFileSync(new URL(`../src/i18n/catalogs/${locale}/answers.json`, import.meta.url)));
    for (const text of strings) {
      assert.ok(catalog[text]?.trim(), `${locale}: ${text}`);
      if (locale === "zh-Hans") assert.match(catalog[text], /\p{Script=Han}/u, text);
    }
  }
  for (const path of standaloneAnswerPaths) {
    assert.ok(answerGuides[path].title && answerGuides[path].description, path);
  }
});

test("comparison tables link real catalogue profiles with species and source evidence", () => {
  for (const [path, guide] of Object.entries(answerGuides)) {
    for (const row of guide.table?.rows || []) {
      assert.ok(getPlantBySlug(row.slug), `${path}: ${row.slug}`);
      assert.ok(row.taxon && row.sources.length);
      assert.equal(row.cells.length, guide.table.columns.length);
      for (const source of row.sources) assert.equal(new URL(source.href).protocol, "https:");
    }
  }
});

test("indoor and beginner guides open Finder with working light and difficulty filters", () => {
  const index = buildSearchIndex(value => value);
  for (const [path, light, expected, easy] of [
    ["/best-indoor-plants", "Bright indirect light", ["pothos", "streptocarpus-ionanthus"], false],
    ["/blog/7-easy-houseplants-for-beginners", "Low indoor light", ["snake-plant"], true],
  ]) {
    const link = answerGuides[path].links.find(({ to }) => to.includes("sunlight="));
    const filters = readSelections(new URLSearchParams(link.to.split("?")[1]));
    const { results } = discover(filters, "", index);
    for (const slug of expected) assert.ok(results.some(({ plant }) => plant.slug === slug), slug);
    for (const { traits } of results) {
      assert.ok(traits.placement.includes("Indoors"), path);
      assert.ok(traits.sunlight.includes(light), path);
      if (easy) assert.ok(traits.difficulty.includes("easy"), path);
    }
  }
});

test("the low-light Finder includes every featured species and keeps the pet filter separate", () => {
  const guide = answerGuides["/low-light-houseplants"];
  const index = buildSearchIndex(value => value);
  const find = link => discover(readSelections(new URL(link.to, "https://www.floraseek.org").searchParams), "", index).results;
  const indoor = find(guide.links.find(({ to }) => to.startsWith("/finder?") && !to.includes("catSafety")));
  for (const { slug } of guide.table.rows) assert.ok(indoor.some(p => p.plant.slug === slug), slug);
  for (const { traits } of indoor) {
    assert.ok(traits.placement.includes("Indoors") && traits.sunlight.includes("Low indoor light"));
  }
  const zz = indoor.find(p => p.plant.slug === "zz-plant");
  assert.ok(zz.evidence.sunlight.some(record => record.source === "https://ask.ifas.ufl.edu/publication/EP480"
    && record.values.includes("Low indoor light")));
  const petMatches = find(guide.links.find(({ to }) => to.includes("catSafety")));
  assert.ok(petMatches.some(p => p.plant.slug === "parlor-palm"));
  assert.ok(!petMatches.some(p => p.plant.slug === "zz-plant"));
});
