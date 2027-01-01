// Only disposable profiles containing generated data. An older build, if supplied,
// must be a trusted local dist directory. Never open a live site or a real backup.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { databaseName } from "../src/storage/companion.js";
import { newSpecimen } from "../src/garden/records.js";
import { FLOWERBUCKS_STORAGE_KEY, LEDGER_KEY, STAGE_KEY } from "../src/utils/flowerBucks.js";
import { SAVED_PLANTS_KEY } from "../src/utils/savedPlants.js";
import { COMPARISON_KEY } from "../src/utils/comparison.js";
import { backup, card, close, download, errors, open, origin, preview, visitGarden } from "./garden-browser.mjs";

const prior = process.env.FLORASEEK_PREVIOUS_DIST;
const legacy = process.env.FLORASEEK_LEGACY_DIST;
const perennial = "amsonia-tabernaemontana";
const seed = {
  format: "floraseek-garden", version: 2,
  specimens: ["Fern", "Ivy"].map(id => ({ id, payload: { ...newSpecimen(id === "Ivy" ? perennial : "pothos").payload,
    nickname: id, archived: id === "Fern", notes: "PrivateNote · décembre · 新叶" } })),
  careSettings: [],
  schedules: [{ id: "water", payload: { specimenId: "Ivy", type: "water", label: "Soil", every: 1,
    unit: "weeks", scheduledOn: "2024-03-07", anchor: 29, snoozedUntil: "", sequence: 1, enabled: true } }],
  careEvents: [{ id: "Ivy:water:1", payload: { specimenId: "Ivy", scheduleId: "water", sequence: 1,
    type: "water", label: "Soil", action: "complete", on: "2024-02-29", due: "2024-02-29" } }],
};

// The same specimen must stay editable on a client that predates its species.
// Returning to a current build should resolve the original ID again.
async function verifyPlant(page, build = "dist") {
  const available = existsSync(join(build, "plants", perennial, "index.html"));
  if (build === "dist") assert.ok(available, "Missing approved perennial");
  const plant = card(page, "Ivy");
  if (available) {
    await plant.locator('a[href="/plants/' + perennial + '"]').waitFor();
    await plant.locator("img").evaluate(image => image.decode());
  } else {
    await plant.getByText("Unavailable in this catalogue · " + perennial).waitFor();
  }
}

async function session(profile, build, run) {
  const context = await open(profile, 1100, "America/Los_Angeles", origin, build);
  try {
    context.setDefaultTimeout(15000);
    const page = await context.newPage();
    await visitGarden(page, "");
    return await run(page);
  } finally { await context.close(); }
}

async function restore(page, file) {
  await backup(page).click();
  await preview(page, file);
  await page.locator(".garden-backup .primary").click();
  await card(page, "Ivy").waitFor();
}

async function attach(input) {
  await input.evaluate(async node => {
    const canvas = document.createElement("canvas");
    canvas.width = 240;
    canvas.height = 160;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#537e61";
    ctx.fillRect(0, 0, 120, 80);
    const blob = await new Promise(resolve => canvas.toBlob(resolve));
    const files = new DataTransfer();
    files.items.add(new File([blob], "PrivateNote.png", { type: blob.type }));
    node.files = files.files;
    node.dispatchEvent(new Event("change", { bubbles: true }));
  });
}

async function journal(page, note, photo = false) {
  await card(page, "Ivy").locator(".garden-journal").click();
  await page.locator(".journal-timeline .primary").click();
  const form = page.locator(".journal-form");
  await form.locator('[name="note"]').fill(note);
  if (photo) {
    await form.locator('[name="careEventId"]').selectOption("Ivy:water:1");
    await attach(form.locator('input[type="file"]'));
    await form.locator(".journal-attachment img").waitFor();
  }
  await form.locator('[type="submit"]').click();
  await page.locator(".journal-timeline li").filter({ hasText: note }).waitFor();
  await close(page);
}

async function extras(page) {
  await page.evaluate(([keys, id]) => {
    for (const key of keys) localStorage.setItem(key, JSON.stringify(["pothos", id, "unavailable-id"]));
  }, [[SAVED_PLANTS_KEY, COMPARISON_KEY], perennial]);
  await page.locator(".flowerbuck-balance-button").click();
  await page.locator('[data-section="achievements"]').click();
  await page.locator(".reward-enable").click();
  await page.locator(".reward-review .primary").click();
  await page.locator(".reward-rule .primary").first().click();
  await page.locator(".reward-pause").click();
  await page.locator(".reward-paused").waitFor();
  await close(page);

  await card(page, "Ivy").locator(".garden-doctor").click();
  const form = page.locator(".doctor-form");
  await form.locator('[name="note"]').fill("PrivateNote history");
  await form.locator('[value="yellow"]').check();
  await attach(form.locator('input[type="file"]'));
  await form.locator(".doctor-photo").waitFor();
  await form.locator('[type="submit"]').click();
  await page.locator('[name="keep"]').check();
  await page.locator(".doctor-save").click();
  await page.locator(".doctor-new").waitFor();
  await close(page);

  await page.goto("/floraview?plant=pothos");
  await page.waitForSelector("html[data-flower-theme]");
  await attach(page.locator('.fv-page input[type="file"]').first());
  await page.locator(".fv-confirm .primary").click();
  await page.locator(".fv-scene li").waitFor();
  await page.locator(".fv-save").click();
  await page.locator('[name="designName"]').fill("PrivateNote room");
  await page.locator(".fv-design-dialog").getByRole("checkbox").check();
  await page.locator(".fv-design-dialog .primary").click();
  await page.locator(".fv-design-dialog").waitFor({ state: "detached" });
  await visitGarden(page, "");
}

// Compare the complete record envelopes, including revisions, and actual media bytes.
// Reading without a version lets the test inspect an intentionally newer DB.
async function snapshot(page) {
  return page.evaluate(async ([name, keys]) => {
    const read = request => new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const db = await read(indexedDB.open(name));
    const rows = await read(db.transaction("records").objectStore("records").getAll());
    db.close();
    for (const { payload } of rows) {
      for (const [key, value] of Object.entries(payload ?? {})) {
        if (value instanceof Blob) {
          const bytes = await crypto.subtle.digest("SHA-256", await value.arrayBuffer());
          payload[key] = { type: value.type, size: value.size, digest: Array.from(new Uint8Array(bytes)) };
        }
      }
    }
    return { version: db.version, rows, preferences: keys.map(k => localStorage.getItem(k)) };
  }, [databaseName, [SAVED_PLANTS_KEY, COMPARISON_KEY, FLOWERBUCKS_STORAGE_KEY, LEDGER_KEY, STAGE_KEY]]);
}

async function upgrade(page, abort) {
  return page.evaluate(([name, abort]) => new Promise((resolve, reject) => {
    const request = indexedDB.open(name, 2);
    request.onblocked = () => reject(new Error("Open client did not release version 1"));
    request.onupgradeneeded = () => {
      if (!abort) return;
      const tx = request.transaction;
      // Exercise a failed upgrade after a write has actually succeeded.
      tx.objectStore("records").delete(["specimens", "Ivy"]).onsuccess = () => tx.abort();
    };
    request.onerror = () => resolve(request.error.name);
    request.onsuccess = () => { request.result.close(); resolve("upgraded"); };
  }), [databaseName, abort]);
}

if (prior) {
  const entry = async dist => (await readFile(join(dist, "index.html"), "utf8")).match(/src="(\/assets\/index-[^"]+\.js)"/)?.[1];
  const old = await entry(prior);
  assert.ok(old && old !== await entry("dist"), "Provide a distinct local Floraseek build");
  console.log("Using prior local entry", old);
}

const profile = await mkdtemp(join(tmpdir(), "floraseek-rollback-"));
try {
  const { before, file } = await session(profile, "dist", async page => {
    await restore(page, seed);
    await verifyPlant(page);
    await journal(page, "PrivateNote new", true);
    await extras(page);
    const before = await snapshot(page);
    assert.equal(before.version, 1);
    assert.deepEqual(before.rows.map(row => row.kind), [
      "careEvents", "designPhotos", "designs", "doctor", "journal", "journalPhotos", "schedules", "specimens", "specimens",
    ]);
    for (const kind of ["designPhotos", "doctor", "journalPhotos"]) {
      const payload = before.rows.find(row => row.kind === kind).payload;
      assert.ok((payload.photo ?? payload.blob).size > 0);
    }
    assert.ok(before.preferences.slice(0, 4).every(Boolean));
    assert.equal(before.preferences[4], null);
    const file = await download(page);
    assert.equal(file.version, 3);
    assert.equal(file.journalPhotos.length, 1);
    assert.doesNotMatch(JSON.stringify(file), /PrivateNote (room|history)|FlowerBucks/);
    assert.equal(await upgrade(page, true), "AbortError");
    await visitGarden(page, "");
    assert.deepEqual(await snapshot(page), before);
    assert.deepEqual(await download(page), file);
    console.log("Failed upgrade rolled back. All records, attachments, legacy choices and ledger intact.");
    return { before, file };
  });

  // The original site has no companion UI. Exercise the common routes on
  // that build, then check the complete private database again on 2.0.
  if (legacy) {
    assert.ok(!existsSync(join(legacy, "my-garden/index.html")), "Expected the pre-garden release");
    const context = await open(profile, 1100, "America/Los_Angeles", origin, legacy);
    try {
      const page = await context.newPage();
      for (const route of ["/saved-plants", "/compare"]) {
        await page.goto(route);
        await page.locator('html[data-flower-theme] main a[href="/plants/pothos"]').first().waitFor();
        assert.equal(await page.locator('main a[href="/plants/' + perennial + '"]').count(), 0);
        assert.deepEqual(await snapshot(page), before);
      }
    } finally { await context.close(); }
    await session(profile, "dist", async page => {
      await verifyPlant(page);
      assert.deepEqual(await snapshot(page), before);
      await page.goto("/saved-plants");
      await page.locator('main a[href="/plants/' + perennial + '"]').first().waitFor();
    });
    console.log("Legacy saved plants and comparison round trip preserved hidden species, media and the ledger.");
  }

  const after = await session(profile, prior || "dist", async page => {
    await verifyPlant(page, prior || "dist");
    assert.deepEqual(await snapshot(page), before);
    await journal(page, "Created during rollback");
    const saved = await snapshot(page);
    const added = saved.rows.filter(row => row.kind === "journal" && row.payload.note === "Created during rollback");
    assert.equal(added.length, 1);
    assert.deepEqual({ ...saved, rows: saved.rows.filter(row => row !== added[0]) }, before);
    return saved;
  });
  const updated = await session(profile, "dist", async page => {
    await verifyPlant(page);
    assert.deepEqual(await snapshot(page), after);
    await backup(page).click();
    await preview(page, file);
    await page.locator(".garden-backup [role=status]").waitFor();
    assert.equal(await page.locator(".garden-backup .primary").count(), 0);
    await close(page);
    assert.deepEqual(await snapshot(page), after);
    const updated = await download(page);
    assert.equal(updated.journal.length, 2);
    assert.deepEqual(updated.journalPhotos, file.journalPhotos);
    console.log(prior ? "Local rollback and return" : "Same-build restart only (set FLORASEEK_PREVIOUS_DIST for rollback)",
      "preserved old and new entries. Stale restore skipped.");
    return updated;
  });

  const fresh = await mkdtemp(join(tmpdir(), "floraseek-recovery-"));
  try {
    await session(fresh, "dist", async page => {
      await restore(page, updated);
      await verifyPlant(page);
      assert.deepEqual(await download(page), updated);
      const restored = await snapshot(page);
      assert.ok(!restored.rows.some(row => ["designs", "designPhotos", "doctor"].includes(row.kind)));
      assert.equal(restored.preferences[3], null);
      assert.equal(await upgrade(page, false), "upgraded");
      await page.reload();
      await page.locator(".garden > [role=alert]").waitFor();
      const newer = await snapshot(page);
      assert.equal(newer.version, 2);
      assert.deepEqual(newer.rows, restored.rows);
      console.log("Fresh-profile restore round-tripped. Future database rejected without modifying stored rows.");
    });
  } finally { await rm(fresh, { recursive: true, force: true }); }
  assert.deepEqual(errors, []);
} finally { await rm(profile, { recursive: true, force: true }); }
