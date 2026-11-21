import { useEffect, useState } from "react";
import { plants } from "../data/plants.js";

// Opt in by catalogue ID. Only decoded images with usable transparency reach the editor.
const supportedIds = [
  "monstera-deliciosa",
  "snake-plant",
  "peace-lily",
  "fiddle-leaf-fig",
  "rubber-plant",
  "pothos",
];
export const cutouts = supportedIds.map(id => plants.find(plant => plant.id === id)).filter(Boolean);
const cache = new Map();

function loadCutout(plant) {
  if (!cache.has(plant.id)) {
    const request = (async () => {
      const url = "/images/plant-cutouts/" + plant.id + ".png";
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

export function useCutouts(id) {
  const [result, setResult] = useState({ assets: [], missing: [], ready: false });
  useEffect(() => {
    let current = true;
    const candidates = id ? cutouts.filter(plant => plant.id === id) : cutouts;
    Promise.allSettled(candidates.map(loadCutout)).then(results => {
      if (!current) return;
      setResult({
        assets: results.flatMap(r => r.status === "fulfilled" ? [r.value] : []),
        missing: candidates.filter((_, i) => results[i].status === "rejected"),
        ready: true,
      });
    });
    return () => { current = false; };
  }, [id]);
  return result;
}
