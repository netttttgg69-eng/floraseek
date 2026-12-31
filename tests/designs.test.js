import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import test from "node:test";
import { planDesign } from "../src/floraview/designStore.js";
import { cutouts } from "../src/floraview/cutouts.js";
import { limits, sceneFor, checkScene, supported, checkRoom, validName } from "../src/floraview/scene.js";
import { plantBounds, sampleRoom } from "../src/floraview/photo.js";

const original = { x: 0.5, y: 0.5, size: 0.47, rotation: 0 };
const layer = { id: 7, plantId: "pothos", original, x: 0.217, y: 0.82, size: 0.6812, rotation: -67.9 };
const items = [layer, { ...layer, id: 2, x: 0.43 }, { ...layer, id: 3, plantId: "snake-plant" }];
const photo = { source: new Blob(["PrivatePhoto"]), width: 4032, height: 3024, preview: "private" };
const scene = sceneFor("Study", photo, items, false);

test("version 1 stores normalized geometry in drawing order, stable instance IDs and reset positions", () => {
  const restored = checkScene(JSON.parse(JSON.stringify(scene)));
  assert.deepEqual(restored.layers, items);
  assert.notEqual(scene.layers[0].original, layer.original);
  assert.deepEqual(restored.layers.map(row => row.id), [7, 2, 3]);
  const image = { width: 800, height: 1000 };
  const box = plantBounds(layer, image, 1200, 900);
  const small = plantBounds(restored.layers[0], image, 300, 225);
  for (const key of Object.keys(box)) assert.equal(box[key], small[key] * 4);
  assert.equal(supported({ ...scene, layers: [] }), true);
});

test("photo retention is opt-in and metadata never embeds source files or paths", () => {
  assert.equal(sceneFor("Desk", photo, items).background, null);
  assert.equal(sceneFor("Desk", photo, items, true).background, "local");
  assert.equal(sceneFor("Desk", { ...photo, source: sampleRoom }, items).background, "sample-room");
  assert.equal(sceneFor("Desk", { ...photo, source: null }, items, true).background, null);
  assert.equal(JSON.stringify(scene).includes("private"), false);
  assert.throws(() => checkRoom({ type: "image/png", blob: photo.source }));
  assert.throws(() => checkRoom({ type: "image/png", blob: new Blob([], { type: "image/png" }) }));
  assert.throws(() => checkRoom({ type: "image/png", blob: "https://invalid/" }));
});

test("unsupported scenes, malformed coordinates, URLs and oversized saves fail closed", () => {
  assert.ok(validName("窗台"));
  for (const name of ["", " ", "line\nbreak", "X".repeat(limits.name + 1)]) assert.equal(validName(name), false);
  for (const change of [
    x => x.version++, x => x.source = "unknown", x => x.width = 0, x => x.height = 80000000,
    x => x.layers[0].x = NaN, x => x.layers[1].size = -1, x => x.layers[1].rotation = Infinity,
    x => x.layers[2].id = 7, x => x.layers[0].original.y = null, x => delete x.layers[1].original,
    x => x.layers[0].plantId = "../private.png", x => x.background = "https://invalid/room.jpg",
  ]) {
    const data = structuredClone(scene);
    change(data);
    assert.equal(supported(data), false);
  }
  assert.throws(() => sceneFor("Desk", photo, Array(limits.layers + 1).fill(layer)), { name: "LayerLimitError" });
  const missing = { ...layer, plantId: "retired-cutout" };
  assert.ok(supported({ ...scene, layers: [missing] }));
});

test("all 22 registered cutouts and previews exist locally with their source credits", async () => {
  assert.equal(new Set(cutouts.map(asset => asset.id)).size, 22);
  const credits = await readFile("public/images/plant-cutouts/CREDITS.md", "utf8");
  for (const asset of cutouts) {
    assert.match(asset.url, /^\/images\/plant-cutouts\/[a-z0-9-]+\.(png|webp)$/);
    for (const url of [asset.url, asset.previewUrl]) assert.ok((await stat("public" + url)).size > 0);
    if (asset.url.endsWith(".png")) assert.ok(credits.includes(asset.id + ".png"));
  }
  assert.match(credits, /CC BY 4.0/);
});

function library() {
  const source = { id: "first", revision: 3, payload: { ...scene, background: "local" } };
  const room = { type: "image/png", blob: new Blob(["local"], { type: "image/png" }) };
  const rows = { designs: new Map([[source.id, source]]), designPhotos: new Map([
    [source.id, { id: source.id, revision: 1, payload: room }],
  ]) };
  return { rows, source, room };
}

test("new saves and duplicates own their media only with consent and never change the source", () => {
  const { rows, source, room } = library();
  const action = { type: "duplicate", source, id: "second", name: "Hall" };
  const copy = planDesign(rows, action);
  assert.equal(copy.changes.length, 1);
  assert.equal(copy.changes[0].payload.background, null);
  assert.equal(source.payload.background, "local");
  const retained = planDesign(rows, { ...action, keep: true });
  assert.deepEqual(retained.changes.map(row => row.id), ["second", "second"]);
  assert.equal(retained.changes[0].payload, room);
  assert.equal(retained.changes[1].payload.name, "Hall");
  const layout = planDesign(rows, { type: "save", id: "entry", scene: { ...scene, name: "Kitchen" }, room });
  assert.equal(layout.changes.length, 1);
  assert.equal(layout.changes[0].kind, "designs");
  assert.deepEqual(planDesign(rows, { type: "remove", source }).changes.map(row =>
    [row.kind, row.expectedRevision, row.payload]), [["designs", 3, null], ["designPhotos", 1, null]]);
  rows.designPhotos.clear();
  assert.throws(() => planDesign(rows, { ...action, keep: true }), { name: "MissingRoomError" });
  assert.equal(planDesign(rows, action).changes.length, 1);
});

test("stale tabs, duplicate names, exhausted capacity and unsupported records cannot replace a design", () => {
  const { rows, source } = library();
  const action = { type: "duplicate", source, id: "second", name: "Hall" };
  assert.throws(() => planDesign(rows, { ...action, name: "STUDY" }), { name: "NameTakenError" });
  assert.throws(() => planDesign(rows, { ...action, id: source.id }), { name: "VersionError" });
  for (const type of ["rename", "duplicate", "remove"]) {
    assert.throws(() => planDesign(rows, { ...action, type, source: { ...source, revision: 2 } }), { name: "VersionError" });
  }
  const rename = planDesign(rows, { ...action, type: "rename" });
  assert.deepEqual(rename.changes, [{ kind: "designs", id: source.id, expectedRevision: 3,
    payload: { ...source.payload, name: "Hall" } }]);
  for (let i = 1; i < limits.designs; i++) rows.designs.set(String(i), { ...source, id: String(i) });
  assert.throws(() => planDesign(rows, action), { name: "DesignLimitError" });
  source.payload.version = 9;
  for (const type of ["rename", "duplicate", "remove"]) {
    assert.throws(() => planDesign(rows, { ...action, type }));
  }
});

test("translated design controls, messages and variables cover every localized editor", async () => {
  const read = path => readFile("src/" + path, "utf8");
  const keys = new Set();
  for (const path of ["floraview/DesignDialog.jsx", "pages/FloraViewPage.jsx"]) {
    for (const [, key] of (await read(path)).matchAll(/"([A-Z{][^"\n]*)"/g)) keys.add(key);
  }
  const slots = value => (value.match(/\{\w+\}/g) ?? []).sort();
  for (const lang of ["fr", "zh-Hans"]) {
    const dictionary = {};
    for (const section of ["interface", "site-info", "designs", "answers"]) {
      Object.assign(dictionary, JSON.parse(await read("i18n/catalogs/" + lang + "/" + section + ".json")));
    }
    for (const key of keys) {
      assert.ok(dictionary[key], lang + " " + key);
      assert.deepEqual(slots(dictionary[key]), slots(key));
    }
  }
});

test("optional media budget cannot block a layout-only copy", () => {
  const { rows, source } = library();
  const action = { type: "duplicate", source, id: "second", name: "Hall" };
  // Reuse immutable blob data to exercise the logical cap without decoding any images.
  const room = { type: "image/png", blob: new Blob([new Uint8Array(1024 * 1024)], { type: "image/png" }) };
  for (let i = 0; i < limits.total / room.blob.size; i++) rows.designPhotos.set(String(i), { payload: room });
  assert.throws(() => planDesign(rows, { ...action, keep: true }), { name: "RoomLimitError" });
  assert.equal(planDesign(rows, action).changes[0].payload.background, null);
});
