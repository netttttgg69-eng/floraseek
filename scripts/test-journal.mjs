// Local production files only. No personal files, network or live garden.
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { languages } from "../src/i18n/languages.js";
import { newSpecimen } from "../src/garden/records.js";
import { errors, open, fits, visitGarden, card, tabs, backup, close, download, preview } from "./garden-browser.mjs";

const seed = {
  format: "floraseek-garden", version: 2,
  specimens: ["Ivy", "Fern"].map(id => ({
    id, payload: { ...newSpecimen("pothos").payload, nickname: id, notes: "PrivateNote" },
  })),
  careSettings: [],
  schedules: [{ id: "water", payload: { specimenId: "Ivy", type: "water", label: "Soil", every: 1,
    unit: "weeks", scheduledOn: "2024-03-07", anchor: 29, snoozedUntil: "", sequence: 1, enabled: true } }],
  careEvents: [{ id: "Ivy:water:1", payload: { specimenId: "Ivy", scheduleId: "water", sequence: 1,
    type: "water", label: "Soil", action: "complete", on: "2024-02-29", due: "2024-02-29" } }],
};

const dialog = page => page.locator(".journal-dialog");
const timeline = page => page.locator(".journal-timeline");
const entries = page => timeline(page).locator("li");
const form = page => page.locator(".journal-form");
const field = (page, name) => form(page).locator('[name="' + name + '"]');
const attach = (page, data) => form(page).locator('input[type="file"]').setInputFiles(data);
const submit = page => form(page).locator('[type="submit"]').press("Enter");
const dates = page => entries(page).locator("time").evaluateAll(nodes => nodes.map(node => node.dateTime));
const add = page => timeline(page).locator(".primary").tap();
const edit = row => row.locator(".garden-actions button").first().click();
const item = (page, text) => entries(page).filter({ hasText: text });

async function enter(page, name = "Ivy") {
  await card(page, name).locator(".garden-journal").press("Enter");
  await timeline(page).waitFor();
}

async function restore(page, data) {
  await backup(page).click();
  await preview(page, data);
  await page.locator(".garden-backup .primary").click();
  await page.waitForSelector(".garden-tabs");
}

// A synthetic landscape JPEG with EXIF orientation 6 must become a portrait.
// The compressed copy should have the orientation baked in and no EXIF tag.
async function rotated(page) {
  const base64 = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 160;
    canvas.height = 80;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#0a8248";
    ctx.fillRect(0, 0, 80, 80);
    ctx.fillStyle = "#f5ab24";
    ctx.fillRect(80, 0, 80, 80);
    return canvas.toDataURL("image/jpeg").split(",")[1];
  });
  const jpeg = Buffer.from(base64, "base64");
  const tag = Buffer.from("ffe1002245786966000049492a0008000000010012010300010000000600000000000000", "hex");
  return { name: "PrivateNote.jpg", mimeType: "image/jpeg",
    buffer: Buffer.concat([jpeg.subarray(0, 2), tag, jpeg.subarray(2)]) };
}

async function remove(page, note) {
  await item(page, note).locator(".garden-actions button").last().tap();
  await dialog(page).locator(".journal-delete button").last().tap();
  await timeline(page).waitFor();
  await item(page, note).waitFor({ state: "detached" });
}

async function exercise({ code, prefix }, width) {
  const profile = await mkdtemp(join(tmpdir(), "floraseek-journal-"));
  let context;
  try {
    context = await open(profile, width, "America/Los_Angeles");
    let page = await context.newPage();
    await visitGarden(page, prefix);
    await restore(page, seed);
    await enter(page);
    await page.locator(".journal-empty").waitFor();
    await fits(page, code + "-journal-empty");
    const photo = await rotated(page);
    await add(page);
    assert.ok(await form(page).locator('[type="submit"]').isDisabled());
    await field(page, "on").fill("2024-02-29");
    await field(page, "note").fill("PrivateNote <b>葉</b> · février");
    await field(page, "heightCm").fill("12.25");
    await field(page, "leafCount").fill("0");
    await field(page, "careEventId").selectOption("Ivy:water:1");
    await attach(page, photo);
    const image = imageFor(page);
    await image.waitFor();
    await image.evaluate(img => img.decode());
    assert.deepEqual(await image.evaluate(img => [img.naturalWidth, img.naturalHeight]), [80, 160]);
    await fits(page, code + "-journal-editor");
    await submit(page);
    await item(page, "PrivateNote").waitFor();
    assert.equal(await entries(page).locator("b").count(), 0);
    assert.match(await entries(page).locator(".journal-event").innerText(), /Soil/);
    await add(page);
    await field(page, "on").fill("2024-03-10");
    await field(page, "note").fill("New growth");
    await field(page, "heightCm").fill("15.5");
    await field(page, "leafCount").fill("3");
    await attach(page, photo);
    await image.waitFor();
    await submit(page);
    await item(page, "New growth").waitFor();
    assert.deepEqual(await dates(page), ["2024-03-10", "2024-02-29"]);
    await timeline(page).locator("select").selectOption("old");
    assert.deepEqual(await dates(page), ["2024-02-29", "2024-03-10"]);
    await page.waitForFunction(() => {
      const photos = document.querySelectorAll(".journal-zoom img");
      return photos.length === 2 && [...photos].every(image => image.complete && image.naturalWidth === 80);
    });
    await fits(page, code + "-journal-timeline");
    await page.locator(".journal-zoom").first().tap();
    await dialog(page).locator(".journal-observation > img").waitFor();
    await dialog(page).locator(".garden-return").click();
    const tools = timeline(page).locator(":scope > .garden-actions button");
    await tools.nth(1).click();
    assert.deepEqual(await dialog(page).locator(".journal-change dd").allTextContents(),
      [code === "fr" ? "+3,25" : "+3.25", "+3"]);
    await page.waitForFunction(() => {
      const photos = document.querySelectorAll(".journal-comparison img");
      return photos.length === 2 && [...photos].every(image => image.complete && image.naturalHeight === 160);
    });
    await fits(page, code + "-journal-compare");
    await dialog(page).locator(".garden-return").click();
    const waiting = page.waitForEvent("download");
    await tools.last().click();
    const file = await waiting;
    const one = JSON.parse(await readFile(await file.path(), "utf8"));
    assert.equal(one.specimens.length, 1);
    assert.equal(one.version, 3);
    assert.equal(one.journal.length, 2);
    assert.equal(one.journalPhotos.length, 1);
    assert.equal(Buffer.from(one.journalPhotos[0].jpeg, "base64").includes("Exif"), false);
    assert.equal(one.careEvents[0].id, "Ivy:water:1");
    await page.keyboard.press("Escape");
    await page.waitForSelector(".garden-journal:focus");
    await enter(page, "Fern");
    assert.equal(await entries(page).count(), 0);
    await add(page);
    assert.equal(await field(page, "careEventId").count(), 0);
    await field(page, "note").fill("Text only");
    await attach(page, { ...photo, buffer: Buffer.from("<svg/>") });
    await form(page).locator("[role=alert]").waitFor();
    if (code === "en") {
      await attach(page, { ...photo, buffer: Buffer.alloc(12 * 1024 * 1024 + 1) });
      await form(page).getByText(/smaller photo/).waitFor();
    }
    await submit(page);
    await item(page, "Text only").waitFor();
    await close(page);
    const full = await download(page);
    assert.equal(full.journal.length, 3);
    assert.equal(full.journalPhotos.length, 1);
    assert.equal(full.specimens.length, 2);
    await context.close();

    context = await open(profile, width, "Asia/Tokyo");
    page = await context.newPage();
    await visitGarden(page, prefix);
    await enter(page);
    assert.deepEqual(await dates(page), ["2024-03-10", "2024-02-29"]);
    assert.equal(await entries(page).locator("img").count(), 2);
    const other = await context.newPage();
    await visitGarden(other, prefix);
    await enter(other);
    await edit(item(page, "New growth"));
    await field(page, "note").fill("Draft kept");
    await edit(item(other, "New growth"));
    await field(other, "note").fill("Edited");
    await submit(other);
    await item(other, "Edited").waitFor();
    await form(page).locator("[role=alert]").waitFor();
    assert.equal(await field(page, "note").inputValue(), "Draft kept");
    assert.ok(await form(page).locator('[type="submit"]').isDisabled());
    await other.close();
    await form(page).locator(":scope > .garden-actions .secondary").click();
    await remove(page, "Edited");
    assert.equal(await entries(page).locator("img").count(), 1);
    await close(page);
    assert.equal((await download(page)).journalPhotos.length, 1);
    await card(page, "Ivy").locator("button").last().click();
    await card(page, "Ivy").waitFor({ state: "detached" });
    await tabs(page).last().tap();
    await enter(page);
    assert.equal(await entries(page).count(), 1);
    assert.equal(await timeline(page).locator(".primary").count(), 0);
    await close(page);
    await context.close();

    context = await open(join(profile, "restored"), width);
    page = await context.newPage();
    await visitGarden(page, prefix);
    await backup(page).click();
    const invalid = structuredClone(full);
    invalid.journalPhotos[0].jpeg = invalid.journalPhotos[0].jpeg.slice(0, -8);
    await preview(page, invalid);
    await page.locator(".garden-backup [role=alert]").waitFor();
    assert.equal(await page.locator(".garden-backup .primary").count(), 0);
    // Deny only the last photo insert, after the parent, care and text writes.
    await page.evaluate(() => {
      const add = IDBObjectStore.prototype.add;
      IDBObjectStore.prototype.add = function (row) {
        if (row.kind === "journalPhotos") throw new DOMException("Full", "QuotaExceededError");
        return add.call(this, row);
      };
      window.recoverStorage = () => { IDBObjectStore.prototype.add = add; };
    });
    await preview(page, full);
    await page.locator(".garden-backup .primary").click();
    await page.locator(".garden-backup [role=alert]").waitFor();
    await close(page);
    assert.equal((await download(page)).specimens.length, 0);
    await page.evaluate(() => window.recoverStorage());
    await restore(page, full);
    const restored = await download(page);
    assert.deepEqual(restored.journal, full.journal);
    assert.deepEqual(restored.journalPhotos, full.journalPhotos);
    await backup(page).click();
    await preview(page, full);
    await page.locator(".garden-backup [role=status]").waitFor();
    assert.equal(await page.locator(".garden-backup .primary").count(), 0);
    await close(page);
    // Simulate one lost blob in this disposable restore profile. The
    // normal preview must offer repair even though no plants are missing.
    await page.evaluate(photoId => new Promise((resolve, reject) => {
      const request = indexedDB.open("floraseek-companion");
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const db = request.result;
        const tx = db.transaction("records", "readwrite");
        tx.objectStore("records").delete(["journalPhotos", photoId]);
        tx.onabort = () => reject(tx.error);
        tx.oncomplete = () => { db.close(); resolve(); };
      };
    }), full.journalPhotos[0].id);
    await enter(page);
    assert.equal(await entries(page).locator("img").count(), 0);
    await close(page);
    await restore(page, full);
    await page.waitForSelector("dialog", { state: "detached" });
    assert.deepEqual((await download(page)).journalPhotos, full.journalPhotos);
    await enter(page);
    await remove(page, "PrivateNote");
    await remove(page, "New growth");
    await close(page);
    assert.equal((await download(page)).journalPhotos.length, 0);
    await enter(page);
    await add(page);
    await field(page, "note").fill("Retry without a photo");
    await attach(page, photo);
    await imageFor(page).waitFor();
    await page.evaluate(() => {
      const add = IDBObjectStore.prototype.add;
      IDBObjectStore.prototype.add = function (row) {
        if (row.kind === "journal" && row.payload.photoId) throw new DOMException("Full", "QuotaExceededError");
        return add.call(this, row);
      };
    });
    await submit(page);
    await dialog(page).locator("[role=alert]").waitFor();
    assert.equal(await field(page, "note").inputValue(), "Retry without a photo");
    await form(page).locator(".journal-attachment button").last().click();
    await submit(page);
    await item(page, "Retry without a photo").waitFor();
    await close(page);
    assert.equal((await download(page)).journalPhotos.length, 0);
    console.log(code, width, "journal orientation, dates, comparison, shared photos, conflicts, quota and backup recovery passed");
  } finally {
    await context?.close();
    // Chrome may finish writing its temporary profile just after close.
    await rm(profile, { recursive: true, force: true, maxRetries: 5 });
  }
}

const imageFor = page => form(page).locator(".journal-attachment img");
for (const [i, language] of languages.entries()) await exercise(language, [1440, 320, 390][i]);
assert.deepEqual(errors, []);
