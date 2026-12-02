import { plants } from "../data/plants.js";

// Opt in by catalogue ID. Only decoded images with usable transparency reach the editor.
const photoIds = [
  "monstera-deliciosa",
  "snake-plant",
  "peace-lily",
  "fiddle-leaf-fig",
  "rubber-plant",
  "pothos",
];
const renderedIds = [
  "boston-fern", "parlor-palm", "zz-plant", "aloe-vera", "cactus", "spider-plant", "orchid",
  "tulip", "sunflower", "poppy", "peony", "daffodil", "lavender", "hydrangea", "iris", "water-lily",
];
export const cutouts = [...photoIds, ...renderedIds].map(id => {
  const plant = plants.find(entry => entry.id === id);
  const base = "/images/plant-cutouts/" + id;
  return { ...plant, url: base + (photoIds.includes(id) ? ".png" : ".webp"),
    previewUrl: "/images/plant-cutouts/thumbs/" + id + ".png" };
});
const cache = new Map();

export function loadCutout(plant) {
  if (!cache.has(plant.id)) {
    const request = (async () => {
      const { url } = plant;
      const image = new Image();
      image.src = url;
      await image.decode();
      const sample = document.createElement("canvas");
      sample.width = sample.height = 96;
      const ctx = sample.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(image, 0, 0, 96, 96);
      const pixels = ctx.getImageData(0, 0, 96, 96).data;
      let clear = 0, solid = 0;
      for (let i = 3; i < pixels.length; i += 4) {
        if (pixels[i] < 16) clear++;
        if (pixels[i] > 220) solid++;
      }
      if (clear < 92 || solid < 92) throw new Error("Invalid cutout");
      return { ...plant, image, url };
    })();
    cache.set(plant.id, request);
    request.catch(() => cache.delete(plant.id));
  }
  return cache.get(plant.id);
}
