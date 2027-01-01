// Synthetic, isolated, local production files only. No plant data leaves the browser.
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { newSpecimen } from "../src/garden/records.js";
import { newEntry } from "../src/garden/journal.js";
import { languages } from "../src/i18n/languages.js";
import { origin, errors, open, fits, visitGarden, backup, preview, download, close } from "./garden-browser.mjs";

const local = "https://localhost";
const privateMarker = /PrivateNote|PrivatePhoto|PrivateEntry|PrivatePlant/i;
const start = page => page.locator("header .garden-doctor");
const panel = page => page.locator(".doctor-dialog");
const field = (page, name) => panel(page).locator('[name="' + name + '"]');
const submit = page => panel(page).locator('button[type="submit"]').tap();
const history = page => panel(page).locator(".doctor-history").click();
const result = (page, code) => page.waitForSelector('.doctor-findings[data-outcome="' + code + '"]');
const edit = page => page.locator(".doctor-edit").click();
const saved = page => page.waitForSelector(".doctor-new");

async function isolated(width, run, host = local) {
  const profile = await mkdtemp(join(tmpdir(), "floraseek-doctor-"));
  let context;
  try {
    context = await open(profile, width, undefined, host);
    context.setDefaultTimeout(15000);
    context.on("request", request => {
      if (request.method() !== "GET" || privateMarker.test(request.url()) || request.postData()) errors.push("Unexpected transfer");
    });
    context.on("page", page => {
      page.on("console", msg => { if (privateMarker.test(msg.text())) errors.push("Private log"); });
      page.on("framenavigated", frame => { if (privateMarker.test(frame.url())) errors.push("Private URL"); });
    });
    await run(await context.newPage(), context);
  } finally {
    await context?.close();
    await rm(profile, { recursive: true, force: true });
  }
}

async function inspect(page) {
  return page.evaluate(() => new Promise((resolve, reject) => {
    const request = indexedDB.open("floraseek-companion");
    request.onsuccess = () => {
      const db = request.result;
      const read = db.transaction("records").objectStore("records").getAll();
      read.onsuccess = () => {
        resolve(read.result.filter(row => row.kind === "doctor").map(row => ({
          deleted: row.deleted, payload: row.payload, type: row.payload?.photo?.type,
          original: row.payload?.photo instanceof File, size: row.payload?.photo?.size,
        })));
        db.close();
      };
      read.onerror = () => reject(read.error);
    };
  }));
}

async function fill(page) {
  await field(page, "setting").selectOption("indoor");
  await field(page, "moisture").selectOption("wet");
  await field(page, "light").selectOption("dim");
  await field(page, "pace").selectOption("steady");
  await page.locator('[value="yellow"]').check();
  await field(page, "note").fill("PrivateNote");
}

async function attach(page) {
  await panel(page).locator('input[type="file"]').evaluate(async input => {
    const canvas = document.createElement("canvas");
    canvas.width = 240;
    canvas.height = 150;
    const context = canvas.getContext("2d");
    context.fillStyle = "#195036";
    context.fillRect(0, 0, 120, 75);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
    const files = new DataTransfer();
    files.items.add(new File([blob], "PrivatePhoto.png", { type: blob.type }));
    input.files = files.files;
    input.dispatchEvent(new Event("change", { bubbles: true }));
  });
  await page.locator(".doctor-photo").evaluate(node => node.decode());
}

async function remove(page) {
  await page.locator(".doctor-remove").click();
  await panel(page).locator(".primary").click();
  await page.waitForSelector(".doctor-empty");
}

async function localized(page, { code, prefix }, width) {
  await visitGarden(page, prefix);
  await start(page).press("Enter");
  await page.waitForSelector(".doctor-form");
  assert.ok(await panel(page).evaluate(el => el.matches(":modal") && el.contains(document.activeElement)));
  await fits(page, "form-" + code);
  await submit(page);
  await result(page, "insufficient");
  await edit(page);
  await fill(page);
  await submit(page);
  await result(page, "ambiguous");
  assert.equal(await page.locator(".doctor-pattern").count(), 2);
  assert.equal(await page.locator('.doctor-pattern a[referrerpolicy="no-referrer"]').count(), 2);
  await panel(page).locator(".doctor-preview").waitFor();
  assert.equal(await panel(page).evaluate(node => node.scrollTop), 0);
  await fits(page, "result-" + code);
  await edit(page);
  await field(page, "moisture").selectOption("mixed");
  await submit(page);
  await result(page, "conflict");
  assert.equal(await page.locator(".doctor-pattern").count(), 0);
  await edit(page);
  await field(page, "pace").selectOption("rapid");
  await submit(page);
  await result(page, "rapid");
  assert.equal(await page.locator(".doctor-pattern").count(), 0);
  assert.deepEqual(await inspect(page), []);
  await edit(page);
  await field(page, "pace").selectOption("steady");
  await field(page, "moisture").selectOption("usual");
  await panel(page).locator('input[type="file"]').setInputFiles({
    name: "PrivatePhoto.jpg", mimeType: "image/jpeg", buffer: Buffer.from("invalid"),
  });
  await panel(page).getByRole("alert").waitFor();
  await submit(page);
  await result(page, "possible");
  await page.locator(".doctor-save").click();
  await saved(page);
  const [entry] = await inspect(page);
  assert.equal(entry.payload.note, "PrivateNote");
  assert.equal(entry.payload.photo, null);
  await page.keyboard.press("Escape");
  await start(page).waitFor();
  assert.ok(await start(page).evaluate(el => el === document.activeElement));
  await visitGarden(page, prefix);
  await start(page).tap();
  await history(page);
  await page.locator(".doctor-row").click();
  assert.equal(await page.locator(".doctor-note").textContent(), "PrivateNote");
  await fits(page, "history-" + code);
  await remove(page);
  const [removed] = await inspect(page);
  assert.equal(removed.payload, null);
  assert.equal(removed.deleted, true);
  assert.equal(new URL(page.url()).pathname, prefix + "/my-garden");
  console.log(code, width, "text, ambiguity, conflicting evidence, escalation, failed photo, private history and deletion passed");
}

async function linkAndSave(page, context) {
  const { id, payload } = newEntry("plant", "2024-07-23");
  const seed = {
    format: "floraseek-garden", version: 3,
    specimens: ["plant", "other"].map(key => ({ id: key, payload: {
      ...newSpecimen("pothos").payload, nickname: key === "plant" ? "PrivatePlant" : "Fern",
    } })),
    journal: [{ id, payload: { ...payload, note: "PrivateEntry" } }],
    journalPhotos: [], schedules: [], careSettings: [], careEvents: [],
  };
  await visitGarden(page, "");
  await backup(page).click();
  await preview(page, seed);
  await page.locator(".garden-backup .primary").click();
  await page.waitForSelector(".garden-tabs");
  const before = await download(page);
  const button = (tab, name) => tab.locator(".garden-card").filter({ hasText: name }).locator(".garden-doctor");
  await button(page, "PrivatePlant").tap();
  await page.locator(".doctor-link-journal").click();
  await field(page, "journal").selectOption(id);
  await fill(page);
  await attach(page);
  await submit(page);
  assert.equal(await field(page, "keep").isChecked(), false);
  await page.locator(".doctor-save").click();
  await saved(page);
  const [first] = await inspect(page);
  assert.equal(first.payload.photo, null);
  assert.equal(first.payload.specimenId, "plant");
  assert.equal(first.payload.journalId, id);
  assert.doesNotMatch(JSON.stringify(first), /PrivateEntry|PrivatePlant|PrivatePhoto/);
  await history(page);
  await page.locator(".doctor-row").click();
  await page.getByText(/PrivateEntry/).waitFor();
  await remove(page);
  await page.locator(".doctor-back").click();
  await page.waitForSelector(".doctor-form");
  await fill(page);
  await attach(page);
  await submit(page);
  await field(page, "keep").check();

  // A failed write cannot create partial history or discard a draft.
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (row, ...args) {
      if (row.kind === "doctor") {
        IDBObjectStore.prototype.put = put;
        throw new DOMException("Quota", "QuotaExceededError");
      }
      return put.call(this, row, ...args);
    };
  });
  await page.locator(".doctor-save").click();
  await panel(page).getByRole("alert").waitFor();
  assert.equal((await inspect(page)).filter(r => !r.deleted).length, 0);
  await page.locator(".doctor-save").click();
  await saved(page);
  const photo = (await inspect(page)).find(r => !r.deleted);
  assert.equal(photo.type, "image/jpeg");
  assert.ok(photo.size > 0 && photo.size <= 2 * 1024 * 1024);
  assert.equal(photo.original, false);
  await close(page);
  assert.deepEqual(await download(page), before);

  await page.reload();
  await button(page, "Fern").click();
  await history(page);
  await page.waitForSelector(".doctor-empty");
  await close(page);
  await button(page, "PrivatePlant").click();
  await history(page);
  await page.locator(".doctor-row").click();
  await page.locator(".doctor-photo").evaluate(node => node.decode());
  const other = await context.newPage();
  await visitGarden(other, "");
  await start(other).click();
  await history(other);
  await other.locator(".doctor-row").click();
  await other.locator(".doctor-remove").click();
  await remove(page);
  await panel(other).locator(".primary").click();
  await panel(other).getByRole("alert").waitFor();
  await other.locator(".doctor-remove").waitFor({ state: "detached" });
  await other.close();
  assert.ok((await inspect(page)).every(r => r.deleted && r.payload === null));
  await close(page);
  assert.deepEqual(await download(page), before);
  console.log("Plant isolation, journal references, photo opt-in, quota retry, reload, deletion conflict and independent backups passed");
}

await isolated(390, linkAndSave);

await isolated(390, async page => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "indexedDB", { get() { throw new DOMException("Denied", "SecurityError"); } });
  });
  await page.goto("/my-garden");
  await page.locator(".garden > .empty-state").waitFor();
  await start(page).click();
  await fill(page);
  await submit(page);
  await result(page, "ambiguous");
  await page.locator(".doctor-save").click();
  await panel(page).getByRole("alert").waitFor();
  await history(page);
  await panel(page).getByRole("alert").waitFor();
  await page.locator(".doctor-back").click();
  await result(page, "ambiguous");
  await edit(page);
  assert.equal(await field(page, "note").inputValue(), "PrivateNote");
  console.log("Storage denied, review and draft recovery still work");
});

for (const [index, lang] of languages.entries()) {
  const width = [1440, 320, 390][index];
  await isolated(width, page => localized(page, lang, width));
}

const publicCopy = {
  en: ["cannot diagnose disease", "Nothing is uploaded", "Guidance is under review"],
  fr: ["ne peut pas diagnostiquer", "Rien n’est envoyé en ligne", "en cours de révision"],
  "zh-Hans": ["无法诊断植物疾病", "均不会上传", "正在审核"],
};
for (const { code, prefix } of languages) {
  await isolated(code === "fr" ? 320 : 390, async page => {
    await visitGarden(page, prefix);
    await start(page).click();
    const [limit, privacy, notice] = publicCopy[code];
    const text = await panel(page).locator(".doctor-form").innerText();
    assert.ok(text.includes(limit) && text.includes(privacy), code);
    await fill(page);
    for (const pace of ["steady", "rapid"]) {
      if (pace === "rapid") {
        await edit(page);
        await field(page, "pace").selectOption(pace);
      }
      await submit(page);
      await result(page, "review");
      assert.ok((await panel(page).locator(".doctor-findings").innerText()).includes(notice), code);
      assert.equal(await panel(page).locator(".doctor-preview, .doctor-pattern").count(), 0);
      await fits(page, "public-" + code + "-" + pace);
    }
    assert.deepEqual(await inspect(page), []);
    console.log(code, "public review notice, privacy and withheld suggestions passed");
  }, origin);
}

assert.deepEqual(errors, []);
