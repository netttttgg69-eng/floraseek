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
  const credits = page.locator("#image-credits");
  await credits.locator("input").fill("no-such-author-xyz123");
  await credits.getByRole("status").waitFor();
  await credits.locator("input").fill("");
  assert.ok(await credits.locator("li").count() > 100);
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

async function delayedMigration() {
  const page = await newPage(390, [storage(old, { [FLOWERBUCKS_STORAGE_KEY]: '{"balance":250}' })]);
  let release;
  const held = new Promise(resolve => { release = resolve; });
  await page.route(old + "/www-preferences.html", async route => {
    await held;
    await route.fallback();
  });
  await page.goto("/saved-plants", { waitUntil: "domcontentloaded" });
  await page.waitForSelector('iframe[src$="/www-preferences.html"]', { state: "attached" });
  const concurrent = '{"balance":810,"dailyRewards":{"claimedRewardIds":["day-1"]}}';
  await page.evaluate(([key, raw]) => localStorage.setItem(key, raw), [FLOWERBUCKS_STORAGE_KEY, concurrent]);
  release();
  await page.waitForFunction(() => localStorage.getItem("floraseek.importedFromWww") === "1");
  await page.waitForSelector("html[data-flower-theme]");
  assert.equal(await page.evaluate(key => localStorage.getItem(key), FLOWERBUCKS_STORAGE_KEY), concurrent);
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

async function foundation({ prefix, code }) {
  const page = await newPage(code === "en" ? 1440 : 320, [
    storage(origin, { [FLOWERBUCKS_STORAGE_KEY]: '{"balance":900,"totalEarned":900}' }),
  ]);
  await visit(page, prefix + "/blog");
  await page.locator(".blog-search-control input").fill("no-results-xyz123");
  await page.locator(".blog-empty-state button").click();
  await page.locator(".blog-grid .blog-card").first().waitFor();
  await fits(page);

  const trigger = page.locator(".flowerbuck-balance-button");
  await trigger.press("Enter");
  const dialog = page.getByRole("dialog");
  await dialog.waitFor();
  assert.equal(await dialog.evaluate(el => el.matches(":modal") && el.contains(document.activeElement)), true);
  assert.equal(await dialog.evaluate(el => getComputedStyle(el).animationName), "none");
  assert.ok(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
  await fits(page);
  for (const [index, theme] of ["sunset-bloom", "moon-fern", "rose-glass", "meadow"].entries()) {
    const option = dialog.locator(".flowerbuck-theme-card").nth((index + 1) % 4);
    await option.click();
    await page.waitForSelector(`html[data-flower-theme="${theme}"]`);
    assert.equal(await option.getAttribute("aria-pressed"), "true");
  }
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "detached" });
  assert.ok(await trigger.evaluate(el => el === document.activeElement));
  await trigger.click();
  await dialog.locator(".flowerbuck-theme-card").nth(2).click();
  await dialog.locator(".fs-dismiss").click();
  await visit(page, prefix + "/find-my-plant");
  await page.waitForSelector('html[data-flower-theme="moon-fern"]');
  const radios = page.getByRole("radio");
  await radios.first().press("ArrowDown");
  assert.equal(await radios.nth(1).getAttribute("aria-checked"), "true");
  assert.equal(await page.locator('.quiz-option[tabindex="0"]').count(), 1);
  await page.locator(".quiz-actions .primary").click();
  await page.waitForSelector(".quiz-question h2:focus");
  await page.close();
}

async function climateLookup() {
  const page = await newPage(390);
  let requested = 0;
  page.on("request", request => {
    if (request.url().includes("/assets/openMeteo-")) requested++;
  });
  await page.route("https://geocoding-api.open-meteo.com/**", route => route.fulfill({
    headers: { "access-control-allow-origin": "*" },
    json: { results: [1, 2].map(id => ({ id, name: "City " + id, latitude: id, longitude: 3 })) },
  }));
  await page.route("https://archive-api.open-meteo.com/**", route => route.fulfill({
    headers: { "access-control-allow-origin": "*" },
    json: { daily: { time: ["2025-01-01"], temperature_2m_mean: [20], precipitation_sum: [1] } },
  }));
  await visit(page, "/");
  assert.equal(requested, 0);
  await page.locator(".climate-search input").fill("City");
  await page.locator(".climate-search button").click();
  await page.locator(".location-picker select").selectOption("2");
  await page.locator(".location-picker button").click();
  await page.locator(".climate-result").waitFor();
  assert.equal(requested, 1);
  assert.equal(await page.locator(".climate-result span").innerText(), "City 2");
  await page.locator(".climate-result button").click();
  await page.waitForURL("**/finder?climate=desert");
  await page.waitForSelector(".discovery-chips");
  await fits(page);
  await page.close();
}

async function storageChanges() {
  const page = await newPage(390, [storage(origin, {
    [SAVED_PLANTS_KEY]: '["snake-plant"]', [FLOWERBUCKS_STORAGE_KEY]: '{"balance":500}',
    "floraseek.importedFromWww": "1",
  })]);
  await visit(page, "/plants/snake-plant");
  const save = page.locator(".profile-save-button");
  assert.equal(await save.getAttribute("aria-pressed"), "true");
  // A separate same-origin document emits real storage events, like another tab.
  await page.evaluate(key => {
    const frame = document.createElement("iframe");
    frame.hidden = true;
    document.body.appendChild(frame);
    frame.contentWindow.localStorage.setItem(key, '["pothos"]');
    frame.remove();
  }, SAVED_PLANTS_KEY);
  await page.waitForSelector('.profile-save-button[aria-pressed="false"]');
  await page.evaluate(() => {
    Storage.prototype.setItem = () => { throw new DOMException("Full", "QuotaExceededError"); };
  });
  await save.click();
  await page.getByRole("alert").waitFor();
  assert.equal(await save.getAttribute("aria-pressed"), "false");
  assert.equal(await page.evaluate(key => localStorage.getItem(key), SAVED_PLANTS_KEY), '["pothos"]');
  await page.getByRole("alert").locator("button").click();
  await page.locator(".flowerbuck-balance-button").click();
  await page.locator(".flowerbuck-theme-card").nth(1).click();
  await page.locator("dialog [role=alert]").waitFor();
  assert.equal(await page.locator("html").getAttribute("data-flower-theme"), "meadow");
  await page.mouse.click(3, 3);
  await page.locator("dialog").waitFor({ state: "detached" });
  await page.close();
}

async function restrictedStorage() {
  const page = await newPage(390);
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() { throw new DOMException("Storage unavailable", "SecurityError"); },
    });
  });
  await visit(page, "/fr/plants/snake-plant");
  const save = page.locator(".profile-save-button");
  await save.click();
  const alert = page.getByRole("alert");
  await alert.waitFor();
  assert.match(await alert.innerText(), /Impossible/);
  assert.equal(await save.getAttribute("aria-pressed"), "false");
  await alert.locator("button").click();
  await page.locator(".profile-compare-button").click();
  await alert.waitFor();
  assert.equal(await page.locator(".profile-compare-button").getAttribute("aria-pressed"), "false");
  await fits(page);
  await page.close();
}

try {
  await migration();
  await delayedMigration();
  await restrictedStorage();
  await storageChanges();
  await climateLookup();
  for (const language of languages) await foundation(language);
  console.log("Blog, themes, keyboard focus and restricted storage passed.");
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
