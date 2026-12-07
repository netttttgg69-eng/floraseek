/* global __CATALOGUE_IMAGES__ */
export const pendingPlantImage = "/images/plants/placeholder.png";
const availableImages = new Set(typeof __CATALOGUE_IMAGES__ === "undefined" ? [] : __CATALOGUE_IMAGES__);

export function hasPlantPhoto(plant) {
  return Boolean(plant.image && plant.image !== pendingPlantImage &&
    (!plant.imagePending || availableImages.has(plant.image)));
}
