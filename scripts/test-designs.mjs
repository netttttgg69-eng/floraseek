// Isolated, offline Chrome. Only use synthetic rooms and the local sample.
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { languages } from "../src/i18n/languages.js";
import { exportSize } from "../src/floraview/photo.js";
import { errors, openBrowser as open, fits, close } from "./garden-browser.mjs";

const dialog = page => page.locator(".fv-design-dialog");
const done = page => dialog(page).waitFor({ state: "detached" });
const row = (page, name) => page.locator(".fv-design").filter({ has: page.getByRole("heading", { name, exact: true }) });
const field = page => dialog(page).locator('input[name="designName"]');
const primary = page => dialog(page).locator(".primary").click();
const library = page => page.locator(".fv-saved").click();
const toggle = page => dialog(page).getByRole("checkbox");
const tool = (page, index) => page.locator(".fv-tools button").nth(index).tap();

async function visit(context, prefix) {
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  await page.goto(prefix + "/floraview?plant=pothos");
  await page.waitForSelector("html[data-flower-theme]");
  await page.waitForSelector(".fv-sample");
  return page;
}

function watch(context) {
  context.on("request", request => {
    if (request.method() !== "GET" || /PrivateNote|PrivateRoom/.test(request.url())) errors.push("Unexpected data transfer");
  });
}

async function inspect(page) {
  return page.evaluate(() => new Promise((resolve, reject) => {
    const request = indexedDB.open("floraseek-companion");
    request.onsuccess = () => {
      const db = request.result;
      const read = db.transaction("records").objectStore("records").getAll();
      read.onsuccess = () => {
        const rows = read.result.filter(row => !row.deleted);
        const designs = Object.fromEntries(rows.filter(row => row.kind === "designs").map(row => [row.payload.name, row.payload]));
        const media = rows.filter(row => row.kind === "designPhotos").map(({ id, payload }) =>
          ({ id, type: payload.blob.type, bytes: payload.blob.size, file: payload.blob instanceof File }));
        resolve({ designs, media });
        db.close();
      };
      read.onerror = () => reject(read.error);
    };
  }));
}

async function png(page) {
  const waiting = page.waitForEvent("download");
  await page.locator(".fv-download").click();
  const file = await waiting;
  assert.equal(file.suggestedFilename(), "floraview.png");
  const data = await readFile(await file.path());
  assert.equal(data.toString("ascii", 1, 4), "PNG");
  return data;
}

async function save(page, name, keep = false) {
  await page.locator(".fv-save").press("Enter");
  await field(page).fill(name);
  if (keep) {
    assert.equal(await toggle(page).isChecked(), false);
    await toggle(page).check();
  }
  await field(page).press("Enter");
  await done(page);
}

async function reopen(page, name, replace = false) {
  await library(page);
  await row(page, name).locator(".fv-open").tap();
  if (replace) {
    await dialog(page).locator("strong").waitFor();
    await primary(page);
  }
  await done(page);
  await page.waitForSelector(".fv-canvas canvas");
}

async function moveByTouch(page) {
  const stage = page.locator(".konvajs-content");
  await stage.scrollIntoViewIfNeeded();
  const rect = await stage.boundingBox();
  const client = await page.context().newCDPSession(page);
  for (const [type, offset] of [["touchStart", 0], ["touchMove", 12], ["touchMove", 32], ["touchEnd", 32]]) {
    await client.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] :
      [{ x: rect.x + rect.width / 2 + offset, y: rect.y + rect.height / 2 }] });
  }
  await client.detach();
}

async function sample(page, code) {
  await page.locator(".fv-sample").tap();
  await page.waitForSelector(".fv-canvas canvas");
  await page.waitForSelector(".fv-scene li");
  await moveByTouch(page);
  await page.locator(".fv-canvas").press("Shift+ArrowUp");
  await tool(page, 1);
  await tool(page, 3);
  await page.locator(".fv-specimen").nth(1).tap();
  await page.locator(".fv-scene li").nth(1).waitFor();
  await tool(page, 4);
  await fits(page, "editor-" + code);
  const reference = await png(page);
  await save(page, "Window");
  assert.ok(await page.locator(".fv-save").evaluate(node => node === document.activeElement));
  const { designs, media } = await inspect(page);
  assert.equal(designs.Window.background, "sample-room");
  assert.equal(media.length, 0);
  const [back, front] = designs.Window.layers;
  assert.deepEqual([back.plantId, front.plantId], ["snake-plant", "pothos"]);
  assert.equal(front.rotation, 15);
  assert.ok(front.x > 0.5 && front.y < 0.5 && front.size > 0.47, JSON.stringify(front));
  await library(page);
  await row(page, "Window").locator(".fv-duplicate").click();
  await field(page).fill("window");
  await primary(page);
  await dialog(page).getByRole("alert").waitFor();
  await field(page).fill("Second");
  await primary(page);
  await row(page, "Second").locator(".fv-rename").click();
  await field(page).fill("Corner");
  await primary(page);
  await row(page, "Corner").waitFor();
  await fits(page, "library-" + code);
  await row(page, "Window").locator(".fv-open").tap();
  await dialog(page).locator("strong").waitFor();
  await page.keyboard.press("Escape");
  await done(page);
  assert.ok((await png(page)).equals(reference), "Cancelling must keep the current canvas");
  return reference;
}

async function acrossSizes(profile, { code, prefix }, width, next, softwareCanvas = false) {
  let context = await open(profile, width);
  watch(context);
  try {
    const editor = await visit(context, prefix);
    const reference = await sample(editor, code);
    const before = await inspect(editor);
    await context.close();
    context = await open(profile, next, { softwareCanvas });
    watch(context);
    const page = await visit(context, prefix);
    await reopen(page, "Corner");
    assert.deepEqual(await inspect(page), before, "Reopening changed the stored scene");
    const restored = await png(page);
    assert.ok(restored.equals(reference),
      `${code} ${width} → ${next} (${softwareCanvas ? "software" : "default"} canvas) changed PNG after restart (${reference.length} → ${restored.length} bytes)`);
    await page.setViewportSize({ width: 844, height: 390 });
    await fits(page, "rotated-" + code);
    assert.ok((await png(page)).equals(reference), "Landscape must match portrait");
    await page.locator(".fv-add").click();
    await page.locator(".fv-scene li").nth(2).waitFor();
    await save(page, "Revised");
    const { designs } = await inspect(page);
    assert.deepEqual(designs.Window.layers, designs.Corner.layers);
    assert.deepEqual(designs.Revised.layers.map(item => item.id), [2, 1, 3]);
    console.log(code, width, next, "touch drag, keyboard, rotation, reorder, duplicate, rename, restart and exact PNG match passed");
  } finally { await context.close(); }
}

async function isolated(run) {
  const profile = await mkdtemp(join(tmpdir(), "floraseek-designs-"));
  try { await run(profile); }
  finally { await rm(profile, { recursive: true, force: true }); }
}

// Produce a local test file without asking for file-system or camera access.
async function upload(page, width, height) {
  await page.locator('.fv-page input[type="file"]').first().evaluate(async (input, [w, h]) => {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#e2cdb7";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#f8f8f0";
    ctx.fillRect(0.1 * w, 0.15 * h, 0.35 * w, 0.46 * h);
    ctx.fillStyle = "#53372c";
    ctx.fillRect(0, 0.7 * h, w, 0.3 * h);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", 0.9));
    canvas.width = canvas.height = 1;
    const files = new DataTransfer();
    files.items.add(new File([blob], "PrivateRoom.jpg", { type: blob.type }));
    input.files = files.files;
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }, [width, height]);
  await page.waitForSelector(".fv-preview");
  const side = await page.locator(".fv-preview").evaluate(el => Math.max(el.width, el.height));
  assert.equal(side, Math.min(1800, Math.max(width, height)));
  await page.locator(".fv-confirm .primary").click();
  await page.waitForSelector(".fv-canvas canvas");
}

async function media(profile) {
  let context = await open(profile, 390);
  watch(context);
  try {
    let page = await visit(context, "");
    await upload(page, 640, 880);
    await page.waitForSelector(".fv-scene li");
    await tool(page, 2);
    await save(page, "Unattached");
    const start = await inspect(page);
    assert.equal(start.media.length, 0);
    assert.equal(start.designs.Unattached.background, null);
    await reopen(page, "Unattached", true);
    await page.waitForSelector(".fv-layout-hint");
    const plain = await png(page);
    assert.equal(plain.readUInt32BE(16), 640);
    assert.equal(plain.readUInt32BE(20), 880);

    // The replacement exceeds the full export pixel budget.
    await upload(page, 4800, 3600);
    const reference = await png(page);
    assert.deepEqual({ width: reference.readUInt32BE(16), height: reference.readUInt32BE(20) },
      exportSize({ width: 4800, height: 3600 }));
    await page.locator(".fv-save").click();
    await field(page).fill("PrivateRoom");
    assert.equal(await toggle(page).isChecked(), false);
    await toggle(page).check();
    await fits(page, "room-save");
    await primary(page);
    await done(page);
    const original = await inspect(page);
    assert.equal(original.media.length, 1);
    assert.equal(original.media[0].type, "image/png");
    assert.equal(original.media[0].file, false);
    assert.ok(original.media[0].bytes < 32 * 1024 * 1024);
    assert.equal(original.designs.PrivateRoom.background, "local");
    assert.equal(JSON.stringify(original.designs).includes(".jpg"), false);
    assert.deepEqual(original.designs.PrivateRoom.layers, start.designs.Unattached.layers);
    await context.close();
    context = await open(profile, 1440);
    watch(context);
    page = await visit(context, "");
    await reopen(page, "PrivateRoom");
    const restored = await png(page);
    assert.ok(restored.equals(reference), "Retained large-room PNG must match the reference scene");
    await library(page);
    for (const [label, consent] of [["No photo", false], ["Second photo", true]]) {
      await row(page, "PrivateRoom").locator(".fv-duplicate").click();
      await field(page).fill(label);
      assert.equal(await toggle(page).isChecked(), false);
      if (consent) await toggle(page).check();
      await primary(page);
      await row(page, label).waitFor();
    }
    const copies = await inspect(page);
    assert.equal(copies.designs["No photo"].background, null);
    assert.equal(copies.designs["Second photo"].background, "local");
    assert.equal(copies.media.length, 2);
    await row(page, "Second photo").locator(".fv-remove").click();
    await dialog(page).locator("strong").waitFor();
    await primary(page);
    await row(page, "PrivateRoom").waitFor();
    assert.deepEqual((await inspect(page)).media, original.media);
    await close(page);
    // Simulate failure after the photo write but before the design commit.
    await page.evaluate(() => {
      const add = IDBObjectStore.prototype.add;
      IDBObjectStore.prototype.add = function (record, ...params) {
        if (record.kind === "designs") {
          IDBObjectStore.prototype.add = add;
          throw new DOMException("Full", "QuotaExceededError");
        }
        return add.call(this, record, ...params);
      };
    });
    const before = await inspect(page);
    await page.locator(".fv-save").click();
    await field(page).fill("Recovered");
    await toggle(page).check();
    await primary(page);
    await dialog(page).getByRole("alert").waitFor();
    assert.match(await dialog(page).getByRole("alert").innerText(), /Storage is full/);
    assert.deepEqual(await inspect(page), before);
    await toggle(page).uncheck();
    await primary(page);
    await done(page);
    assert.equal((await inspect(page)).designs.Recovered.background, null);
    assert.ok((await png(page)).equals(reference));
    assert.equal(page.url().includes("PrivateRoom"), false);
    console.log("17.28 MP upload, photo replacement, bounded preview, opt-in retention, exact PNG restart, duplicate, deletion and quota rollback passed");
  } finally { await context.close(); }
}

async function recovery(profile) {
  const context = await open(profile, 390);
  watch(context);
  try {
    const page = await visit(context, "");
    await page.locator(".fv-sample").click();
    await page.waitForSelector(".fv-scene li");
    await save(page, "Original");
    const other = await visit(context, "");
    await library(other);
    await row(other, "Original").locator(".fv-rename").click();
    await field(other).fill("Outdated");
    await library(page);
    await row(page, "Original").locator(".fv-rename").click();
    await field(page).fill("Latest");
    await primary(page);
    await row(page, "Latest").waitFor();
    await primary(other);
    await dialog(other).getByRole("alert").waitFor();
    await dialog(other).getByRole("alert").locator("button").click();
    await row(other, "Latest").waitFor();
    await other.close();
    await close(page);

    // Seed a future schema, an absent room and a retired cutout in this
    // disposable profile. The UI must preserve them while offering recovery.
    await page.evaluate(() => new Promise((resolve, reject) => {
      const request = indexedDB.open("floraseek-companion");
      request.onsuccess = () => {
        const db = request.result;
        const transaction = db.transaction("records", "readwrite");
        transaction.oncomplete = () => { db.close(); resolve(); };
        transaction.onabort = () => reject(transaction.error);
        const store = transaction.objectStore("records");
        const cursor = store.getAll();
        cursor.onsuccess = () => {
          const base = cursor.result.find(row => row.kind === "designs");
          const layer = base.payload.layers[0];
          const fixtures = {
            Future: { version: 99 },
            Unavailable: { background: "local", layers: [layer, { ...layer, id: 42, plantId: "retired" }] },
          };
          for (const [name, values] of Object.entries(fixtures)) {
            store.add({ ...base, id: name, payload: { ...base.payload, name, ...values } });
          }
        };
      };
    }));
    const before = await inspect(page);
    await library(page);
    await row(page, "Future").waitFor();
    assert.equal(await row(page, "Future").locator("button").count(), 0);
    await row(page, "Unavailable").locator(".fv-open").click();
    await dialog(page).locator("strong").waitFor();
    await primary(page);
    await dialog(page).locator(".fv-retry").waitFor();
    assert.match(await dialog(page).innerText(), /background could not be opened/);
    assert.match(await dialog(page).innerText(), /Unavailable plant cutouts · 1/);
    await fits(page, "recovery");
    await dialog(page).locator(".fv-retry").click();
    await primary(page);
    await done(page);
    await page.waitForSelector(".fv-layout-hint");
    assert.equal(await page.locator(".fv-scene li").count(), 1);
    assert.deepEqual(await inspect(page), before);
    await save(page, "Rescued");
    const after = await inspect(page);
    assert.deepEqual(after.designs.Unavailable, before.designs.Unavailable);
    assert.deepEqual(after.designs.Future, before.designs.Future);
    assert.equal(after.designs.Rescued.layers.length, 1);
    assert.equal(after.designs.Rescued.background, null);
    await page.reload();
    await page.waitForSelector("html[data-flower-theme]");
    await page.evaluate(() => {
      Object.defineProperty(window, "indexedDB", { get() { throw new DOMException("Blocked", "SecurityError"); } });
    });
    await library(page);
    await dialog(page).getByRole("alert").waitFor();
    await close(page);
    await page.locator(".fv-sample").click();
    await page.waitForSelector(".fv-scene li");
    await tool(page, 1);
    await page.locator(".fv-save").click();
    await field(page).fill("Cannot save");
    await primary(page);
    await dialog(page).getByRole("alert").waitFor();
    await close(page);
    assert.ok((await png(page)).length > 1000);
    await page.reload();
    assert.deepEqual(await inspect(page), after);
    console.log("Stale tabs, unsupported designs, missing assets, recovery copies and session editing with blocked storage passed");
  } finally { await context.close(); }
}

// A restart can switch the browser's canvas backend even on the same device.
// Exercise that transition explicitly in addition to the ordinary restarts.
await isolated(profile => acrossSizes(profile, languages[0], 1440, 390, true));
console.log("Default to software canvas restart reproduced the exact PNG");
await isolated(recovery);
await isolated(media);

for (const [index, lang] of languages.entries()) {
  await isolated(profile => acrossSizes(profile, lang, [1440, 320, 390][index], [390, 768, 1440][index]));
}
assert.deepEqual(errors, []);
