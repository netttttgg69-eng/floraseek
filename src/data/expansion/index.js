import { species as collection, traits as collectionTraits } from "./collection.js";
import { species as indoor, traits as indoorTraits } from "./indoor.js";
import { species as outdoor, traits as outdoorTraits } from "./outdoor.js";
import { species as ediblesSucculents, traits as ediblesSucculentsTraits } from "./edibles-succulents.js";
import { species as additionsIndoor, traits as additionsIndoorTraits } from "./additionsIndoor.js";
import { species as additionsOutdoor, traits as additionsOutdoorTraits } from "./additionsOutdoor.js";
import { species as additionsEdiblesSucculents, traits as additionsEdiblesSucculentsTraits } from "./additionsEdiblesSucculents.js";

export const expansionTraits = {
  ...collectionTraits,
  ...indoorTraits, ...outdoorTraits, ...ediblesSucculentsTraits,
  ...additionsIndoorTraits, ...additionsOutdoorTraits, ...additionsEdiblesSucculentsTraits,
};
export const expandedPlants = [
  ...indoor.map(plant => ({ ...plant, guideGroup: "indoor" })),
  ...outdoor.map(plant => ({ ...plant, guideGroup: "outdoor" })),
  ...ediblesSucculents.map(plant => ({ ...plant, guideGroup: "edibles-succulents" })),
  ...additionsIndoor.map(plant => ({ ...plant, guideGroup: "additions-indoor" })),
  ...additionsOutdoor.map(plant => ({ ...plant, guideGroup: "additions-outdoor" })),
  ...additionsEdiblesSucculents.map(plant => ({ ...plant, guideGroup: "additions-edibles-succulents" })),
  ...collection,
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
