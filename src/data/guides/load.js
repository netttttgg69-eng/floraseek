import { growingGuides } from "./index.js";

const loaders = {
  indoor: () => import("./expandedIndoor.js"),
  outdoor: () => import("./expandedOutdoor.js"),
  "edibles-succulents": () => import("./expandedEdiblesSucculents.js"),
  "additions-indoor": () => import("./additionsIndoor.js"),
  "additions-outdoor": () => import("./additionsOutdoor.js"),
  "additions-edibles-succulents": () => import("./additionsEdiblesSucculents.js"),
};
const cache = new Map();
function loadGroup(group) {
  if (!cache.has(group)) {
    cache.set(group, loaders[group]().then(module => module.guides).catch(error => {
      cache.delete(group);
      throw error;
    }));
  }
  return cache.get(group);
}

export async function getGrowingGuide(plant) {
  if (!plant) return null;
  const guide = plant.guideGroup ? (await loadGroup(plant.guideGroup))[plant.id] : growingGuides[plant.id];
  if (!guide) throw new Error("Missing growing guide: " + plant.id);
  return guide;
}

// Validation can inspect the whole corpus without putting it in listing bundles.
export async function loadGrowingGuides() {
  return Object.assign({}, growingGuides, ...await Promise.all(Object.keys(loaders).map(loadGroup)));
}
