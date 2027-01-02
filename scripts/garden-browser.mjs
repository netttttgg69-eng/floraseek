// The browser loads local build files only, including when simulating a production origin.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join, resolve, sep } from "node:path";
import { chromium } from "playwright-core";

const origin = "https://floraseek.org";
const errors = [];
const capture = process.env.GARDEN_SCREENSHOTS;

function open(profile, width, timezoneId, baseURL, build) {
  return openBrowser(profile, width, { timezoneId, baseURL, build });
}

export async function openBrowser(profile, width, { timezoneId, baseURL = origin, build = "dist", softwareCanvas = false } = {}) {
  const dist = resolve(build);
  const context = await chromium.launchPersistentContext(profile, {
    args: softwareCanvas ? ["--disable-accelerated-2d-canvas"] : [],
    channel: "chrome", baseURL, timezoneId, acceptDownloads: true, reducedMotion: "reduce",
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
  }, baseURL);
  await context.route("**/*", route => {
    const url = new URL(route.request().url());
    if (route.request().method() !== "GET" || url.origin !== baseURL || url.pathname.startsWith("/api/") || /PrivateNote/.test(url.href)) {
      errors.push("Unexpected network request");
      return route.abort();
    }
    if (url.pathname.startsWith("/_vercel/")) {
      const path = new URL(route.request().frame().url()).pathname;
      if (/\/(?:my-garden|saved-plants)\/?$/.test(path)) errors.push("Analytics on private route");
      return route.fulfill({ contentType: "text/javascript", body: "" });
    }
    const path = resolve(dist, "." + decodeURIComponent(url.pathname));
    assert.ok(path === dist || path.startsWith(dist + sep));
    return route.fulfill({ path: /\.[a-z0-9]+$/i.test(path) ? path : resolve(path, "index.html") });
  });
  return context;
}

async function fits(page, label) {
  const overflow = await page.evaluate(() => {
    const nodes = [document.documentElement, ...document.querySelectorAll("dialog[open], .garden-card, .care-queue, .care-row, .journal-form, .journal-observation")];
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

const card = (page, text) => page.locator(".garden-card").filter({ hasText: text });
const tabs = page => page.locator(".garden-tabs button");
const backup = page => page.locator(".garden > header button").first();
const close = page => page.locator("dialog .fs-dismiss").click();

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

export { origin, errors, open, fits, visitGarden, card, tabs, backup, close, download, preview };
