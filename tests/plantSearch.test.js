import assert from "node:assert/strict";
import test from "node:test";
import { createPlantSearch, plants } from "../src/data/plants.js";

test("the header builds one index on demand and keeps exact translated names first", () => {
  let calls = 0;
  const rose = plants.find(plant => plant.id === "rose");
  const search = createPlantSearch(value => {
    calls++;
    return value === rose.name ? "Rosier parfumé" : value;
  });
  assert.equal(search("  "), plants);
  assert.equal(calls, 0);
  assert.equal(search("rosier parfume")[0], rose);
  const indexed = calls;
  assert.ok(indexed > 0);
  assert.equal(search("Rose")[0], rose);
  assert.equal(search("Dracaena trifasciata")[0].id, "snake-plant");
  assert.equal(calls, indexed);
});
