import assert from "node:assert/strict";
import { readFile, readdir, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { DomUtils, parseDocument } from "htmlparser2";
import { plants } from "../src/data/plants.js";
import { expandedPlants } from "../src/data/expansion/index.js";
import { getGrowingGuide } from "../src/data/guides/load.js";
import { languages, localizedPath } from "../src/i18n/languages.js";
import { getPublishedBlogPosts } from "../src/data/blogPosts.js";
import { cataloguePhoto, plantPhotoCredit, plantPhotoUrl } from "../src/utils/plantImages.js";
import { reviewedPhotos } from "../src/data/reviewedPhotos.js";

const origin = "https://floraseek.org";
const escape = value => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const sitemap = await readFile("dist/sitemap.xml", "utf8");
const locations = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
assert.equal(plants.length, 310);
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
const responsive = JSON.parse(await readFile("src/data/plantImageSources.json", "utf8"));
const imageFiles = new Set();
let photoPages = 0;
let profilesChecked = 0, guideSteps = 0, internalLinks = 0, placeholderPages = 0, creditedPhotoPages = 0;
let publishedSteps = 0, publishedNotes = 0, guideCitations = 0, descriptionSets = 0;

function verifyDescriptions(doc, route, source) {
  const [head] = DomUtils.getElementsByTagName("head", doc.children);
  const tags = DomUtils.getElementsByTagName("meta", head.children).map(tag => tag.attribs);
  const descriptions = tags.filter(tag => tag.name === "description").map(tag => tag.content);
  assert.equal(descriptions.length, 1, route);
  assert.ok(descriptions[0]?.trim(), route);
  if (source) assert.equal(descriptions[0], source, route + " translated description");
  const social = tags.filter(tag => tag.property === "og:description").map(tag => tag.content);
  const pages = DomUtils.getElementsByTagName("script", head.children)
    .filter(tag => tag.attribs.type === "application/ld+json")
    .map(tag => JSON.parse(DomUtils.textContent(tag))).filter(schema => schema["@type"] === "WebPage");
  assert.deepEqual(social, descriptions, route + " Open Graph description");
  assert.deepEqual(pages.map(page => page.description), descriptions, route + " WebPage description");
  descriptionSets++;
}

// Compare the text in the actual instruction lists, not a matching string
// elsewhere on the page. Include legacy profiles and techniques as well.
async function verifyGuide(plant, route, html, code, shared) {
  const guide = await getGrowingGuide(plant);
  const dictionary = code === "en" ? {} :
    JSON.parse(await readFile(`src/i18n/catalogs/${code}/guide-${plant.id}.json`, "utf8"));
  const t = value => dictionary[value] ?? shared[value] ?? value;
  const doc = parseDocument(html);
  verifyDescriptions(doc, route, plant.seoDescription && t(plant.seoDescription));
  const lists = DomUtils.findAll(node => node.attribs.class === "guide-steps", doc.children);
  assert.equal(lists.length, 2, route);
  for (const [index, section] of ["planting", "care"].entries()) {
    const rows = DomUtils.getElementsByTagName("li", lists[index].children);
    const actual = rows.map(row => DomUtils.findAll(node => ["h3", "p"].includes(node.name), row.children)
      .map(node => DomUtils.textContent(node)));
    const expected = guide[section].map(({ title, instruction, note }) =>
      [t(title), t(instruction), ...(note ? [t("Note") + " " + t(note)] : [])]);
    assert.deepEqual(actual, expected, route + " " + section);
    publishedSteps += rows.length;
    publishedNotes += guide[section].filter(step => step.note).length;
  }
  const references = DomUtils.getElementById("profile-sources", doc.children);
  const links = DomUtils.getElementsByTagName("a", references.children);
  for (const { title, url } of guide.references) {
    const link = links.find(node => node.attribs.href === url);
    assert.ok(link, route + " " + url);
    const label = DomUtils.textContent(link);
    if (title.startsWith("NC State Extension · ")) {
      assert.ok(label.startsWith(t("NC State Extension") + " · "), route + " " + label);
      assert.equal(label.slice(label.indexOf(" · ")), t(title).slice(t(title).indexOf(" · ")), route);
    } else assert.equal(label, t(title), route);
    guideCitations++;
  }
}

for (const { code } of languages) {
  const shared = Object.assign({}, ...await Promise.all(["interface", "names", "site-info", "profiles", "finder"].map(async section =>
    code === "en" ? {} : JSON.parse(await readFile(`src/i18n/catalogs/${code}/${section}.json`, "utf8")))));
  const credits = await readFile("dist" + localizedPath(code, "/about") + "/index.html", "utf8");
  const creditsByRoute = new Map([...credits.matchAll(/<li><a href="([^"]+)"(?: data-discover="true")?>[^<]*<\/a>(<small class="photo-credit">[\s\S]*?<\/small>)<\/li>/g)]
    .map(([, route, caption]) => [route, caption]));
  assert.equal(creditsByRoute.size, plants.filter(plantPhotoCredit).length, code + " credit coverage");
  for (const plant of plants) {
    const route = localizedPath(code, "/plants/" + plant.slug);
    const html = await readFile("dist" + route + "/index.html", "utf8");
    await verifyGuide(plant, route, html, code, shared);
    const original = plantPhotoUrl(plant);
    if (!original) {
      // The Vite build sees optional JPEGs through __CATALOGUE_IMAGES__.
      // Plain Node does not, so check the filesystem for the same files here.
      if (plant.imagePending && existsSync("public" + plant.image)) {
        assert.ok(html.includes(`src="${plant.image}"`), route + " optional JPEG");
        assert.ok(files.has("dist" + plant.image), route + " packaged JPEG");
        imageFiles.add(plant.image);
        photoPages++;
      } else {
        assert.ok(html.includes("plant-image-hero plant-image-placeholder"), route + " missing photo fallback");
      }
      assert.ok(!creditsByRoute.has(route), route + " no fabricated photo credit");
      continue;
    }
    const photo = cataloguePhoto(plant);
    const source = photo || responsive[plant.id];
    const thumbnail = photo?.thumbnail || plant.thumbnail;
    const hero = html.match(/<img\b[^>]*\bplant-image-hero\b[^>]*>/)?.[0];
    assert.ok(hero && /alt="[^"]+"/.test(hero), route + " profile image and alt text");
    for (const path of [original, source?.src, thumbnail].filter(Boolean)) {
      assert.ok(files.has("dist" + path), route + " missing local photo " + path);
      imageFiles.add(path);
    }
    // One older thumbnail is already as wide as its full-size WebP.
    const hasPair = source && thumbnail && source.width > source.thumbnailWidth;
    const displayed = hasPair ? source.src : thumbnail || original;
    assert.ok(hero.includes(`src="${displayed}"`), route + " local photo");
    if (hasPair) {
      assert.ok(hero.includes(`${thumbnail} ${source.thumbnailWidth}w, ${source.src} ${source.width}w`), route + " responsive sources");
    }
    const framing = photo || reviewedPhotos[plant.id];
    if (framing?.position) assert.ok(hero.includes("object-position:" + framing.position), route + " focal point");
    if (framing?.heroAspectRatio) assert.ok(hero.includes("aspect-ratio:" + framing.heroAspectRatio), route + " aspect ratio");
    assert.ok(html.includes(`property="og:image" content="${new URL(original, origin).href}"`), route + " social photo");
    photoPages++;
    const credit = plantPhotoCredit(plant);
    assert.ok(credit, route + " missing photo credit");
    const escaped = value => escape(value).replaceAll("'", "&#x27;");
    const caption = html.match(/<small class="photo-credit">[\s\S]*?<\/small>/)?.[0];
    const indexEntry = creditsByRoute.get(route);
    for (const value of [credit.source, credit.attribution || credit.author, credit.licenseUrl, credit.license, credit.title]) {
      assert.ok(caption?.includes(escaped(value)), route + " profile credit " + value);
      assert.ok(indexEntry?.includes(escaped(value)), route + " credits index " + value);
    }
    if (credit.galleryId) assert.ok(indexEntry.includes("NC State #" + credit.galleryId), route + " gallery ID");
    creditedPhotoPages++;
  }
  for (const plant of expandedPlants) {
    const route = localizedPath(code, "/plants/" + plant.slug);
    const html = await readFile("dist" + route + "/index.html", "utf8");
    const guide = await getGrowingGuide(plant);
    const messages = code === "en" ? shared : { ...shared, ...JSON.parse(await readFile(`src/i18n/catalogs/${code}/guide-${plant.id}.json`, "utf8")) };
    const t = text => messages[text] ?? text;
    const canonical = origin + route;
    assert.ok(html.includes(`<html lang="${code}">`), route);
    assert.ok(html.includes(`<title>${escape(t(plant.seoTitle))} | Floraseek</title>`), route + " title");
    assert.ok(html.includes(`rel="canonical" href="${canonical}"`), route + " canonical");
    assert.ok(locations.includes(canonical), route + " sitemap");
    assert.ok(html.includes(escape(plant.scientificName)), route + " botanical name");
    assert.ok(html.includes(escape(t(plant.shortDescription)).replaceAll("'", "&#x27;")), route + " full description");
    for (const id of plant.relatedPlantIds || []) {
      const sibling = plants.find(candidate => candidate.id === id);
      assert.ok(sibling && html.includes(`href="${localizedPath(code, "/plants/" + sibling.slug)}"`), route + " related " + id);
    }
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
    guideSteps += guide.planting.length + guide.care.length;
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
        assert.deepEqual(schema.keywords, [t(plant.name), plant.scientificName, ...plant.alternativeNames.map(name => t(name))]);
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
const collectionChunks = assets.filter(name => /^collection(?:Indoor|Flowers|Food|Natives|Succulents|Trees|Special)-.*\.js$/.test(name));
assert.equal(collectionChunks.length, 7, "Each collection should have a separate lazy guide chunk");
const perennialChunks = assets.filter(name => /^perennials-.*\.js$/.test(name));
assert.equal(perennialChunks.length, 1, "Perennial guides should load separately from the catalogue");
const entry = assets.find(name => /^index-.*\.js$/.test(name));
const bytes = await readFile("dist/assets/" + entry);
const sizes = await Promise.all([...imageFiles].map(path => stat("dist" + path)));
console.log(JSON.stringify({ profilesChecked, descriptionSets, publishedSteps, publishedNotes, guideCitations, photoPages, creditedPhotoPages, imageFiles: imageFiles.size,
  imageBytes: sizes.reduce((sum, file) => sum + file.size, 0), guideSteps, internalLinks, placeholderPages, sitemapUrls: locations.length,
  entryBytes: bytes.length, entryGzipBytes: gzipSync(bytes).length, lazyEnglishGuideChunks: [...guideChunks, ...additionChunks, ...collectionChunks, ...perennialChunks] }, null, 2));
