import edibles from "./edibles.js";
import flowers from "./flowers.js";
import houseplants from "./houseplants.js";
import specialty from "./specialty.js";
import succulents from "./succulents.js";
import techniques from "./techniques.js";
import trees from "./trees.js";

import { indoorGuides } from "./indoorSpecies.js";

export const growingGuides = {
  ...edibles,
  ...flowers,
  ...houseplants,
  ...indoorGuides,
  ...specialty,
  ...succulents,
  ...techniques,
  ...trees,
};
