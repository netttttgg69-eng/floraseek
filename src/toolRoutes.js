import { matchRoutes } from "react-router-dom";
import { getPlantBySlug } from "./data/plants.js";
import { getGrowingGuide } from "./data/guides/load.js";

export const toolRoutes = [
  { path: "/finder", load: () => import("./pages/FinderPage.jsx") },
  { path: "/find-my-plant", load: () => import("./pages/FindMyPlantPage.jsx") },
  { path: "/floraview", load: () => import("./pages/FloraViewPage.jsx") },
  { path: "/compare", load: () => import("./pages/ComparePage.jsx") },
];

// Resolve the tool before mounting a direct visit or committing a navigation.
// The static page stays visible while its interactive module downloads.
export async function loadToolPage(pathname) {
  const match = matchRoutes(toolRoutes, pathname)?.[0];
  return match ? (await match.route.load()).default : null;
}

export function loadPlantGuide(pathname) {
  return getGrowingGuide(getPlantBySlug(pathname.replace(/^\/plants\//, "").replace(/\/$/, "")));
}
