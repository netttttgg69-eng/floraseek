/* global __CATALOGUE_IMAGES__ */
import { cataloguePhotos } from "../data/cataloguePhotos.js";
import { reviewedPhotos } from "../data/reviewedPhotos.js";
import { indoorPhotoDetails, legacyPhotoCredits } from "../data/legacyPhotos.js";

export const pendingPlantImage = "/images/plants/placeholder.png";
const availableImages = typeof __CATALOGUE_IMAGES__ === "undefined" ? null : new Set(__CATALOGUE_IMAGES__);

// Keep the original records (including the optional JPEG destinations) intact.
// Only use a licensed WebP when its file is present in this build.
export function cataloguePhoto(plant) {
  const credit = cataloguePhotos[plant.id];
  if (!credit) return null;
  const src = `/images/catalogue/${plant.id}.webp`;
  if (availableImages && !availableImages.has(src)) return null;
  const thumbnail = `/images/catalogue/thumbs/${plant.id}.webp`;
  return { ...credit, src, thumbnail: !availableImages || availableImages.has(thumbnail) ? thumbnail : undefined };
}

export function plantPhotoCredit(plant) {
  const photo = cataloguePhoto(plant);
  if (photo) return photo;
  if (!plant.photoCredit) return reviewedPhotos[plant.id] || legacyPhotoCredits[plant.id] || null;
  return { ...plant.photoCredit, ...indoorPhotoDetails[plant.id] };
}

export function plantPhotoUrl(plant) {
  const photo = cataloguePhoto(plant);
  if (photo) return photo.src;
  if (!plant.image || plant.image === pendingPlantImage) return undefined;
  if (plant.imagePending && !availableImages?.has(plant.image)) return undefined;
  return plant.image;
}

export function hasPlantPhoto(plant) {
  return Boolean(plantPhotoUrl(plant));
}
