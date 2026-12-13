import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { plants } from "../src/data/plants.js";
import { expandedPlants } from "../src/data/expansion/index.js";
import { getGrowingGuide } from "../src/data/guides/load.js";
import { languages, localizedPath } from "../src/i18n/languages.js";
import { getPublishedBlogPosts } from "../src/data/blogPosts.js";
import { cataloguePhoto, plantPhotoUrl } from "../src/utils/plantImages.js";

const origin = "https://www.floraseek.org";
const escape = value => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const sitemap = await readFile("dist/sitemap.xml", "utf8");
const locations = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
assert.equal(plants.length, 250);
const pages = JSON.parse(await readFile("src/i18n/pages.json", "utf8"));
const publicPageCount = Object.keys(pages).filter(path => path !== "404" && path !== "/saved-plants").length;
const expectedUrls = (publicPageCount + plants.length + getPublishedBlogPosts().length) * languages.length;
assert.equal(new Set(locations).size, expectedUrls);
assert.equal(locations.length, expectedUrls);
const files = new Set();
async function inventory(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = directory + "/" + entry.name;
    if (entry.isDirectory()) await inventory(path);
    else files.add(path);
  }
}
await inventory("dist");
let profilesChecked = 0, guideSteps = 0, internalLinks = 0, placeholderPages = 0, creditedPhotoPages = 0;
for (const { code } of languages) {
  const credits = await readFile("dist" + localizedPath(code, "/about") + "/index.html", "utf8");
  for (const plant of plants) {
    const photo = cataloguePhoto(plant);
    if (!photo) continue;
    const route = localizedPath(code, "/plants/" + plant.slug);
    const html = await readFile("dist" + route + "/index.html", "utf8");
    const escaped = value => escape(value).replaceAll("'", "&#x27;");
    assert.ok(html.includes(`src="${photo.src}"`), route + " local photo");
    assert.ok(html.includes(`${photo.thumbnail} ${photo.thumbnailWidth}w, ${photo.src} ${photo.width}w`), route + " responsive sources");
    assert.ok(html.includes(`property="og:image" content="${origin + photo.src}"`), route + " social photo");
    for (const value of [photo.source, photo.author, photo.licenseUrl, photo.license, photo.title]) {
      assert.ok(html.includes(escaped(value)), route + " profile credit " + value);
      assert.ok(credits.includes(escaped(value)), route + " credits index " + value);
    }
    creditedPhotoPages++;
  }
  const shared = Object.assign({}, ...await Promise.all(["names", "profiles", "interface", "finder"].map(async section =>
    code === "en" ? {} : JSON.parse(await readFile(`src/i18n/catalogs/${code}/${section}.json`, "utf8")))));
  for (const plant of expandedPlants) {
    const route = localizedPath(code, "/plants/" + plant.slug);
    const html = await readFile("dist" + route + "/index.html", "utf8");
    const guide = await getGrowingGuide(plant);
    const messages = code === "en" ? shared : { ...shared, ...JSON.parse(await readFile(`src/i18n/catalogs/${code}/guide-${plant.id}.json`, "utf8")) };
    const t = text => messages[text] ?? text;
    const canonical = origin + route;
    assert.ok(html.includes(`<html lang="${code}">`), route);
    assert.ok(html.includes(`<title>${escape(t(plant.seoTitle))} | Floraseek</title>`), route + " title");
    assert.equal(html.match(/<meta\s+name="description"\s+content="([^"]*)"/)?.[1], escape(t(plant.seoDescription)), route + " description");
    assert.ok(html.includes(`rel="canonical" href="${canonical}"`), route + " canonical");
    assert.ok(locations.includes(canonical), route + " sitemap");
    assert.ok(html.includes(escape(plant.scientificName)), route + " botanical name");
    assert.ok(html.includes(escape(t(plant.shortDescription)).replaceAll("'", "&#x27;")), route + " full description");
    const image = plantPhotoUrl(plant) || plant.image;
    const photoAvailable = existsSync("public" + image);
    if (!photoAvailable) {
      assert.ok(html.includes("plant-image-placeholder"), route + " placeholder");
      assert.ok(!html.includes(`src="${plant.image}"`), route + " missing image request");
      placeholderPages++;
    } else assert.ok(html.includes(`src="${image}"`), route + " supplied photo");
    for (const { code: alternate } of languages) {
      const href = origin + localizedPath(alternate, "/plants/" + plant.slug);
      assert.ok(html.includes(`hreflang="${alternate}" href="${href}"`), route + alternate);
      const entry = sitemap.slice(sitemap.indexOf("<loc>" + canonical), sitemap.indexOf("</url>", sitemap.indexOf("<loc>" + canonical)));
      assert.ok(entry.includes(`hreflang="${alternate}" href="${href}"`), route + " sitemap " + alternate);
    }
    for (const step of [...guide.planting, ...guide.care]) {
      // React text escapes apostrophes as &#x27;, unlike metadata attributes.
      for (const text of [step.title, step.instruction, step.note].filter(Boolean)) {
        assert.ok(html.includes(escape(t(text)).replaceAll("'", "&#x27;")), route + ": " + text);
      }
      guideSteps++;
    }
    for (const [, raw] of html.matchAll(/href="([^"#]+)"/g)) {
      const href = raw.replaceAll("&amp;", "&");
      if (!href.startsWith("/") || href.startsWith("//")) continue;
      const path = new URL(href, origin).pathname.replace(/\/$/, "");
      assert.ok(files.has("dist" + path) || files.has("dist" + path + "/index.html"), route + " link " + href);
      internalLinks++;
    }
    for (const [, json] of html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
      const schema = JSON.parse(json);
      if (schema["@type"] === "WebPage") {
        assert.equal(schema.url, canonical);
        assert.equal(schema.inLanguage, code);
        assert.ok(schema.about.alternateName.includes(plant.scientificName));
        assert.equal(schema.image, photoAvailable ? origin + image : undefined, "Only advertise supplied photos in structured data");
      }
    }
    profilesChecked++;
  }
}
const assets = await readdir("dist/assets");
const guideChunks = assets.filter(name => /^expanded(?:Indoor|Outdoor|EdiblesSucculents)-.*\.js$/.test(name));
assert.equal(guideChunks.length, 3, "Detailed English expansion guides must remain separate lazy chunks");
const additionChunks = assets.filter(name => /^additions(?:Indoor|Outdoor|EdiblesSucculents)-.*\.js$/.test(name));
assert.equal(additionChunks.length, 3, "The next 50 guides must also remain separate lazy chunks");
const entry = assets.find(name => /^index-.*\.js$/.test(name));
const bytes = await readFile("dist/assets/" + entry);
console.log(JSON.stringify({ profilesChecked, creditedPhotoPages, guideSteps, internalLinks, placeholderPages, sitemapUrls: locations.length,
  entryBytes: bytes.length, entryGzipBytes: gzipSync(bytes).length, lazyEnglishGuideChunks: [...guideChunks, ...additionChunks] }, null, 2));
