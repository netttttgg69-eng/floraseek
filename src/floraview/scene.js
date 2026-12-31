import { fields, idPattern, requireValid } from "../garden/validation.js";
import { exportPhoto, exportSize, preparePhoto, sampleRoom, neutralColor } from "./photo.js";

const MiB = 1024 * 1024;
export const limits = { name: 80, layers: 128, designs: 100, photo: 32 * MiB, total: 96 * MiB };
const pointKeys = ["x", "y", "size", "rotation"];

export function validName(name) {
  return typeof name === "string" && name.length > 0 && name.length <= limits.name
    && name === name.trim() && !/[\r\n\t]/.test(name);
}

function geometry(layer) {
  // A corner resize can move the centre just outside the frame.
  requireValid(pointKeys.every(key => Number.isFinite(layer[key]))
    && layer.x >= -2 && layer.x <= 3 && layer.y >= -2 && layer.y <= 3
    && layer.size >= 0.08 - 1e-9 && layer.size <= 2 + 1e-9);
}

export function checkScene(scene) {
  fields(scene, ["version", "name", "width", "height", "background", "layers"]);
  const { version, name, width, height, background, layers } = scene;
  requireValid(version === 1 && validName(name) && [null, "sample-room", "local"].includes(background)
    && [width, height].every(value => Number.isSafeInteger(value) && value > 0)
    && width * height <= 80_000_000 && Array.isArray(layers) && layers.length <= limits.layers);
  const ids = new Set();
  for (const layer of layers) {
    fields(layer, ["id", "plantId", "original", ...pointKeys]);
    fields(layer.original, pointKeys);
    requireValid(Number.isSafeInteger(layer.id) && layer.id > 0 && layer.id < Number.MAX_SAFE_INTEGER
      && !ids.has(layer.id) && typeof layer.plantId === "string" && idPattern.test(layer.plantId));
    ids.add(layer.id);
    geometry(layer);
    geometry(layer.original);
  }
  return scene;
}

export function supported(scene) {
  try { checkScene(scene); return true; } catch { return false; }
}

// Ordered back to front. Never serialize files, URLs, canvas nodes or selection.
export function sceneFor(name, photo, items, keep) {
  if (items.length > limits.layers) throw new DOMException("Layers", "LayerLimitError");
  const background = photo.source === sampleRoom ? "sample-room" :
    keep && photo.source instanceof Blob ? "local" : null;
  return checkScene({
    version: 1, name: name.trim(), width: photo.width, height: photo.height, background,
    layers: structuredClone(items),
  });
}

export function checkRoom(room) {
  fields(room, ["type", "blob"]);
  requireValid(room.type === "image/png" && room.blob instanceof Blob && room.blob.type === room.type
    && room.blob.size > 0 && room.blob.size <= limits.photo);
  return room;
}

export async function roomFor(photo) {
  // Render only the background at PNG export resolution. Rasterizing strips
  // the original filename, location, EXIF and any other embedded metadata.
  const blob = await exportPhoto(photo, [], []);
  if (blob.size > limits.photo) throw new DOMException("Room", "RoomLimitError");
  return checkRoom({ type: blob.type, blob });
}

export function neutralPhoto({ width, height }) {
  const preview = document.createElement("canvas");
  preview.width = preview.height = 1;
  const ctx = preview.getContext("2d");
  ctx.fillStyle = neutralColor;
  ctx.fillRect(0, 0, 1, 1);
  return { source: null, width, height, preview };
}

async function openRoom(scene, room) {
  if (!scene.background) return neutralPhoto(scene);
  if (scene.background === "sample-room") {
    const photo = await preparePhoto(sampleRoom);
    requireValid(photo.width === scene.width && photo.height === scene.height);
    return photo;
  }
  const { blob } = checkRoom(room);
  const frame = exportSize(scene);
  const header = new DataView(await blob.slice(0, 24).arrayBuffer());
  requireValid(header.getUint32(0) === 0x89504e47 && header.getUint32(4) === 0x0d0a1a0a
    && header.getUint32(12) === 0x49484452
    && header.getUint32(16) === frame.width && header.getUint32(20) === frame.height);
  const photo = await preparePhoto(blob);
  requireValid(photo.width === frame.width && photo.height === frame.height);
  return { ...photo, width: scene.width, height: scene.height };
}

export async function openScene(scene, room, registry, decode) {
  checkScene(scene);
  const assets = [];
  const missing = new Set();
  // Decode distinct cutouts sequentially to bound peak memory on phones.
  for (const id of new Set(scene.layers.map(item => item.plantId))) {
    const asset = registry.find(entry => entry.id === id);
    try {
      if (asset) assets.push(await decode(asset));
      else missing.add(id);
    } catch { missing.add(id); }
  }
  let photo;
  let lostRoom = false;
  try { photo = await openRoom(scene, room); }
  catch {
    photo = neutralPhoto(scene);
    lostRoom = true;
  }
  return {
    photo, assets, lostRoom, missing: missing.size,
    items: scene.layers.filter(item => !missing.has(item.plantId)),
  };
}
