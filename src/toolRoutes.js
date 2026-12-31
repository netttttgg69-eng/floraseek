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

export async function loadPlantProfile(pathname) {
  const plant = getPlantBySlug(pathname.replace(/^\/plants\//, "").replace(/\/$/, ""));
  if (!plant) return null;
  // Keep the discovery data off unrelated routes and load it alongside the guide.
  const [{ getProfileById }, guide] = await Promise.all([
    import("./data/discovery.js"), getGrowingGuide(plant),
  ]);
  return { ...getProfileById(plant.id), guide };
}
