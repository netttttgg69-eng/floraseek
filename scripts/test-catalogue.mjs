// Exercise actual image decoders and the new catalogue paths on a local build.
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { plants } from "../src/data/plants.js";
import { guides } from "../src/data/guides/perennials.js";
import { languages } from "../src/i18n/languages.js";
import { cataloguePhoto } from "../src/utils/plantImages.js";
import { card, download, errors, fits, open, origin } from "./garden-browser.mjs";

const perennials = plants.filter(plant => plant.guideGroup === "perennials");
const collection = plants.filter(plant => plant.guideGroup?.startsWith("collection-"));
assert.equal(perennials.length, 10);
assert.equal(collection.length, 50);

async function decodePairs(page) {
  const files = [...collection, ...perennials].flatMap(plant => {
    const photo = cataloguePhoto(plant);
    return [[photo.src, photo.width, photo.height], [photo.thumbnail, photo.thumbnailWidth, photo.thumbnailHeight]];
  });
  // Use a separate image for each URL without srcset density corrections.
  const dimensions = await page.evaluate(async files => {
    const results = [];
    for (const [path] of files) {
      const image = new Image();
      image.src = path;
      await image.decode();
      results.push([path, image.naturalWidth, image.naturalHeight]);
    }
    return results;
  }, files);
  assert.deepEqual(dimensions, files);
  console.log(files.length, "full and thumbnail WebPs decoded at the registered dimensions");
}

async function verifyProfile(page, plant, { prefix, code }) {
  const path = prefix + "/plants/" + plant.slug;
  const photo = cataloguePhoto(plant);
  await page.waitForURL(origin + path);
  await page.waitForSelector("html[data-flower-theme] .plant-identity");
  assert.equal(await page.locator("html").getAttribute("lang"), code);
  assert.equal(await page.locator(".plant-identity i").textContent(), plant.scientificName);
  assert.equal(await page.locator('[rel="canonical"]').getAttribute("href"), origin + path);
  const image = page.locator(".profile-photo img");
  await image.evaluate(img => img.decode());
  assert.equal(await image.getAttribute("src"), photo.src);
  assert.ok((await image.getAttribute("alt")).trim());
  const credit = page.locator(".plant-hero-image-frame .photo-credit a");
  assert.deepEqual(await credit.evaluateAll(nodes => nodes.map(a => a.getAttribute("href"))), [photo.source, photo.licenseUrl]);
  await fits(page, "photo-" + code + "-" + plant.id);
  for (const button of await page.locator(".guide-section button").all()) {
    await button.press("Enter");
    assert.equal(await button.getAttribute("aria-expanded"), "true");
  }
  const steps = page.locator('.guide-panel[aria-hidden="false"] .guide-steps li');
  assert.equal(await steps.count(), 12);
  const messages = code === "en" ? null :
    JSON.parse(await readFile("src/i18n/catalogs/" + code + "/guide-" + plant.id + ".json", "utf8"));
  const { planting, care } = guides[plant.id];
  const expected = [...planting, ...care].map(({ instruction }) => messages ? messages[instruction] : instruction);
  assert.deepEqual(await steps.locator("p").allTextContents(), expected, code + " " + plant.id);
  await fits(page, "profile-" + code + "-" + plant.id);
}

async function verifyGiantTaroMetadata(page, { code, prefix }) {
  const plant = plants.find(item => item.id === "alocasia-macrorrhizos");
  const path = prefix + "/plants/" + plant.slug;
  const expected = code === "en" ? plant.seoDescription :
    JSON.parse(await readFile("src/i18n/catalogs/" + code + "/profiles.json", "utf8"))[plant.seoDescription];
  assert.ok(expected);
  await page.locator(".discovery-search input").fill(plant.scientificName);
  await page.locator('[data-plant="' + plant.id + '"] h3 a').press("Enter");
  await page.waitForURL(origin + path);
  for (const mode of ["from Finder", "after reload"]) {
    if (mode === "after reload") await page.reload();
    await page.waitForSelector("html[data-flower-theme] .plant-identity");
    assert.equal(await page.locator('[rel="canonical"]').getAttribute("href"), origin + path);
    for (const selector of ['meta[name="description"]', 'meta[property="og:description"]']) {
      assert.equal(await page.locator(selector).getAttribute("content"), expected, code + " " + mode);
    }
    const descriptions = await page.locator('script[type="application/ld+json"]').evaluateAll(nodes =>
      nodes.map(node => JSON.parse(node.textContent)).filter(schema => schema["@type"] === "WebPage")
        .map(schema => schema.description));
    assert.deepEqual(descriptions, [expected], code + " " + mode);
  }
}

async function verifySharedName(page) {
  const palms = plants.filter(p => ["rhapis-excelsa", "chamaedorea-seifrizii"].includes(p.id));
  await page.goto("/fr/finder");
  await page.locator(".discovery-search input").fill("Palmier bambou");
  for (const plant of palms) {
    const result = page.locator('[data-plant="' + plant.id + '"]');
    const name = "Palmier bambou (" + plant.scientificName + ")";
    await result.getByRole("link", { name, exact: true }).waitFor();
    for (const selector of [".discovery-save", ".compare-plant-button"]) {
      const button = result.locator(selector);
      assert.ok((await button.getAttribute("aria-label")).includes(name));
      await button.click();
    }
  }
  for (const route of ["saved-plants", "compare"]) {
    await page.goto("/fr/" + route);
    for (const palm of palms) {
      await page.getByRole("link", { name: "Palmier bambou (" + palm.scientificName + ")", exact: true }).waitFor();
    }
    await fits(page, "palms-" + route);
  }
}

async function checkLocale(locale, width) {
  const { prefix, code } = locale;
  const profile = await mkdtemp(join(tmpdir(), "floraseek-catalogue-"));
  let context;
  try {
    context = await open(profile, width);
    context.setDefaultTimeout(15000);
    const page = await context.newPage();
    await page.goto(prefix + "/finder");
    await page.waitForSelector("html[data-flower-theme] .discovery-search input");
    if (code === "en") await decodePairs(page);
    await verifyGiantTaroMetadata(page, locale);
    await page.goto(prefix + "/finder");
    await page.waitForSelector("html[data-flower-theme] .discovery-search input");
    const first = perennials[0];
    await page.locator(".discovery-search input").fill(first.scientificName);
    await page.locator('[data-plant="' + first.id + '"] h3 a').press("Enter");
    await verifyProfile(page, first, locale);
    await page.locator(".profile-save-button").click();
    await page.locator(".profile-compare-button").click();
    await page.locator(".profile-actions .garden-link").click();
    const form = page.locator(".garden-form");
    await form.locator('[name="nickname"]').fill("PrivateNote");
    await form.locator('[type="submit"]').click();
    await card(page, "PrivateNote").locator('a[href$="/' + first.id + '"]').waitFor();
    assert.equal((await download(page)).specimens[0].payload.catalogueId, first.id);
    await page.goto(prefix + "/saved-plants");
    await page.locator('.plant-title-link[href$="/' + first.id + '"]').waitFor();
    await page.goto(prefix + "/compare");
    await page.locator('.comparison-scroller a[href$="/' + first.id + '"]').waitFor();
    for (const plant of perennials.slice(1)) {
      await page.goto(prefix + "/plants/" + plant.slug);
      await verifyProfile(page, plant, locale);
    }
    if (code === "fr") await verifySharedName(page);
    console.log(code, width, "giant taro metadata, ten perennial profiles, expanded guides, photo credits, search, save, compare and garden passed");
  } finally {
    await context?.close();
    await rm(profile, { recursive: true, force: true });
  }
}

for (const [index, locale] of languages.entries()) await checkLocale(locale, [1440, 320, 390][index]);
assert.deepEqual(errors, []);
