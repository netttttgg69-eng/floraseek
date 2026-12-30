// All requests use local build files. Each locale uses an isolated Chrome
// profile, closed and reopened to test IndexedDB across a real restart.
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve, sep } from "node:path";
import { chromium } from "playwright-core";
import { languages } from "../src/i18n/languages.js";
import { SAVED_PLANTS_KEY } from "../src/utils/savedPlants.js";

const origin = "https://floraseek.org";
const dist = resolve("dist");
const errors = [];
const capture = process.env.GARDEN_SCREENSHOTS;

async function open(profile, width) {
  const context = await chromium.launchPersistentContext(profile, {
    channel: "chrome", baseURL: origin, acceptDownloads: true, reducedMotion: "reduce",
    viewport: { width, height: 890 }, hasTouch: true, isMobile: width < 500,
    serviceWorkers: "block",
  });
  context.setDefaultTimeout(7000);
  context.on("page", page => {
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", msg => { if (msg.type() === "error") errors.push(msg.text()); });
  });
  await context.addInitScript(host => {
    if (location.origin === host) localStorage.setItem("floraseek.importedFromWww", "1");
  }, origin);
  await context.route("**/*", route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin || url.pathname.startsWith("/api/") || /PrivateNote/.test(url.href)) {
      errors.push("Unexpected network request");
      return route.abort();
    }
    if (url.pathname.startsWith("/_vercel/")) {
      if (route.request().frame().url().endsWith("/my-garden")) errors.push("Analytics on private route");
      return route.fulfill({ contentType: "text/javascript", body: "" });
    }
    const path = resolve(dist, "." + decodeURIComponent(url.pathname));
    assert.ok(path.startsWith(dist + sep));
    return route.fulfill({ path: /\.[a-z0-9]+$/i.test(path) ? path : resolve(path, "index.html") });
  });
  return context;
}

async function fits(page, label) {
  const overflow = await page.evaluate(() => {
    const nodes = [document.documentElement, ...document.querySelectorAll("dialog[open], .garden-card")];
    return nodes.filter(el => el.scrollWidth > el.clientWidth + 1).map(el => el.className || el.tagName);
  });
  assert.deepEqual(overflow, [], label);
  if (capture) await page.screenshot({ path: join(capture, label + ".png") });
}

async function visitGarden(page, prefix) {
  await page.goto(prefix + "/my-garden");
  await page.waitForSelector(".garden-empty, .garden-tabs");
  assert.equal(await page.locator('meta[name="robots"]').getAttribute("content"), "noindex, follow");
  assert.equal(await page.locator('link[hreflang], script[type="application/ld+json"]').count(), 0);
}

const form = page => page.locator(".garden-form");
const card = (page, text) => page.locator(".garden-card").filter({ hasText: text });
const tabs = page => page.locator(".garden-tabs button");
const backup = page => page.locator(".garden > header button").first();
const close = page => page.locator("dialog .fs-dismiss").click();

async function save(page, name, touch) {
  await form(page).locator('[name="nickname"]').fill(name);
  await form(page).locator('[name="location"]').fill("Bay window");
  await form(page).locator('[name="acquiredOn"]').fill("2024-02-29");
  await form(page).locator("textarea").fill("PrivateNote\n葉 <b>été</b>");
  const submit = form(page).locator('[type="submit"]');
  if (touch) await submit.tap();
  else await submit.press("Enter");
  await page.waitForSelector("dialog", { state: "detached" });
  await card(page, name).waitFor();
}

async function download(page) {
  await backup(page).click();
  const waiting = page.waitForEvent("download");
  await page.locator(".garden-backup button").first().click();
  const file = await waiting;
  const data = await readFile(await file.path(), "utf8");
  await close(page);
  return JSON.parse(data);
}

async function preview(page, data) {
  await page.locator('.garden-backup input[type="file"]').setInputFiles({
    name: "garden.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(data)),
  });
}

async function recovery(context, prefix, code) {
  const page = await context.newPage();
  await page.addInitScript(() => {
    const factory = window.indexedDB;
    window.allowGardenStorage = () => Object.defineProperty(window, "indexedDB", { value: factory });
    Object.defineProperty(window, "indexedDB", {
      configurable: true, get() { throw new DOMException("Denied", "SecurityError"); },
    });
  });
  await page.goto(prefix + "/my-garden");
  const alert = page.locator(".garden [role=alert]");
  await alert.waitFor();
  assert.equal(await page.locator(".garden-empty").count(), 0);
  await page.evaluate(() => window.allowGardenStorage());
  await alert.locator("button").click();
  await page.waitForSelector(".garden-card");
  const before = await download(page);
  await page.evaluate(() => {
    IDBObjectStore.prototype.put = IDBObjectStore.prototype.add = () => {
      throw new DOMException("Full", "QuotaExceededError");
    };
  });
  await card(page, "Ivy").first().locator("button").first().click();
  await form(page).locator("textarea").fill("unsaved draft");
  await form(page).locator('[type="submit"]').click();
  await form(page).locator("[role=alert]").waitFor();
  assert.equal(await form(page).locator("textarea").inputValue(), "unsaved draft");
  await close(page);
  await backup(page).click();
  const different = structuredClone(before);
  different.specimens[0].id = "another-id";
  await preview(page, different);
  await page.locator(".garden-backup .primary").click();
  await page.locator(".garden-backup [role=alert]").waitFor();
  await close(page);
  assert.deepEqual(await download(page), before);
  await page.close();
  console.log(code, "denial, retry, failed edit and failed restore passed");
}

async function navigation(context, prefix, code) {
  const page = await context.newPage();
  await visitGarden(page, prefix);
  await page.setViewportSize({ width: 768, height: 800 });
  await page.locator('[aria-controls="mobile-navigation"]').click();
  await page.locator('.mobile-menu-panel a[href$="/my-garden"]').click();
  await page.locator(".mobile-menu-panel").waitFor({ state: "detached" });
  for (const width of [768, 1057, 1120, 1200, 1313, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await fits(page, code + "-nav-" + width);
    if (width >= 1057) {
      const collision = await page.locator(".nav").evaluate(nav => {
        const boxes = [...nav.children].filter(item => item.offsetWidth).map(item => item.getBoundingClientRect());
        return boxes.some((box, i) => i && box.left < boxes[i - 1].right - 1) ||
          nav.querySelector(".desktop-search").offsetWidth < 90;
      });
      assert.ok(!collision, code + " header collision at " + width);
    }
  }
  await page.close();
}

async function exercise({ code, prefix }, width) {
  const profile = await mkdtemp(join(tmpdir(), "floraseek-garden-"));
  let context;
  const touch = width < 500;
  const key = code + "-" + width;
  try {
    context = await open(profile, width);
    let page = await context.newPage();
    await visitGarden(page, prefix);
    await fits(page, key + "-empty");
    await page.locator(".garden-empty .primary").press("Enter");
    const search = page.locator(".garden-dialog input[type=search]");
    await search.fill("pothos");
    await page.locator(".garden-options button").first().press("Enter");
    await form(page).waitFor();
    await fits(page, key + "-form");
    await page.keyboard.press("Escape");
    await page.waitForSelector("dialog", { state: "detached" });
    await page.goto(prefix + "/plants/pothos");
    await page.waitForSelector("html[data-flower-theme]");
    await page.locator(".profile-save-button").click();
    await page.locator(".profile-actions .garden-link").click();
    await save(page, "Willow", touch);
    assert.equal(page.url(), origin + prefix + "/my-garden");
    await page.goto(prefix + "/saved-plants");
    await page.locator(".plant-card .garden-link").click();
    await save(page, "Ivy", touch);
    assert.equal(await page.locator(".garden-card").count(), 2);
    await page.goto(prefix + "/saved-plants");
    await page.locator(".plant-card-save").click();
    await page.waitForSelector(".empty-state");
    await visitGarden(page, prefix);
    assert.equal(await page.locator(".garden-card").count(), 2);
    await card(page, "Ivy").locator("summary").click();
    assert.match(await card(page, "Ivy").innerText(), /PrivateNote/);
    assert.equal(await page.locator("details b").count(), 0);
    await fits(page, key + "-cards");
    await card(page, "Willow").locator("button").last().click();
    await card(page, "Willow").waitFor({ state: "detached" });
    await context.close();

    context = await open(profile, width);
    page = await context.newPage();
    await visitGarden(page, prefix);
    assert.deepEqual(await tabs(page).locator("span").allTextContents(), ["1", "1"]);
    assert.equal(await page.evaluate(key => localStorage.getItem(key), SAVED_PLANTS_KEY), "[]");
    const original = await download(page);
    assert.equal(original.specimens.length, 2);
    assert.equal(new Set(original.specimens.map(s => s.id)).size, 2);
    assert.ok(original.specimens.every(s => s.payload.catalogueId === "pothos"));
    assert.ok(original.specimens.some(s => s.payload.archived));
    await tabs(page).last().click();
    await card(page, "Willow").locator("button").last().click();
    await card(page, "Willow").waitFor({ state: "detached" });
    await tabs(page).first().click();
    await card(page, "Willow").locator("button").first().click();
    assert.equal(await form(page).locator('[name="acquiredOn"]').inputValue(), "2024-02-29");
    await save(page, "Oak", touch);
    const other = await context.newPage();
    await visitGarden(other, prefix);
    await card(page, "Ivy").locator("button").first().click();
    await form(page).locator("textarea").fill("Draft");
    await card(other, "Ivy").locator("button").first().click();
    await save(other, "Mint", touch);
    await form(page).locator('[role="alert"]').waitFor();
    assert.equal(await form(page).locator("textarea").inputValue(), "Draft");
    assert.ok(await form(page).locator('[type="submit"]').isDisabled());
    await form(page).locator('[role="alert"] button').click();
    assert.equal(await form(page).locator('[name="nickname"]').inputValue(), "Mint");
    await close(page);
    await other.close();
    await backup(page).click();
    await preview(page, original);
    await page.locator(".garden-backup [role=status]").waitFor();
    assert.equal(await page.locator(".garden-backup .primary").count(), 0);
    await close(page);
    await card(page, "Mint").waitFor();
    await card(page, "Oak").waitFor();
    await context.close();

    // A second new profile has no garden. Only the exported file crosses over.
    context = await open(join(profile, "restore-test"), width);
    page = await context.newPage();
    await visitGarden(page, prefix);
    await backup(page).click();
    await preview(page, original);
    await page.locator(".garden-backup .primary").click();
    await page.waitForSelector(".garden-tabs");
    const restored = await download(page);
    const byID = (a, b) => a.id.localeCompare(b.id);
    assert.deepEqual(restored.specimens.sort(byID), original.specimens.sort(byID));
    await backup(page).click();
    await preview(page, original);
    await page.locator(".garden-backup [role=status]").waitFor();
    assert.equal(await page.locator(".garden-backup .primary").count(), 0);
    await preview(page, { ...original, version: 2 });
    await page.locator(".garden-backup [role=alert]").waitFor();
    await close(page);
    assert.deepEqual(await tabs(page).locator("span").allTextContents(), ["1", "1"]);
    const unknown = structuredClone(original);
    unknown.specimens[0].id = "independent-id";
    unknown.specimens[0].payload.catalogueId = "future-id";
    unknown.specimens[0].payload.archived = false;
    await backup(page).click();
    await preview(page, unknown);
    await page.locator(".garden-backup .primary").click();
    await card(page, "future-id").waitFor();
    const merged = await download(page);
    assert.equal(merged.specimens.length, 3);
    assert.ok(merged.specimens.some(item => item.payload.catalogueId === "future-id"));
    // Exercise touch alongside keyboard input in every locale, including the
    // direct picker, changing species and returning to an unfinished draft.
    await page.locator(".garden > header .primary").tap();
    await page.locator(".garden-dialog input[type=search]").fill("snake plant");
    await page.locator(".garden-options button").first().tap();
    await form(page).locator('[name="nickname"]').fill("Draft name");
    await form(page).locator(".garden-choice button").tap();
    await page.locator(".garden-return").tap();
    assert.equal(await form(page).locator('[name="nickname"]').inputValue(), "Draft name");
    await save(page, "Sunrise", true);
    await page.waitForSelector('.garden-tabs [aria-pressed="true"]:focus');
    await recovery(context, prefix, code);
    await navigation(context, prefix, code);
    console.log(code, width, "garden, restart, tabs, backups and unknown species passed");
  } finally {
    await context?.close();
    await rm(profile, { recursive: true, force: true });
  }
}

for (const [index, language] of languages.entries()) await exercise(language, [1440, 320, 390][index]);
assert.deepEqual(errors, []);
