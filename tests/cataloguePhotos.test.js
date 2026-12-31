import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { plants } from "../src/data/plants.js";
import { cataloguePhotos } from "../src/data/cataloguePhotos.js";
import { indoorPhotoDetails, legacyPhotoCredits } from "../src/data/legacyPhotos.js";
import { reviewedPhotos } from "../src/data/reviewedPhotos.js";
import { cataloguePhoto, hasPlantPhoto, pendingPlantImage, plantPhotoCredit, plantPhotoUrl } from "../src/utils/plantImages.js";

const downloads = JSON.parse(readFileSync(new URL("../docs/catalogue-photos/downloads.json", import.meta.url)));
const original = JSON.parse(readFileSync(new URL("./fixtures/catalogue-250.json", import.meta.url)));
const local = path => new URL("../public" + path, import.meta.url);

test("the 111 Commons photos have distinct local WebP pairs and commercially reusable credits", () => {
  const registered = plants.filter(p => original[p.id] && (p.imagePending || p.image === pendingPlantImage));
  assert.equal(registered.length, 111);
  assert.deepEqual(new Set(Object.keys(cataloguePhotos).filter(id => original[id])), new Set(registered.map(p => p.id)));
  assert.equal(downloads.length, registered.length);
  assert.equal(new Set(downloads.map(d => d.webpSha256)).size, registered.length);
  assert.equal(new Set(downloads.map(d => d.commonsPageId)).size, registered.length);
  for (const plant of registered) {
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

test("NC State credits identify individual gallery photos and preserve their attribution", () => {
  const indoor = plants.filter(p => p.photoCredit?.source.startsWith("https://plants.ces.ncsu.edu/"));
  assert.equal(indoor.length, 20);
  assert.deepEqual(new Set(Object.keys(indoorPhotoDetails)), new Set(indoor.map(p => p.id)));
  assert.equal(new Set(indoor.map(p => plantPhotoCredit(p).galleryId)).size, indoor.length);
  for (const plant of indoor) {
    const credit = plantPhotoCredit(plant);
    assert.ok(Number.isInteger(credit.galleryId) && credit.galleryId > 0 && credit.title.trim(), plant.id);
    for (const field of ["author", "license", "licenseUrl"]) assert.equal(credit[field], plant.photoCredit[field]);
    assert.match(credit.source, /^https:\/\/plants\.ces\.ncsu\.edu\/plants\/[a-z-]+\/$/);
    assert.match(credit.license, /^(?:CC0|CC BY(?:-SA)? (?:2\.0|2\.5|3\.0|4\.0))$/);
  }
});

const reviewed = JSON.parse(readFileSync(new URL("../docs/catalogue-photos/reviewed.json", import.meta.url)));
const responsive = JSON.parse(readFileSync(new URL("../src/data/plantImageSources.json", import.meta.url)));

test("the 109 earlier plants and six techniques have distinct, commercially reusable Commons sources", () => {
  assert.equal(reviewed.length, 115);
  assert.equal(reviewed.filter(r => r.technique).length, 6);
  assert.deepEqual(new Set(reviewed.filter(r => r.action === "preserved").map(r => r.id)), new Set(["ponytail-palm", "panda-plant"]));
  assert.equal(reviewed.filter(r => r.action === "replaced").length, 113);
  assert.deepEqual(new Set(Object.keys(reviewedPhotos)), new Set(reviewed.map(r => r.id)));
  assert.equal(new Set([...downloads, ...reviewed].map(r => r.commonsPageId)).size, downloads.length + reviewed.length);
  for (const entry of reviewed) {
    const { id } = entry;
    const plant = plants.find(p => p.id === id);
    assert.equal(plant.type === "technique", Boolean(entry.technique), id);
    assert.ok(entry.technique || entry.taxon.trim(), id);
    const credit = plantPhotoCredit(plant);
    assert.equal(credit, reviewedPhotos[id]);
    for (const key of ["title", "author", "attribution", "source", "license", "licenseUrl", "taxon", "cropped", "position", "heroAspectRatio"]) {
      assert.equal(credit[key], entry[key], id + " " + key);
    }
    assert.match(credit.source, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    assert.equal(decodeURIComponent(credit.source.split("File:")[1]).replaceAll("_", " "), credit.title);
    assert.match(credit.license, /^(?:CC0|CC BY(?:-SA)? (?:2\.0|2\.5|3\.0|4\.0))$/);
    const [, type, version] = credit.license.split(" ");
    const path = type ? `licenses/${type.toLowerCase()}/${version}` : "publicdomain/zero/1.0";
    assert.equal(credit.licenseUrl, `https://creativecommons.org/${path}/`);
    assert.match(entry.originalUrl, /^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\//);
    assert.match(entry.downloadUrl, /^https:\/\/(?:upload|thumb)\.wikimedia\.org\/wikipedia\/commons\//);
    assert.match(entry.originalSha1, /^[a-f0-9]{40}$/);
    assert.match(entry.downloadSha256, /^[a-f0-9]{64}$/);
    if (credit.position) assert.match(credit.position, /^(?:100|\d{1,2})% (?:100|\d{1,2})%$/);
    if (credit.heroAspectRatio) assert.match(credit.heroAspectRatio, /^[1-9]\d* \/ [1-9]\d*$/);
  }
});

test("all reviewed image variants match the recorded paths, checksums and responsive sizes", () => {
  for (const { id, files } of reviewed) {
    const plant = plants.find(p => p.id === id);
    const source = responsive[id];
    const paths = [plant.image, plant.thumbnail, source?.src].filter(Boolean);
    assert.deepEqual(files.map(f => f.file), paths.map(path => "public" + path));
    for (const { file, width, height, bytes, sha256 } of files) {
      const buffer = readFileSync(new URL("../" + file, import.meta.url));
      assert.equal(buffer.length, bytes, file);
      assert.equal(createHash("sha256").update(buffer).digest("hex"), sha256, file);
      if (file.endsWith(".webp")) {
        assert.equal(buffer.toString("ascii", 0, 4), "RIFF", file);
        assert.equal(buffer.toString("ascii", 8, 12), "WEBP", file);
      } else {
        assert.match(file, /\.jpe?g$/);
        assert.equal(buffer.readUInt16BE(), 0xffd8, file);
      }
      if (source) {
        const small = file === "public" + plant.thumbnail;
        assert.equal(width, small ? source.thumbnailWidth : source.width, file);
        assert.equal(height, small ? source.thumbnailHeight : source.height, file);
      }
    }
  }
});

test("recovered credits refer to the preserved WebPs and identify their Commons sources", () => {
  for (const [id, credit] of Object.entries(legacyPhotoCredits)) {
    const plant = plants.find(p => p.id === id);
    assert.equal(plantPhotoUrl(plant), `/images/new-plants/${id}.webp`);
    assert.equal(plantPhotoCredit(plant), credit);
    assert.ok(credit.author.trim() && credit.title.trim(), id);
    assert.match(credit.source, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    assert.equal(decodeURIComponent(credit.source.split("File:")[1]).replaceAll("_", " "), credit.title);
    assert.match(credit.license, /^(?:CC0|CC BY(?:-SA)? (?:2\.0|2\.5|3\.0|4\.0))$/);
  }
});

test("every catalogue entry has a credited photo and unlisted images still use the fallback", () => {
  assert.deepEqual(new Set(Object.keys(cataloguePhotos)), new Set(plants
    .filter(plant => plant.imagePending || plant.image === pendingPlantImage).map(plant => plant.id)));
  for (const plant of plants) {
    const src = plantPhotoUrl(plant);
    const credit = plantPhotoCredit(plant);
    assert.ok(credit?.author.trim() && credit.title.trim() && credit.source && credit.licenseUrl, plant.id);
    assert.ok(src && src !== pendingPlantImage && existsSync(local(src)), plant.id);
    if (!plant.imagePending && plant.image !== pendingPlantImage) assert.equal(src, plant.image);
  }
  assert.equal(hasPlantPhoto({ id: "unavailable", image: pendingPlantImage }), false);
  assert.equal(hasPlantPhoto({ id: "unavailable", imagePending: true, image: "/images/catalogue/unavailable.jpg" }), false);
});

test("the 50 collection photos match their source records and packaged WebP checksums", () => {
  const checklist = JSON.parse(readFileSync(new URL("../docs/catalogue-300/image-checklist.json", import.meta.url)));
  const hashes = new Set();
  const sources = new Set();
  for (const item of checklist) {
    const photo = cataloguePhoto(item);
    assert.equal(photo.source, item.source);
    if (item.galleryId) {
      assert.equal(photo.galleryId, item.galleryId);
      assert.equal(photo.source, `https://plants.ces.ncsu.edu/plants/${item.id}/`);
    } else {
      assert.ok(Number.isInteger(item.commonsPageId) && item.commonsPageId > 0);
      assert.match(photo.source, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
      assert.equal(decodeURIComponent(photo.source.split("File:")[1]).replaceAll("_", " "), photo.title);
      assert.match(item.download, /^https:\/\/(thumb|upload)\.wikimedia\.org\//);
    }
    sources.add(photo.source);
    assert.match(photo.license, /^(?:CC0|CC BY(?:-SA)? (?:2\.0|2\.5|3\.0|4\.0))$/);
    const [, type, version] = photo.license.split(" ");
    const path = type ? `licenses/${type.toLowerCase()}/${version}` : "publicdomain/zero/1.0";
    assert.equal(photo.licenseUrl, `https://creativecommons.org/${path}/`);
    assert.ok(photo.width > photo.thumbnailWidth && photo.height > photo.thumbnailHeight, item.id);
    for (const [url, hash] of [[photo.src, item.webpSha256], [photo.thumbnail, item.thumbnailSha256]]) {
      const file = readFileSync(local(url));
      assert.equal(file.toString("ascii", 8, 12), "WEBP", url);
      assert.equal(createHash("sha256").update(file).digest("hex"), hash, url);
      hashes.add(hash);
    }
  }
  assert.equal(sources.size, 50);
  assert.equal(hashes.size, 100);
});

test("ten flowering perennials have distinct, credited NC State photos and thumbnails", () => {
  const perennials = plants.filter(p => p.guideGroup === "perennials");
  assert.equal(perennials.length, 10);
  const galleryIds = new Set();
  const hashes = new Set();
  for (const plant of perennials) {
    const photo = cataloguePhoto(plant);
    assert.ok(Number.isInteger(photo.galleryId) && photo.galleryId > 0);
    galleryIds.add(photo.galleryId);
    assert.equal(photo.source, `https://plants.ces.ncsu.edu/plants/${plant.id}/`);
    assert.match(photo.license, /^CC BY(?:-SA)? [234]\.0$/);
    const [, type, version] = photo.license.split(" ");
    assert.equal(photo.licenseUrl, `https://creativecommons.org/licenses/${type.toLowerCase()}/${version}/`);
    assert.ok(photo.width > photo.thumbnailWidth && photo.height > photo.thumbnailHeight);
    for (const path of [photo.src, photo.thumbnail]) {
      const file = readFileSync(local(path));
      assert.equal(file.toString("ascii", 8, 12), "WEBP", path);
      hashes.add(createHash("sha256").update(file).digest("hex"));
    }
  }
  assert.equal(galleryIds.size, 10);
  assert.equal(hashes.size, 20);
});
