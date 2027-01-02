export const sampleRoom = "/images/floraview/sample-room.jpg";
export const neutralColor = "#eeede4";
export const photoTypes = "image/jpeg,image/png,image/webp";

function fit(width, height, maxSide, maxPixels = Infinity) {
  const ratio = Math.min(1, maxSide / Math.max(width, height), Math.sqrt(maxPixels / (width * height)));
  return { width: Math.max(1, Math.round(width * ratio)), height: Math.max(1, Math.round(height * ratio)) };
}

export const exportSize = photo => fit(photo.width, photo.height, 8192, 16_000_000);

export class PhotoInputError extends Error {}

async function validatePhoto(file) {
  if (file.size > 35 * 1024 * 1024) throw new PhotoInputError("Choose a photo smaller than 35 MB.");
  const b = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const signature = String.fromCharCode(...b);
  const supported = (b[0] === 255 && b[1] === 216 && b[2] === 255) ||
    signature.startsWith("\x89PNG\r\n\x1a\n") ||
    (signature.startsWith("RIFF") && signature.slice(8) === "WEBP");
  if (!supported) throw new PhotoInputError("Choose a JPG, PNG or WebP photo. Convert HEIC photos to JPG first.");
}

async function withPhoto(source, draw) {
  const localFile = source instanceof Blob;
  const url = localFile ? URL.createObjectURL(source) : source;
  const image = new Image();
  image.decoding = "async";
  try {
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = reject;
      image.src = url;
    });
    if (image.naturalWidth * image.naturalHeight > 80_000_000) {
      throw new PhotoInputError("This photo is too large to edit. Choose a copy under 80 megapixels.");
    }
    await image.decode();
    return draw(image);
  } finally {
    image.removeAttribute("src");
    if (localFile) URL.revokeObjectURL(url);
  }
}

export async function preparePhoto(source) {
  if (source instanceof Blob) await validatePhoto(source);
  return withPhoto(source, image => {
    const width = image.naturalWidth, height = image.naturalHeight;
    const preview = document.createElement("canvas");
    Object.assign(preview, fit(width, height, 1800));
    const ctx = preview.getContext("2d");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(image, 0, 0, preview.width, preview.height);
    return { source, width, height, preview };
  });
}

// Position is a fraction of the photo; size is the plant's longest side
// relative to the photo's shorter side. Both renderers use the same geometry.
export function plantBounds(item, image, width, height) {
  const scale = item.size * Math.min(width, height) / Math.max(image.width, image.height);
  return { x: item.x * width, y: item.y * height, width: image.width * scale, height: image.height * scale };
}

export async function exportPhoto(photo, items, assets) {
  const canvas = document.createElement("canvas");
  const { width, height } = exportSize(photo);
  Object.assign(canvas, { width, height });
  try {
    // Prefer software rasterization for the final PNG readback. Switching
    // between GPU and CPU sampling can change pixels after a browser restart.
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.imageSmoothingQuality = "high";
    if (photo.source === null) {
      ctx.fillStyle = neutralColor;
      ctx.fillRect(0, 0, width, height);
    } else {
      await withPhoto(photo.source, image => ctx.drawImage(image, 0, 0, width, height));
    }
    for (const item of items) {
      const image = assets.find(asset => asset.id === item.plantId).image;
      const box = plantBounds(item, image, width, height);
      ctx.save();
      ctx.translate(box.x, box.y);
      ctx.rotate(item.rotation * Math.PI / 180);
      ctx.drawImage(image, -box.width / 2, -box.height / 2, box.width, box.height);
      ctx.restore();
    }
    return await new Promise((resolve, reject) => canvas.toBlob(blob => {
      if (blob) resolve(blob);
      else reject(new Error("PNG encoding failed"));
    }, "image/png"));
  } finally {
    canvas.width = canvas.height = 1;
  }
}
