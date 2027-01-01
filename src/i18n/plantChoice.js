import { plants } from "../data/plants.js";

// Common names can be shared by unrelated species in one language only.
// Qualify standalone choices without changing search aliases or profile metadata.
const sharedNames = new WeakMap();

export function plantChoice(t, plant) {
  const label = t(plant.name);
  if (!plant.scientificName) return label;
  if (!sharedNames.has(t)) {
    const seen = new Set();
    const duplicates = new Set();
    for (const item of plants) {
      const name = t(item.name);
      if (seen.has(name)) duplicates.add(name);
      seen.add(name);
    }
    sharedNames.set(t, duplicates);
  }
  return sharedNames.get(t).has(label) ? `${label} (${plant.scientificName})` : label;
}
