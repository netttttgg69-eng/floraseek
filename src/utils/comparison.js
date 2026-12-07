import { plantFactFields, plantFactText } from "./plantFacts.js";

export const COMPARISON_KEY = "floraseek-comparison";
export const COMPARISON_EVENT = "floraseek-comparison-change";

function hasStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function sanitizeComparisonPlantIds(ids) {
  if (!Array.isArray(ids)) {
    return [];
  }

  return [...new Set(ids.filter((id) => typeof id === "string"))];
}

export function readComparisonPlantIds() {
  if (!hasStorage()) {
    return [];
  }

  try {
    return sanitizeComparisonPlantIds(
      JSON.parse(window.localStorage.getItem(COMPARISON_KEY) || "[]")
    );
  } catch {
    return [];
  }
}

export function writeComparisonPlantIds(ids) {
  if (!hasStorage()) {
    return [];
  }

  const sanitizedIds = sanitizeComparisonPlantIds(ids);
  window.localStorage.setItem(COMPARISON_KEY, JSON.stringify(sanitizedIds));
  window.dispatchEvent(new CustomEvent(COMPARISON_EVENT, { detail: sanitizedIds }));

  return sanitizedIds;
}

export function addComparisonPlantId(plantId) {
  const comparedIds = readComparisonPlantIds();

  if (comparedIds.includes(plantId)) {
    return comparedIds;
  }

  return writeComparisonPlantIds([...comparedIds, plantId]);
}

export function removeComparisonPlantId(plantId) {
  return writeComparisonPlantIds(readComparisonPlantIds().filter((id) => id !== plantId));
}

export function clearComparisonPlantIds() {
  return writeComparisonPlantIds([]);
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
