import assert from "node:assert/strict";
import test from "node:test";
import { readdirSync, readFileSync } from "node:fs";
import { plants, createPlantSearch } from "../src/data/plants.js";
import { languages } from "../src/i18n/languages.js";
import { plantChoice } from "../src/i18n/plantChoice.js";
import { plantTitle } from "../src/garden/careLabels.js";
import { plantLabel } from "../src/doctor/labels.js";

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
