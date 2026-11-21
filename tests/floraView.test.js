import assert from "node:assert/strict";
import test from "node:test";
import { exportSize, plantBounds, preparePhoto, PhotoInputError } from "../src/floraview/photo.js";

test("ordinary photos export at native size; panoramas and large photos fit the canvas budget", () => {
  assert.deepEqual(exportSize({ width: 4032, height: 3024 }), { width: 4032, height: 3024 });
  assert.deepEqual(exportSize({ width: 8000, height: 8000 }), { width: 4000, height: 4000 });
  assert.deepEqual(exportSize({ width: 1800, height: 18000 }), { width: 819, height: 8192 });
});

test("plant position and proportions scale together from preview to export", () => {
  const item = { x: 0.25, y: 0.625, size: 0.5 };
  const image = { width: 200, height: 400 };
  const preview = plantBounds(item, image, 300, 400);
  const output = plantBounds(item, image, 3000, 4000);
  assert.deepEqual(preview, { x: 75, y: 250, width: 75, height: 150 });
  for (const key of Object.keys(output)) assert.equal(output[key], preview[key] * 10);
});

test("invalid files are rejected before image decoding even with a supported MIME label", async () => {
  await assert.rejects(preparePhoto(new Blob(["This is plain text"], { type: "image/png" })), PhotoInputError);
});
