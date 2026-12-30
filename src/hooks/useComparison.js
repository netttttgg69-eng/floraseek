import { useSyncExternalStore } from "react";
import { createListStore } from "../storage/listStore.js";
import {
  addComparisonPlantId, clearComparisonPlantIds, COMPARISON_EVENT, COMPARISON_KEY,
  readComparisonPlantIds, removeComparisonPlantId,
} from "../utils/comparison.js";

const store = createListStore(COMPARISON_KEY, COMPARISON_EVENT, readComparisonPlantIds);
const empty = [];

export function useComparedPlant(id) {
  return useSyncExternalStore(store.subscribe, () => store.snapshot().includes(id), () => false);
}

export default function useComparison() {
  const comparisonPlantIds = useSyncExternalStore(store.subscribe, store.snapshot, () => empty);
  return {
    comparisonCount: comparisonPlantIds.length,
    comparisonPlantIds,
    isCompared: id => comparisonPlantIds.includes(id),
    addToComparison: addComparisonPlantId,
    removeFromComparison: removeComparisonPlantId,
    clearComparison: clearComparisonPlantIds,
  };
}
