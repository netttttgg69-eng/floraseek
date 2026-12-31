// Isolated, offline Chrome. Only use synthetic rooms and the local sample.
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { languages } from "../src/i18n/languages.js";
import { exportSize } from "../src/floraview/photo.js";
import { errors, open, fits, close } from "./garden-browser.mjs";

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

async function acrossSizes(profile, { code, prefix }, width, next) {
  let context = await open(profile, width);
  watch(context);
  try {
    const reference = await sample(await visit(context, prefix), code);
    await context.close();
    context = await open(profile, next);
    watch(context);
    const page = await visit(context, prefix);
    await reopen(page, "Corner");
    assert.ok((await png(page)).equals(reference), "Restart and resize must reproduce the reference PNG");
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

for (const [index, lang] of languages.entries()) {
  await isolated(profile => acrossSizes(profile, lang, [1440, 320, 390][index], [390, 768, 1440][index]));
}
assert.deepEqual(errors, []);
