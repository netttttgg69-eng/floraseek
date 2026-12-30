import { useSyncExternalStore } from "react";
import { createListStore } from "../storage/listStore.js";
import { readSavedPlantIds, SAVED_PLANTS_EVENT, SAVED_PLANTS_KEY, toggleSavedPlantId } from "../utils/savedPlants.js";

const store = createListStore(SAVED_PLANTS_KEY, SAVED_PLANTS_EVENT, readSavedPlantIds);
const empty = [];

export function useSavedPlant(id) {
  return useSyncExternalStore(store.subscribe, () => store.snapshot().includes(id), () => false);
}

export default function useSavedPlants() {
  const savedPlantIds = useSyncExternalStore(store.subscribe, store.snapshot, () => empty);
  return { savedPlantIds, isSaved: id => savedPlantIds.includes(id), toggleSaved: toggleSavedPlantId };
}
