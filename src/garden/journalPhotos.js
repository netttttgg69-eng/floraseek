import { fields, requireValid } from "./validation.js";
import { photoPattern } from "./journal.js";

const MiB = 1024 * 1024;
export const photoLimits = { source: 12 * MiB, stored: 2 * MiB, total: 32 * MiB, count: 128 };

export function photoUsage(photos) {
  let bytes = 0;
  let count = 0;
  for (const photo of photos) {
    if (photo.deleted) continue;
    bytes += photo.payload.blob.size;
    count++;
  }
  return { bytes, count };
}

export function checkCapacity({ bytes, count }) {
  if (bytes > photoLimits.total || count > photoLimits.count) throw new DOMException("Photo limit", "PhotoLimitError");
}

export function checkPhoto({ id, payload }) {
  fields(payload, ["type", "blob"]);
  const { type, blob } = payload;
  requireValid(typeof id === "string" && photoPattern.test(id) && type === "image/jpeg"
    && blob instanceof Blob && blob.type === type && blob.size > 0 && blob.size <= photoLimits.stored);
  return { id, payload };
}

async function fingerprint(bytes) {
  if (!globalThis.crypto?.subtle) throw new DOMException("Secure context required", "PhotoContextError");
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}

// Reuse FloraView's byte signature checks, browser EXIF orientation and
// bounded preview. A fresh JPEG strips file metadata and flattens transparency.
export async function prepareJournalPhoto(file) {
  if (file.size > photoLimits.source) throw new DOMException("Source too large", "PhotoSizeError");
  const { preparePhoto } = await import("../floraview/photo.js");
  let preview;
  try {
    ({ preview } = await preparePhoto(file));
  } catch (reason) {
    if (reason.message?.includes("megapixels")) throw new DOMException("Too many pixels", "PhotoSizeError");
    throw new DOMException("Invalid image", "PhotoFormatError");
  }
  try {
    const context = preview.getContext("2d");
    context.globalCompositeOperation = "destination-over";
    context.fillStyle = "#fff";
    context.fillRect(0, 0, preview.width, preview.height);
    const blob = await new Promise(resolve => preview.toBlob(resolve, "image/jpeg", 0.84));
    if (!blob || blob.size > photoLimits.stored) throw new DOMException("JPEG too large", "PhotoSizeError");
    return checkPhoto({ id: await fingerprint(await blob.arrayBuffer()), payload: { type: blob.type, blob } });
  } finally {
    preview.width = preview.height = 0;
  }
}

// Only local JPEG bytes are accepted. No path, URL or file name is interpreted.
export async function readPhotoFile(row) {
  fields(row, ["id", "jpeg"]);
  requireValid(typeof row.id === "string" && photoPattern.test(row.id)
    && typeof row.jpeg === "string" && row.jpeg.length <= 4 * Math.ceil(photoLimits.stored / 3));
  const bytes = Uint8Array.from(atob(row.jpeg), char => char.charCodeAt(0));
  requireValid(bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255
    && bytes.at(-2) === 255 && bytes.at(-1) === 217 && await fingerprint(bytes) === row.id);
  const type = "image/jpeg";
  const blob = new Blob([bytes], { type });
  const rowData = checkPhoto({ id: row.id, payload: { type, blob } });
  const image = new Image();
  const url = URL.createObjectURL(blob);
  try {
    image.src = url;
    await image.decode();
    requireValid(image.naturalWidth && image.naturalHeight && Math.max(image.naturalWidth, image.naturalHeight) <= 1800);
  } finally {
    image.removeAttribute("src");
    URL.revokeObjectURL(url);
  }
  return rowData;
}

export async function writePhotoFile(row) {
  const { id, payload } = checkPhoto(row);
  const bytes = new Uint8Array(await payload.blob.arrayBuffer());
  requireValid(await fingerprint(bytes) === id);
  const parts = [];
  for (let offset = 0; offset < bytes.length; offset += 32768) {
    parts.push(String.fromCharCode(...bytes.subarray(offset, offset + 32768)));
  }
  return { id, jpeg: btoa(parts.join("")) };
}
