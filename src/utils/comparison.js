import { idList, uniqueIds } from "../storage/preferences.js";
import { plantFactFields, plantFactText } from "./plantFacts.js";

export const COMPARISON_KEY = "floraseek-comparison";
export const COMPARISON_EVENT = "floraseek-comparison-change";

export const sanitizeComparisonPlantIds = uniqueIds;
export const { read: readComparisonPlantIds, write: writeComparisonPlantIds } =
  idList(COMPARISON_KEY, COMPARISON_EVENT);

export function addComparisonPlantId(plantId) {
  return writeComparisonPlantIds(ids => [...ids, plantId]) ?? readComparisonPlantIds();
}

export function removeComparisonPlantId(plantId) {
  return writeComparisonPlantIds(ids => ids.filter(id => id !== plantId)) ?? readComparisonPlantIds();
}

export function clearComparisonPlantIds() {
  return writeComparisonPlantIds([]) ?? readComparisonPlantIds();
}

export function getComparisonRows(selectedPlants, helpers) {
  const profileFor = plant => helpers.profileFor?.(plant.id);
  const traitsFor = plant => profileFor(plant)?.traits || plant.cultivation?.traits;
  const rows = [
    {
      key: "scientificName", label: "Scientific name",
      getValue: plant => plant.scientificName || profileFor(plant)?.taxon || "Unknown",
    },
    {
      key: "shortDescription",
      label: "Short description",
      getValue: (plant) => plant.shortDescription || plant.summary,
    },
    {
      key: "difficulty",
      label: "Difficulty",
      getValue: (plant) => helpers.labelFor("difficulty", plant.difficulty),
    },
    {
      key: "climate",
      label: "Climate",
      getValue: (plant) => helpers.formatList(plant.climates, "climate"),
    },
    {
      key: "type",
      label: "Type",
      getValue: (plant) => helpers.labelFor("type", plant.type),
    },
    {
      key: "category",
      label: "Category",
      getValue: (plant) => plant.category,
    },
  ];

  for (const [key, label, unit] of plantFactFields) {
    if (selectedPlants.some(plant => traitsFor(plant)?.[key])) {
      rows.push({ key, label, getValue: plant =>
        plantFactText(traitsFor(plant)?.[key], unit, helpers.t, helpers.locale) });
    }
  }

  return rows.map((row) => {
    const values = selectedPlants.map((plant) => row.getValue(plant));
    const normalizedValues = values.map((value) => String(value).toLowerCase());

    return {
      ...row,
      values,
      isDifferent: new Set(normalizedValues).size > 1,
    };
  });
}
