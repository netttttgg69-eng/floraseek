import test from "node:test";
import assert from "node:assert/strict";
import { createListStore } from "../src/storage/listStore.js";
import { PREFERENCE_ERROR } from "../src/storage/preferences.js";
import { SAVED_PLANTS_KEY, SAVED_PLANTS_EVENT, readSavedPlantIds, toggleSavedPlantId } from "../src/utils/savedPlants.js";
import { COMPARISON_KEY, addComparisonPlantId, clearComparisonPlantIds } from "../src/utils/comparison.js";
import {
  FLOWERBUCKS_STORAGE_KEY, claimAvailableDailyFlowerBuckReward, recordActiveFlowerBuckTime,
  readFlowerBuckState, unlockFlowerBuckTheme,
} from "../src/utils/flowerBucks.js";
import { estimateClimateForLocation } from "../src/utils/openMeteo.js";

function browser(t, entries = {}) {
  const values = new Map(Object.entries(entries));
  const target = new EventTarget();
  target.localStorage = {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
  globalThis.window = target;
  t.after(() => { delete globalThis.window; });
  return values;
}

test("storage denial keeps the app usable and reports unsuccessful manual changes", t => {
  browser(t);
  Object.defineProperty(window, "localStorage", { get() { throw new Error("blocked"); } });
  let errors = 0;
  window.addEventListener(PREFERENCE_ERROR, () => errors++);
  assert.deepEqual(toggleSavedPlantId("fern"), []);
  assert.deepEqual(addComparisonPlantId("fern"), []);
  assert.equal(claimAvailableDailyFlowerBuckReward().balance, 0);
  assert.equal(recordActiveFlowerBuckTime(60000).balance, 0);
  assert.equal(errors, 2);
});

test("quota failure cannot publish an unsaved change or discard stored IDs", t => {
  const values = browser(t, { [SAVED_PLANTS_KEY]: '["future","future","pothos"]', [COMPARISON_KEY]: '["fern"]' });
  let changed = false;
  window.addEventListener(SAVED_PLANTS_EVENT, () => { changed = true; });
  window.localStorage.setItem = () => { throw new Error("quota"); };
  assert.deepEqual(toggleSavedPlantId("pothos"), ["future", "pothos"]);
  assert.deepEqual(clearComparisonPlantIds(), ["fern"]);
  assert.equal(changed, false);
  assert.equal(values.get(SAVED_PLANTS_KEY), '["future","future","pothos"]');
});

test("unknown, damaged or newer data is never silently replaced", t => {
  const values = browser(t);
  for (const raw of ["{", "null", '{"balance":{"toString":1}}', '{"version":2}', '{"dailyRewards":{"future":42}}', '["fern",1]']) {
    for (const key of [SAVED_PLANTS_KEY, COMPARISON_KEY, FLOWERBUCKS_STORAGE_KEY]) values.set(key, raw);
    assert.equal(readFlowerBuckState().balance, 0);
    toggleSavedPlantId("fern");
    clearComparisonPlantIds();
    claimAvailableDailyFlowerBuckReward();
    recordActiveFlowerBuckTime(60000);
    assert.deepEqual([...values.values()], [raw, raw, raw]);
  }
});

test("partial v1 balances, claims and purchased themes survive subsequent activity", t => {
  const values = browser(t, { [FLOWERBUCKS_STORAGE_KEY]: '{"balance":250,"totalEarned":250}' });
  assert.equal(claimAvailableDailyFlowerBuckReward().balance, 260);
  const write = t.mock.method(window.localStorage, "setItem");
  assert.equal(claimAvailableDailyFlowerBuckReward().balance, 260);
  assert.equal(write.mock.callCount(), 0);
  assert.equal(unlockFlowerBuckTheme("moon-fern").balance, 20);
  assert.equal(recordActiveFlowerBuckTime(60000).balance, 30);
  assert.equal(readFlowerBuckState().selectedTheme, "moon-fern");
  assert.deepEqual(JSON.parse(values.get(FLOWERBUCKS_STORAGE_KEY)).unlockedThemes, ["meadow", "moon-fern"]);
});

test("many card subscribers share one listener pair and follow tab edits and clears", t => {
  const values = browser(t);
  const add = t.mock.method(window, "addEventListener");
  const remove = t.mock.method(window, "removeEventListener");
  const store = createListStore(SAVED_PLANTS_KEY, SAVED_PLANTS_EVENT, readSavedPlantIds);
  const start = store.snapshot();
  let notifications = 0;
  const unsub = Array.from({ length: 100 }, () => store.subscribe(() => notifications++));
  assert.equal(add.mock.callCount(), 2);
  assert.equal(store.snapshot(), start);
  toggleSavedPlantId("fern");
  assert.equal(notifications, 100);
  const sync = key => window.dispatchEvent(Object.assign(new Event("storage"), { key }));
  values.set(SAVED_PLANTS_KEY, '["pothos"]');
  sync("other");
  assert.deepEqual(store.snapshot(), ["fern"]);
  sync(SAVED_PLANTS_KEY);
  assert.deepEqual(store.snapshot(), ["pothos"]);
  values.clear();
  sync(null);
  assert.deepEqual(store.snapshot(), []);
  unsub.forEach(stop => stop());
  assert.equal(remove.mock.callCount(), 2);
  values.set(SAVED_PLANTS_KEY, '["jade-plant"]');
  assert.deepEqual(store.snapshot(), ["jade-plant"]);
});

test("a full climate cache does not discard successful Open-Meteo results", async t => {
  browser(t, { "floraseek-climate-results": "null" });
  window.localStorage.setItem = () => { throw new Error("quota"); };
  t.mock.method(globalThis, "fetch", async () => Response.json({
    daily: { time: ["2025-01-01"], temperature_2m_mean: [20], precipitation_sum: [1] },
  }));
  const result = await estimateClimateForLocation({ latitude: 1, longitude: 2, name: "Test" });
  assert.equal(result.climate, "desert");
});
