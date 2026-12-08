import { loadGrowingGuides } from "../src/data/guides/load.js";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { plants, searchPlants, filterOptions } from "../src/data/plants.js";
import { blogCategories, getPublishedBlogPosts } from "../src/data/blogPosts.js";
import { buildSearchIndex, discover, facets, readSelections, sections } from "../src/data/discovery.js";
import { getQuizRecommendations, quizQuestions } from "../src/utils/plantQuiz.js";
import { estimateClimateForLocation, searchCities } from "../src/utils/openMeteo.js";
import {
  browserLanguage, cleanDocumentPath, initialLanguage, languages, localizedPath, preferredEntryPath, splitLanguage,
} from "../src/i18n/languages.js";

const growingGuides = await loadGrowingGuides();

const catalogDirectory = locale => new URL(`../src/i18n/catalogs/${locale}/`, import.meta.url);
const read = (section, locale = "zh-Hans") => JSON.parse(readFileSync(
  new URL(`${section}.json`, catalogDirectory(locale)), "utf8"
));
const names = read("names"), profiles = read("profiles"), ui = read("interface"), finder = read("finder");
const journal = read("journal");
const messages = { ...ui, ...names, ...profiles, ...finder, ...journal };
const translate = key => messages[key] ?? key;
const slots = text => [...text.matchAll(/\{\w+\}/g)].map(match => match[0]).sort();
const intentionalUntranslated = new Set(["Floraseek", "FloraView", "lincoln.zhang11@gmail.com"]);

function has(catalog, key) {
  if (typeof key !== "string" || !/\p{L}/u.test(key)) return;
  const value = catalog[key.trim()];
  assert.ok(value?.trim(), "Missing Simplified Chinese translation: " + key);
  if (!intentionalUntranslated.has(key.trim()) && /[A-Za-z]/.test(key.replace(/\{\w+\}/g, ""))) {
    assert.match(value, /\p{Script=Han}/u, "Untranslated Chinese content: " + key);
  }
}

test("Chinese catalogs cover the published French inventory and preserve every interpolation slot", () => {
  for (const filename of readdirSync(catalogDirectory("fr")).filter(name => name.endsWith(".json"))) {
    const section = filename.slice(0, -5);
    const source = read(section, "fr"), target = read(section);
    for (const key of Object.keys(source)) has(target, key);
    // Chinese can add translated reference labels that French intentionally leaves in English.
    for (const [key, value] of Object.entries(target)) {
      assert.ok(typeof value === "string" && value.trim(), `${filename}: ${key}`);
      assert.deepEqual(slots(value), slots(key), `${filename}: ${key}`);
    }
  }
});

test("all 200 Chinese catalogue profiles include names, descriptions, image labels and complete growing guides", () => {
  assert.equal(plants.length, 200);
  const draftNames = JSON.parse(readFileSync(new URL("../translations/drafts/zh-Hans/names.json", import.meta.url), "utf8"));
  for (const [name, translation] of Object.entries(draftNames)) {
    // The existing Marigold draft referred to T. erecta; this profile documents T. patula.
    if (name !== "Marigold") assert.equal(names[name], translation, "Reuse existing name: " + name);
  }
  assert.equal(names.Marigold, "孔雀草");
  for (const binomial of ["Aloe vera", "Monstera deliciosa"]) {
    const source = Object.keys(profiles).find(key => key.startsWith(binomial + " is "));
    assert.ok(profiles[source].includes(binomial), "Preserve scientific name: " + binomial);
  }
  for (const plant of plants) {
    has(names, plant.name);
    for (const text of [plant.summary, plant.shortDescription]) has(profiles, text);
    has(messages, plant.imageAlt || plant.name);
    const guide = read("guide-" + plant.id);
    for (const step of [...growingGuides[plant.id].planting, ...growingGuides[plant.id].care]) {
      for (const text of [step.title, step.instruction, step.note]) has(guide, text);
    }
    for (const reference of growingGuides[plant.id].references) has(ui, reference.title);
    if (plant.scientificName) {
      // Latin names remain a separate botanical identity, rather than a translated name key.
      assert.notEqual(names[plant.name], plant.scientificName);
    }
  }
});

test("Chinese covers published articles, image descriptions, categories and page metadata", () => {
  for (const post of getPublishedBlogPosts()) {
    for (const key of [post.title, post.description, post.coverImageAlt, post.category, ...post.topics]) has(messages, key);
    for (const block of post.content) {
      for (const key of [block.title, block.text, block.alt, block.caption, block.label, ...(block.items || [])]) has(messages, key);
      for (const child of block.children || []) has(messages, typeof child === "string" ? child : child.text);
    }
  }
  for (const category of blogCategories) has(ui, category);
  const pages = JSON.parse(readFileSync(new URL("../src/i18n/pages.json", import.meta.url), "utf8"));
  const pageMessages = { ...ui, ...read("site-info"), ...read("answers") };
  for (const [title, description] of Object.values(pages)) {
    has(pageMessages, title);
    has(pageMessages, description);
  }
  // Route-specific catalogs must not rename the shared navigation or published article titles.
  for (const key of ["Plant Finder", ...getPublishedBlogPosts().map(post => post.title)]) {
    if (Object.hasOwn(journal, key) && Object.hasOwn(ui, key)) assert.equal(journal[key], ui[key], key);
  }
});

test("Chinese names and traits remain searchable alongside English names and scientific synonyms", () => {
  for (const [query, id] of [
    ["虎尾兰", "snake-plant"], ["龟背竹", "monstera-deliciosa"], ["白网纹草", "fittonia-albivenis"],
    ["血叶兰", "ludisia-discolor"], ["snake plant", "snake-plant"],
    ["Sansevieria trifasciata", "snake-plant"], ["Hoya carnosa", "hoya-carnosa"],
  ]) {
    assert.ok(searchPlants(query, plants, translate).some(plant => plant.id === id), query);
  }
  const index = buildSearchIndex(translate);
  const search = (params = "", query = "") => discover(readSelections(new URLSearchParams(params)), query, index);
  const ids = result => result.results.map(profile => profile.plant.id);
  assert.deepEqual(ids(search("", "吊兰")), ["spider-plant"]);
  assert.deepEqual(ids(search("category=Succulents", "吊兰")), []);
  assert.ok(ids(search("placement=indoors", "明亮的散射光")).includes("spider-plant"));
  assert.deepEqual(ids(search("", "对猫无毒")), ids(search("catSafety=non-toxic")));
  assert.deepEqual(ids(search("", "狗狗有毒")), ids(search("dogSafety=toxic")));
  assert.deepEqual(ids(search("", "宠物友好")), ids(search("catSafety=non-toxic&dogSafety=non-toxic")));
  assert.deepEqual(ids(search("", "吊兰 对猫安全")), ["spider-plant"]);
  assert.deepEqual(ids(search("", "白掌 对猫安全")), []);
  assert.ok(!ids(search("", "宠物安全")).includes("cactus"), "Unknown safety must not become non-toxic");
  for (const section of sections) has(messages, section.label);
  for (const facet of Object.values(facets)) {
    for (const label of [facet.label, ...facet.options.map(option => option.label)]) has(messages, label);
  }
  for (const options of Object.values(filterOptions)) options.forEach(option => has(messages, option.label));
});

test("Chinese quiz translates every selectable answer and generated recommendation or care caution", () => {
  let combinations = [{}];
  for (const question of quizQuestions) {
    has(ui, question.title);
    question.options.forEach(option => has(ui, option.label));
    combinations = combinations.flatMap(answers => question.options.map(option => ({ ...answers, [question.id]: option.value })));
  }
  const generatedText = new Set();
  for (const answers of combinations) {
    for (const result of getQuizRecommendations(answers, plants.length)) {
      for (const reason of result.reasons) generatedText.add(reason);
      if (result.caution) generatedText.add(result.caution);
    }
  }
  assert.ok(generatedText.has("Check the pet toxicity details before choosing a spot."));
  assert.ok(generatedText.has("Its care level differs from your preference."));
  for (const text of generatedText) has(ui, text);
});

test("Simplified Chinese URLs round-trip while Spanish and Traditional Chinese remain unpublished", () => {
  assert.deepEqual(languages.map(language => language.code), ["en", "fr", "zh-Hans"]);
  assert.equal(languages.find(language => language.code === "zh-Hans").name, "简体中文");
  for (const path of ["/", "/finder", "/plants/peace-lily", "/find-my-plant", "/floraview", "/missing-page"]) {
    const url = localizedPath("zh-Hans", path);
    assert.equal(url, "/zh-hans" + path);
    assert.deepEqual(splitLanguage(url), { locale: "zh-Hans", path });
    assert.equal(initialLanguage(url), "zh-Hans");
    assert.equal(cleanDocumentPath(url.replace(/\/$/, "") + "/index.html"), url);
  }
  assert.deepEqual(splitLanguage("/zh-hans"), { locale: "zh-Hans", path: "/" });
  for (const tag of ["zh", "zh-CN", "zh-SG", "zh-Hans", "zh-Hans-CN"]) assert.equal(browserLanguage([tag]), "zh-Hans", tag);
  for (const tag of ["es", "es-ES", "zh-TW", "zh-HK", "zh-Hant"]) assert.equal(browserLanguage([tag]), "en", tag);
  assert.equal(browserLanguage(["not_a_language", "zh-CN"]), "zh-Hans");
  assert.equal(browserLanguage(["fr-CA", "zh-CN"]), "fr");
});

test("saved language is restored only on the bare homepage, preserving shared page language", () => {
  assert.equal(preferredEntryPath("/", "zh-Hans"), "/zh-hans/");
  assert.equal(preferredEntryPath("/", "fr"), "/fr/");
  assert.equal(preferredEntryPath("/", "en"), "/");
  for (const saved of [undefined, null, "es", "zh-Hant", "invalid"]) assert.equal(preferredEntryPath("/", saved), "/");
  for (const path of ["/finder", "/plants/peace-lily", "/fr/", "/fr/finder", "/zh-hans/", "/zh-hans/floraview"]) {
    for (const saved of ["en", "fr", "zh-Hans"]) assert.equal(preferredEntryPath(path, saved), path);
  }
  assert.equal(initialLanguage("/finder"), "en");
  assert.equal(initialLanguage("/fr/finder"), "fr");
});

test("city searches request Chinese geocoder names without changing English or French requests", async context => {
  const requested = [];
  context.mock.method(globalThis, "fetch", async url => {
    requested.push(new URL(url));
    return { ok: true, json: async () => ({ results: [{ id: 1, name: "上海", country: "中国", latitude: 31.2, longitude: 121.5 }] }) };
  });
  for (const language of ["zh-Hans", "en", "fr"]) {
    const result = await searchCities(" 上海 ", language);
    assert.equal(result[0].name, "上海");
    assert.equal(result[0].country, "中国");
  }
  assert.deepEqual(requested.map(url => url.searchParams.get("language")), ["zh", "en", "fr"]);
  assert.ok(requested.every(url => url.searchParams.get("name") === "上海"));
});

test("network, HTTP and malformed-response failures expose stable Chinese-translatable messages", async context => {
  const failures = [
    ["network", async () => { throw new TypeError("A browser-specific network failure"); }],
    ["HTTP", async () => ({ ok: false })],
    ["invalid JSON", async () => ({ ok: true, json: async () => { throw new SyntaxError("Unexpected token"); } })],
  ];
  for (const [name, fetch] of failures) {
    await context.test(name, async child => {
      child.mock.method(globalThis, "fetch", fetch);
      await assert.rejects(searchCities("北京", "zh-Hans"), { message: "City search failed. Please try again." });
      await assert.rejects(estimateClimateForLocation({ name: "北京", latitude: 39.9, longitude: 116.4 }), {
        message: "Historical climate lookup failed. Please try another city.",
      });
    });
  }
  for (const message of ["City search failed. Please try again.", "Historical climate lookup failed. Please try another city.", "Enter a city name first."]) has(ui, message);
  await assert.rejects(searchCities("   ", "zh-Hans"), { message: "Enter a city name first." });
});
