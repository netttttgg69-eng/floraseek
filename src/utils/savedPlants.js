import { idList } from "../storage/preferences.js";

export const SAVED_PLANTS_KEY = "floraseek-saved-plants";
export const SAVED_PLANTS_EVENT = "floraseek-saved-plants-change";

export const { read: readSavedPlantIds, write: writeSavedPlantIds } =
  idList(SAVED_PLANTS_KEY, SAVED_PLANTS_EVENT);

export function toggleSavedPlantId(plantId) {
  return writeSavedPlantIds(ids => ids.includes(plantId)
    ? ids.filter(id => id !== plantId)
    : [...ids, plantId]) ?? readSavedPlantIds();
}
