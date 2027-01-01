import assert from "node:assert/strict";
import test from "node:test";
import { readdirSync, readFileSync } from "node:fs";
import { plants, createPlantSearch } from "../src/data/plants.js";
import { languages } from "../src/i18n/languages.js";
import { plantChoice } from "../src/i18n/plantChoice.js";
import { plantTitle } from "../src/garden/careLabels.js";
import { plantLabel } from "../src/doctor/labels.js";
import { profiles } from "../src/data/discovery.js";
import { answerGuides } from "../src/data/answerGuides.js";

const catalogs = locale => new URL("../src/i18n/catalogs/" + locale + "/", import.meta.url);
const read = (locale, name) => JSON.parse(readFileSync(new URL(name, catalogs(locale)), "utf8"));
const slots = text => (text.match(/\{\w+\}/g) || []).sort();

test("every localized entry retains the source placeholders, including repeated slots", () => {
  for (const { code } of languages.filter(lang => lang.code !== "en")) {
    for (const filename of readdirSync(catalogs(code)).filter(name => name.endsWith(".json"))) {
      for (const [key, value] of Object.entries(read(code, filename))) {
        const label = code + "/" + filename + " " + key;
        assert.ok(value.trim() && value.trim() === value, label);
        assert.deepEqual(slots(value), slots(key), label);
      }
    }
  }
});

test("standalone plant choices are distinct in every catalogue language", () => {
  for (const { code } of languages) {
    const names = code === "en" ? {} : read(code, "names.json");
    const t = name => names[name] ?? name;
    const labels = plants.map(plant => plantChoice(t, plant));
    assert.equal(new Set(labels).size, plants.length, code);
    for (const plant of plants) {
      if (plants.some(other => other !== plant && t(other.name) === t(plant.name))) {
        assert.ok(plant.scientificName);
        assert.ok(plantChoice(t, plant).includes(plant.scientificName));
      } else assert.equal(plantChoice(t, plant), t(plant.name));
    }
  }
});

test("the shared French palm name keeps both results and distinguishes unnamed specimens", () => {
  const names = read("fr", "names.json");
  const t = name => names[name] ?? name;
  const palms = createPlantSearch(t)("Palmier bambou");
  for (const id of ["rhapis-excelsa", "chamaedorea-seifrizii"]) {
    const palm = palms.find(item => item.id === id);
    assert.ok(palm);
    const record = { payload: { catalogueId: id, nickname: "" } };
    const expected = "Palmier bambou (" + palm.scientificName + ")";
    assert.equal(plantTitle(t, record), expected);
    assert.equal(plantLabel(t, record), expected);
    record.payload.nickname = "Fenêtre";
    assert.equal(plantLabel(t, record), "Fenêtre");
  }
});

test("French giant taro metadata leads with the ingestion risk and distinguishes edible taro", () => {
  const { seoDescription } = plants.find(plant => plant.id === "alocasia-macrorrhizos");
  const text = read("fr", "profiles.json")[seoDescription];
  assert.match(text, /^L’alocasia géant est toxique en cas d’ingestion\. Ne le confondez pas avec le taro comestible\./);
  const source = new URL("../docs/catalogue-additions-50/translations/indoor-fr.json", import.meta.url);
  assert.equal(text, JSON.parse(readFileSync(source, "utf8")).profiles[seoDescription]);
});

test("French search descriptions identify the affected animals and qualify possible irritation", () => {
  const profiles = read("fr", "profiles.json");
  const description = id => profiles[plants.find(plant => plant.id === id).seoDescription];
  assert.match(description("artemisia-dracunculus"), /estragon français est toxique pour les chats et les chiens/);
  assert.match(description("arisaema-triphyllum"), /La sève et la pulpe des baies peuvent irriter la peau/);
});

test("each safety or edibility value has taxon-specific evidence and one status per animal", () => {
  for (const { plant, traits, evidence } of profiles) {
    for (const key of ["catSafety", "dogSafety", "humanToxicity", "edibility"]) {
      const values = traits[key] ?? [];
      if (key === "catSafety" || key === "dogSafety") assert.ok(values.length <= 1, plant.id);
      for (const value of values) {
        const cited = evidence[key]?.some(item =>
          item.taxon?.trim() && new URL(item.source).protocol === "https:" && item.values.includes(value));
        assert.ok(cited, [plant.id, key, value].join(" "));
      }
    }
  }
});

test("pet guidance in every locale calls for help on suspected ingestion before symptoms", () => {
  const section = answerGuides["/pet-safe-houseplants"].sections.find(item => item.text.includes("veterinarian"));
  assert.match(section.text, /may have eaten.*veterinarian immediately.*seems well/);
  assert.match(read("fr", "answers.json")[section.text], /a pu manger.*immédiatement un vétérinaire.*semble aller bien/);
  assert.match(read("zh-Hans", "answers.json")[section.text], /可能误食.*没有异常.*立即联系兽医/);
});
