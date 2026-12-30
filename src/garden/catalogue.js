import { plants } from "../data/plants.js";

export const gardenPlants = plants.filter(plant => plant.type !== "technique");
export const byId = new Map(gardenPlants.map(plant => [plant.id, plant]));
