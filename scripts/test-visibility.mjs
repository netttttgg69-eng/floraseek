// Run after npm run build. All rooms, lists and page requests stay in an
// isolated browser context using the generated files and synthetic state.
import assert from "node:assert/strict";
import { resolve, sep } from "node:path";
import { chromium } from "playwright-core";
import { languages, preferenceKey } from "../src/i18n/languages.js";
import { SAVED_PLANTS_KEY } from "../src/utils/savedPlants.js";
import { COMPARISON_KEY } from "../src/utils/comparison.js";
import { FLOWERBUCKS_STORAGE_KEY } from "../src/utils/flowerBucks.js";

const origin = "https://floraseek.org";
const old = "https://www.floraseek.org";
const dist = resolve("dist");
const errors = [];
const browser = await chromium.launch({ channel: "chrome" });
const storage = (origin, values) => ({
  origin, localStorage: Object.entries(values).map(([name, value]) => ({ name, value })),
});

async function newPage(width, origins = []) {
  const page = await browser.newPage({
    baseURL: origin, viewport: { width, height: width < 500 ? 845 : 900 },
    isMobile: width < 500, hasTouch: width < 500, reducedMotion: "reduce",
    storageState: { cookies: [], origins },
  });
  page.setDefaultTimeout(8000);
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", msg => { if (msg.type() === "error") errors.push(msg.text()); });
  await page.route("**/*", route => {
    const url = new URL(route.request().url());
    if (url.origin === old) {
      assert.equal(url.pathname + url.search, "/www-preferences.html");
      assert.equal(route.request().headers().referer, undefined);
      return route.fulfill({ path: resolve(dist, "www-preferences.html") });
    }
    assert.equal(url.origin, origin);
    if (url.pathname === "/api/medium") return route.fulfill({ json: { articles: [], expiresAt: Date.now() + 60000 } });
    if (url.pathname.startsWith("/_vercel/")) return route.fulfill({ contentType: "text/javascript", body: "" });
    const path = resolve(dist, "." + decodeURIComponent(url.pathname));
    assert.ok(path === dist || path.startsWith(dist + sep));
    return route.fulfill({ path: /\.[a-z0-9]+$/i.test(path) ? path : resolve(path, "index.html") });
  });
  return page;
}

async function fits(page) {
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
    page.url() + " overflow at " + page.viewportSize().width);
}

async function visit(page, path) {
  await page.goto(path, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("html[data-flower-theme]");
  await fits(page);
}

async function checkMetadata(page, path) {
  const url = origin + path;
  await page.waitForURL(url);
  const result = await page.evaluate(() => ({
    canonical: [...document.querySelectorAll('link[rel="canonical"]')].map(link => link.href),
    social: [...document.querySelectorAll('meta[property="og:url"]')].map(meta => meta.content),
    types: [...document.querySelectorAll('script[type="application/ld+json"]')].flatMap(script => {
      const schema = JSON.parse(script.textContent);
      return (schema["@graph"] || [schema]).map(item => item["@type"]);
    }),
  }));
  assert.deepEqual(result.canonical, [url]);
  assert.deepEqual(result.social, [url]);
  for (const type of ["WebSite", "Organization"]) assert.equal(result.types.filter(t => t === type).length, 1);
  await fits(page);
}

async function home(page, { prefix, code }) {
  await visit(page, prefix + "/");
  await checkMetadata(page, prefix + "/");
  assert.match(await page.title(), /^Floraseek \| /);
  assert.equal(await page.locator("html").getAttribute("lang"), code);
  await page.locator(".gallery-tile img").first().evaluate(img => img.decode());
  await page.locator('.home-discovery a[href$="/about"]').click();
  await page.waitForSelector(".about-intro");
  await checkMetadata(page, prefix + "/about");
  await page.locator('main a[href$="/contact"]').click();
  await page.waitForSelector(".contact-email");
  await checkMetadata(page, prefix + "/contact");
  assert.equal(await page.locator("#official-profiles a").count(), 2);
  await page.locator('main a[href$="/#how-it-works"]').click();
  await page.waitForSelector("#how-it-works");
  await page.waitForFunction(() => {
    const top = document.querySelector("#how-it-works").getBoundingClientRect().top;
    return top >= 0 && top < innerHeight;
  });
  await page.waitForURL(origin + prefix + "/#how-it-works");
  await fits(page);
  await page.locator('.home-discovery a[href$="/about"]').click();
  await page.waitForSelector(".about-intro");
  await page.locator(".about-intro .eyebrow a").click();
  await page.waitForSelector(".home-page");
  await checkMetadata(page, prefix + "/");
  const next = languages.find(language => language.code !== code);
  await page.locator(".language-selector button").click();
  await page.locator('#site-languages a[lang="' + next.code + '"]').click();
  await page.waitForSelector('html[lang="' + next.code + '"]');
  await checkMetadata(page, next.prefix + "/");
  await page.locator(".language-selector button").click();
  await page.locator('#site-languages a[lang="' + code + '"]').click();
  await page.waitForSelector('html[lang="' + code + '"]');
  await checkMetadata(page, prefix + "/");
  await page.locator(".hero-actions .primary").click();
  await page.waitForSelector(".quiz-option");
  await checkMetadata(page, prefix + "/find-my-plant");
  for (const choice of [0, 0, 1, 0]) {
    await page.locator(".quiz-option").nth(choice).click();
    await page.locator(".quiz-actions .primary").click();
    await fits(page);
  }
  await page.waitForSelector(".quiz-result-card");
  assert.equal(await page.locator(".quiz-result-card").count(), 3);
}

async function migration() {
  const page = await newPage(390, [
    storage(old, {
      [SAVED_PLANTS_KEY]: '["pothos","pothos","bad-id"]', [COMPARISON_KEY]: '["snake-plant"]',
      [preferenceKey]: "fr", [FLOWERBUCKS_STORAGE_KEY]: '{"balance":250,"totalEarned":250}',
      "unrelated": "private",
    }),
    storage(origin, { [SAVED_PLANTS_KEY]: '["jade-plant"]', [preferenceKey]: "en" }),
  ]);
  await visit(page, "/saved-plants");
  await page.locator('.plant-title-link[href$="/pothos"]').waitFor();
  assert.equal(await page.locator(".plant-title-link").count(), 2);
  assert.equal(await page.evaluate(() => localStorage.getItem("unrelated")), null);
  assert.equal(await page.evaluate(key => localStorage.getItem(key), preferenceKey), "en");
  assert.ok(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).balance >= 250, FLOWERBUCKS_STORAGE_KEY));
  assert.deepEqual(await page.evaluate(key => JSON.parse(localStorage.getItem(key)), COMPARISON_KEY), ["snake-plant"]);
  await page.locator(".plant-card-save").first().click();
  await visit(page, "/saved-plants");
  assert.equal(await page.locator(".plant-title-link").count(), 1);
  assert.equal(page.frames().length, 1);
  await page.close();
}

async function tools(page, prefix) {
  await visit(page, prefix + "/finder");
  await page.locator(".more-filters").click();
  await page.locator(".discovery-group > summary").first().click();
  await page.locator(".discovery-facet > summary").first().click();
  const filter = page.locator(".discovery-facet input:visible").first();
  await filter.click();
  await page.waitForSelector(".discovery-chips");
  assert.ok(await filter.isChecked());
  await page.locator(".discovery-clear").click();
  await page.waitForSelector(".discovery-chips", { state: "hidden" });
  const search = page.locator(".discovery-search input");
  await search.pressSequentially("Dracaena trifasciata");
  assert.equal(await search.inputValue(), "Dracaena trifasciata");
  await page.locator('[data-plant="snake-plant"] h3 a').click();
  await page.locator(".profile-save-button").click();
  await page.locator(".profile-compare-button").click();
  await page.locator('.profile-actions a[href*="floraview"]').click();
  await page.locator(".fv-sample").click();
  await page.waitForSelector(".fv-scene li");
  await page.waitForSelector(".fv-frame canvas");
  await page.locator(".fv-tools button").nth(1).click();
  await page.locator(".fv-tools button").nth(3).click();
  await page.locator(".fv-add").click();
  await page.locator(".fv-scene li").nth(1).waitFor();
  await page.locator(".fv-tools button").last().click();
  await fits(page);
  const download = page.waitForEvent("download");
  await page.locator(".fv-download").click();
  assert.equal(await (await download).failure(), null);
  await visit(page, prefix + "/saved-plants");
  await page.locator('.plant-title-link[href$="/snake-plant"]').waitFor();
  await page.locator(".plant-card-save").click();
  await page.waitForSelector(".empty-state");
  if (page.viewportSize().width < 1000) await page.locator('[aria-controls="mobile-search-panel"]').click();
  await page.locator(".plant-search input:visible").fill("Potato");
  await page.keyboard.press("Enter");
  await page.waitForURL("**/plants/solanum-tuberosum");
  await page.locator(".profile-compare-button").click();
  await visit(page, prefix + "/compare");
  assert.equal(await page.locator(".comparison-remove").count(), 2);
  await page.locator(".comparison-remove").first().click();
  assert.equal(await page.locator(".comparison-remove").count(), 1);
  await page.locator(".page-heading-actions button").click();
  await page.waitForSelector(".empty-state");
}

try {
  await migration();
  for (const [i, language] of languages.entries()) {
    for (const width of [1440, 768, 390, 320]) {
      const page = await newPage(width);
      await home(page, language);
      const toolsEnabled = width === [1440, 768, 390][i];
      if (toolsEnabled) await tools(page, language.prefix);
      console.log(language.code, width, toolsEnabled ? "home, language, quiz and tools" : "home, language and quiz");
      await page.close();
    }
  }
  assert.deepEqual(errors, []);
  console.log("Browser checks passed, including the one-time www import.");
} finally {
  if (errors.length) console.error(errors.slice(0, 5));
  await browser.close();
}
