import { species as indoor, traits as indoorTraits } from "./indoor.js";
import { species as outdoor, traits as outdoorTraits } from "./outdoor.js";
import { species as ediblesSucculents, traits as ediblesSucculentsTraits } from "./edibles-succulents.js";

export const expansionTraits = { ...indoorTraits, ...outdoorTraits, ...ediblesSucculentsTraits };
export const expandedPlants = [
  ...indoor.map(plant => ({ ...plant, guideGroup: "indoor" })),
  ...outdoor.map(plant => ({ ...plant, guideGroup: "outdoor" })),
  ...ediblesSucculents.map(plant => ({ ...plant, guideGroup: "edibles-succulents" })),
].map(plant => ({
  ...plant,
  slug: plant.id,
  legacyPaths: [],
  image: "/images/catalogue/" + plant.id + ".jpg",
  imagePending: true,
  shopUrl: "",
  accent: "moss",
  cultivation: expansionTraits[plant.id],
}));
