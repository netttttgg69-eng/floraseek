import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { plants } from "../src/data/plants.js";
import { cataloguePhotos } from "../src/data/cataloguePhotos.js";
import { cataloguePhoto, hasPlantPhoto, pendingPlantImage, plantPhotoUrl } from "../src/utils/plantImages.js";

const downloads = JSON.parse(readFileSync(new URL("../docs/catalogue-photos/downloads.json", import.meta.url)));
const local = path => new URL("../public" + path, import.meta.url);

test("the 111 missing photos have distinct local WebP pairs and commercially reusable credits", () => {
  const missing = plants.filter(p => p.imagePending || p.image === pendingPlantImage);
  assert.equal(missing.length, 111);
  assert.deepEqual(new Set(Object.keys(cataloguePhotos)), new Set(missing.map(p => p.id)));
  assert.equal(downloads.length, missing.length);
  assert.equal(new Set(downloads.map(d => d.webpSha256)).size, missing.length);
  assert.equal(new Set(downloads.map(d => d.commonsPageId)).size, missing.length);
  for (const plant of missing) {
    const photo = cataloguePhoto(plant);
    const entry = downloads.find(item => item.id === plant.id);
    for (const key of ["author", "source", "title", "license", "licenseUrl", "width", "height", "thumbnailWidth", "thumbnailHeight"]) {
      assert.ok(photo[key], plant.id + " " + key);
      assert.equal(photo[key], entry[key], plant.id + " " + key);
    }
    assert.equal(photo.position, entry.position, plant.id);
    assert.equal(photo.heroAspectRatio, entry.heroAspectRatio, plant.id);
    if (photo.position) assert.match(photo.position, /^(?:100|\d{1,2})% (?:100|\d{1,2})%$/);
    if (photo.heroAspectRatio) assert.match(photo.heroAspectRatio, /^[1-9]\d* \/ [1-9]\d*$/);
    assert.match(photo.source, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    assert.match(photo.license, /^CC BY(?:-SA)? (?:2\.0|2\.5|3\.0|4\.0)$/);
    const [, type, version] = photo.license.split(" ");
    assert.equal(photo.licenseUrl, `https://creativecommons.org/licenses/${type.toLowerCase()}/${version}/`);
    for (const key of ["photo", "thumbnail"]) {
      const path = key === "photo" ? photo.src : photo.thumbnail;
      assert.equal("public" + path, entry[key]);
      const buffer = readFileSync(local(path));
      assert.equal(buffer.toString("ascii", 8, 12), "WEBP", path);
      assert.equal(buffer.length, entry[key + "Bytes"]);
      if (key === "photo") assert.equal(createHash("sha256").update(buffer).digest("hex"), entry.webpSha256);
    }
  }
});

test("catalogue coverage includes Water Lily, preserves working images and retains the missing-photo fallback", () => {
  for (const plant of plants) {
    const src = plantPhotoUrl(plant);
    assert.ok(src && src !== pendingPlantImage && existsSync(local(src)), plant.id);
    if (!plant.imagePending && plant.image !== pendingPlantImage) assert.equal(src, plant.image);
  }
  assert.equal(hasPlantPhoto({ id: "unavailable", image: pendingPlantImage }), false);
  assert.equal(hasPlantPhoto({ id: "unavailable", imagePending: true, image: "/images/catalogue/unavailable.jpg" }), false);
});
