import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { resolve, relative, sep } from "node:path";
import { plants } from "../src/data/plants.js";
import { getPublishedBlogPosts } from "../src/data/blogPosts.js";
import { languages, localizedPath, splitLanguage } from "../src/i18n/languages.js";
import { standaloneAnswerPaths } from "../src/data/answerGuides.js";
import { officialProfiles } from "../src/data/siteInfo.js";

// Read-only validation of the actual generated documents; no browser or network.
const origin = "https://floraseek.org";
const dist = resolve("dist");
const pages = JSON.parse(await readFile("src/i18n/pages.json", "utf8"));
const sourcePaths = [
  ...Object.keys(pages).filter(path => path !== "404" && path !== "/saved-plants"),
  ...plants.map(plant => "/plants/" + plant.slug),
  ...getPublishedBlogPosts().map(post => "/blog/" + post.slug),
];
assert.equal(new Set(sourcePaths).size, sourcePaths.length, "Source canonical routes must be unique");
const expectedUrls = new Set(languages.flatMap(({ code }) => sourcePaths.map(path => origin + localizedPath(code, path))));
const files = new Set();
async function inventory(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) await inventory(path);
    else files.add(path);
  }
}
await inventory(dist);

const decode = text => text.replace(/&(?:amp|quot|apos|lt|gt|#(?:x[\da-f]+|\d+));/gi, entity => {
  const named = { "&amp;": "&", "&quot;": '"', "&apos;": "'", "&lt;": "<", "&gt;": ">" };
  if (named[entity.toLowerCase()]) return named[entity.toLowerCase()];
  return String.fromCodePoint(parseInt(entity.slice(2, -1).replace(/^x/i, ""), /^&#x/i.test(entity) ? 16 : 10));
});
function attrs(tag) {
  return Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)]
    .map(([, key, double, single]) => [key.toLowerCase(), decode(double ?? single)]));
}
function tags(html, name) {
  return [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, "gi"))].map(match => attrs(match[0]));
}
function toFile(url) {
  const path = resolve(dist, "." + decodeURIComponent(new URL(url).pathname));
  assert.ok(path === dist || path.startsWith(dist + sep), "URL escaped output directory: " + url);
  if (files.has(path)) return path;
  return resolve(path, "index.html");
}
function alternateMap(links, label) {
  const alternates = links.filter(link => link.rel === "alternate" && link.hreflang);
  const map = new Map(alternates.map(link => [link.hreflang, link.href]));
  assert.equal(map.size, alternates.length, label + " duplicate hreflang");
  return Object.fromEntries([...map].sort(([a], [b]) => a.localeCompare(b)));
}
function expectedAlternates(path) {
  return Object.fromEntries([...languages.map(({ code }) => [code, origin + localizedPath(code, path)]),
    ["x-default", origin + path]].sort(([a], [b]) => a.localeCompare(b)));
}

const sitemap = await readFile(resolve(dist, "sitemap.xml"), "utf8");
assert.ok(sitemap.includes('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"'), "Sitemap namespace");
assert.ok(sitemap.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"'), "Sitemap alternate namespace");
const entries = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, entry]) => {
  const locs = [...entry.matchAll(/<loc>(.*?)<\/loc>/g)];
  assert.equal(locs.length, 1, "Each sitemap entry needs exactly one location");
  return { url: decode(locs[0][1]), alternates: alternateMap(tags(entry, "xhtml:link"), locs[0][1]) };
});
const locations = entries.map(entry => entry.url);
assert.equal(new Set(locations).size, locations.length, "Duplicate sitemap URLs");
assert.deepEqual(new Set(locations), expectedUrls, "Sitemap must exactly match current public routes and languages");
assert.ok(standaloneAnswerPaths.includes("/pet-safe-houseplants") && standaloneAnswerPaths.includes("/low-light-houseplants"), "Both recommendation guides are required");
for (const { code } of languages) {
  for (const path of [...standaloneAnswerPaths, "/finder", "/find-my-plant", "/compare", "/floraview"]) {
    assert.ok(expectedUrls.has(origin + localizedPath(code, path)), `${code} missing public guide/tool: ${path}`);
  }
}

const titlesByLanguage = new Map(languages.map(({ code }) => [code, new Set()]));
const descriptionsByLanguage = new Map(languages.map(({ code }) => [code, new Set()]));
const canonicalUrls = new Set();
let localReferences = 0, jsonLdDocuments = 0, profilePages = 0, sourceCitations = 0;
const referencedDocuments = new Set();

function checkLocalReference(raw, pageUrl, label) {
  if (!raw || raw.startsWith("#")) return;
  const url = new URL(raw, pageUrl);
  assert.ok(!["www.floraseek.org", "floraseek.vercel.app"].includes(url.hostname), label + " old host: " + raw);
  if (!["http:", "https:"].includes(url.protocol) || url.origin !== origin) return;
  if (["/fr", "/zh-hans"].includes(url.pathname) || (url.pathname.endsWith("/") && !["/", "/fr/", "/zh-hans/"].includes(url.pathname))) {
    assert.fail(label + " noncanonical slash: " + raw);
  }
  const file = toFile(url);
  assert.ok(files.has(file), `${label}: missing local target ${raw} (${relative(dist, file)})`);
  localReferences++;
  if (file.endsWith(".html")) referencedDocuments.add(file);
}

function checkStructuredUrls(value, pageUrl) {
  if (!value || typeof value !== "object") return;
  for (const [key, child] of Object.entries(value)) {
    // Fragment entity IDs identify graph nodes, not required HTML fragment IDs.
    if (["url", "@id", "image", "item", "mainEntityOfPage"].includes(key) && typeof child === "string") {
      checkLocalReference(child, pageUrl, "JSON-LD " + key);
    }
    if (key === "citation") sourceCitations += Array.isArray(child) ? child.length : 1;
    if (typeof child === "object") checkStructuredUrls(child, pageUrl);
  }
}

for (const entry of entries) {
  const url = new URL(entry.url);
  assert.equal(url.origin, origin, entry.url + " canonical origin");
  assert.equal(url.search + url.hash, "", entry.url + " sitemap must not contain query or fragment");
  const { locale, path } = splitLanguage(url.pathname);
  const file = toFile(url);
  assert.ok(files.has(file), entry.url + " prerendered document");
  const html = await readFile(file, "utf8");
  const htmlTags = tags(html, "html"), links = tags(html, "link"), metas = tags(html, "meta");
  assert.equal(htmlTags.length, 1, entry.url + " single HTML root");
  assert.equal(htmlTags[0].lang, locale, entry.url + " language");
  const canonicals = links.filter(link => link.rel === "canonical");
  assert.deepEqual(links.filter(link => link.rel === "icon").map(link => link.href).sort(),
    ["/favicon-16x16.png", "/favicon-32x32.png", "/favicon-192x192.png", "/favicon-512x512.png", "/favicon.svg"].sort(),
    entry.url + " botanical favicon set");
  assert.equal(canonicals.length, 1, entry.url + " single canonical");
  assert.equal(canonicals[0].href, entry.url, entry.url + " self canonical");
  assert.ok(!canonicalUrls.has(canonicals[0].href), entry.url + " duplicate canonical");
  canonicalUrls.add(canonicals[0].href);
  assert.deepEqual(alternateMap(links, entry.url), expectedAlternates(path), entry.url + " HTML alternates");
  assert.deepEqual(entry.alternates, expectedAlternates(path), entry.url + " sitemap alternates");
  const titles = [...html.matchAll(/<title>([\s\S]*?)<\/title>/gi)];
  assert.equal(titles.length, 1, entry.url + " single title");
  const title = decode(titles[0][1]).trim();
  for (const [key, value] of [["og:title", title], ["og:url", entry.url], ["og:site_name", "Floraseek"]]) {
    assert.deepEqual(metas.filter(meta => meta.property === key).map(meta => meta.content), [value], entry.url + " " + key);
  }
  assert.ok(title.length > 5 && title.includes("Floraseek"), entry.url + " descriptive branded title");
  assert.ok(!titlesByLanguage.get(locale).has(title), entry.url + " duplicate title");
  titlesByLanguage.get(locale).add(title);
  const descriptions = metas.filter(meta => meta.name?.toLowerCase() === "description");
  assert.equal(descriptions.length, 1, entry.url + " single description");
  const description = descriptions[0].content?.trim();
  assert.ok(description && description.length > 15, entry.url + " meaningful description");
  assert.ok(!descriptionsByLanguage.get(locale).has(description), entry.url + " duplicate description");
  descriptionsByLanguage.get(locale).add(description);
  const robots = metas.filter(meta => /^(robots|googlebot|bingbot)$/i.test(meta.name || ""));
  assert.ok(!robots.some(meta => /\b(?:noindex|none|nosnippet)\b|max-snippet:\s*0\b/i.test(meta.content || "")),
    entry.url + " public indexing or snippets disabled");
  assert.equal((html.match(/<h1(?:\s|>)/gi) || []).length, 1, entry.url + " single H1");
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] || "";
  const mainText = decode(main.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "").replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ").trim();
  const isProfile = path.startsWith("/plants/");
  // Contact details can be concise; CJK characters carry more information per
  // character than English. These thresholds detect empty shells, not rankings.
  const minimum = isProfile ? (locale === "zh-Hans" ? 150 : 500) : (locale === "zh-Hans" ? 50 : 100);
  assert.ok(mainText.length >= minimum, entry.url + " missing meaningful prerendered main content");
  assert.ok(!/Vercel Security Checkpoint|Checking your browser|cf-chl-/i.test(html), entry.url + " challenge in output");
  if (isProfile) profilePages++;
  const schemas = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter(([, attributes]) => attrs(attributes).type === "application/ld+json")
    .map(([, , json]) => JSON.parse(json));
  assert.ok(schemas.length, entry.url + " JSON-LD");
  const entities = schemas.flatMap(schema => schema["@graph"] || [schema]);
  const byType = type => entities.filter(entity => entity["@type"] === type);
  for (const type of ["WebSite", "Organization", "Person"]) {
    assert.equal(byType(type).length, 1, entry.url + " unique " + type);
  }
  const [website] = byType("WebSite"), [organization] = byType("Organization");
  assert.equal(website.name, "Floraseek");
  assert.ok(website.description && organization.description);
  if (path === "/about") {
    assert.ok(main.includes('src="/favicon-512x512.png"'));
    assert.ok(main.includes('data-nosnippet="" id="image-credits"'));
  }
  assert.equal(website.url, origin + "/");
  assert.equal(website["@id"], origin + "/#website");
  assert.deepEqual(website.inLanguage, languages.map(language => language.code));
  assert.equal(organization["@id"], origin + "/#organization");
  assert.equal(organization.logo["@id"], origin + "/#logo");
  assert.equal(organization.logo.contentUrl, organization.logo.url);
  if (["/", "/about", "/contact"].includes(path)) {
    const type = path === "/" ? "WebPage" : path === "/about" ? "AboutPage" : "ContactPage";
    const [page] = byType(type);
    assert.equal(page.url, entry.url);
    assert.equal(page["@id"], entry.url + "#webpage");
    assert.equal(page.isPartOf["@id"], website["@id"]);
    assert.equal(page.inLanguage, locale);
    assert.equal(page.publisher["@id"], organization["@id"]);
    if (path !== "/") {
      for (const href of organization.sameAs) assert.ok(main.includes('href="' + href + '"'));
    }
  }
  assert.equal(website.publisher["@id"], organization["@id"]);
  assert.equal(organization.url, origin + "/");
  assert.equal(organization.founder["@id"], byType("Person")[0]["@id"]);
  assert.equal(organization.logo.url, origin + "/favicon-512x512.png");
  assert.deepEqual(organization.sameAs, Object.values(officialProfiles), entry.url + " official profiles");
  for (const schema of schemas) {
    assert.ok(schema && typeof schema === "object", entry.url + " structured data must be an object");
    checkStructuredUrls(schema, entry.url);
    jsonLdDocuments++;
  }
  if (["/finder", "/find-my-plant", "/compare", "/floraview"].includes(path)) {
    assert.ok(schemas.some(schema => schema.mainEntity?.["@type"] === "WebApplication"), entry.url + " tool structured data");
  }
  for (const [, tag] of html.matchAll(/(<[^>]+>)/g)) {
    const attributes = attrs(tag);
    for (const field of ["href", "src", "poster"]) {
      if (attributes[field]) checkLocalReference(attributes[field], entry.url, entry.url + " " + field);
    }
    if (attributes.srcset) {
      for (const candidate of attributes.srcset.split(",")) {
        checkLocalReference(candidate.trim().split(/\s+/)[0], entry.url, entry.url + " srcset");
      }
    }
  }
}
assert.equal(profilePages, plants.length * languages.length, "Every plant profile must be present in every published language");

for (const { code } of languages) {
  for (const path of ["/saved-plants", "/my-garden", "/404"]) {
    const url = origin + localizedPath(code, path);
    assert.ok(!expectedUrls.has(url), url + " excluded from sitemap");
    const html = await readFile(toFile(url), "utf8");
    assert.equal(tags(html, "html")[0]?.lang, code, url + " language");
    assert.ok(tags(html, "meta").some(meta => meta.name?.toLowerCase() === "robots" && /\bnoindex\b/i.test(meta.content || "")), url + " noindex");
    assert.equal(tags(html, "link").filter(link => link.rel === "alternate" && link.hreflang).length, 0, url + " must not advertise indexable alternates");
  }
}

let cssReferences = 0;
for (const file of files) {
  if (!file.endsWith(".css")) continue;
  const css = await readFile(file, "utf8");
  const cssUrl = origin + "/" + relative(dist, file).split(sep).join("/");
  for (const [, double, single, bare] of css.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^\s)]*))\s*\)/g)) {
    const reference = double ?? single ?? bare;
    checkLocalReference(reference, cssUrl, relative(dist, file) + " CSS asset");
    cssReferences++;
  }
}

const robots = await readFile(resolve(dist, "robots.txt"), "utf8");
assert.equal(robots, `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`, "Preserve existing crawl and AI training permissions exactly");
console.log(JSON.stringify({
  sitemapUrls: locations.length, localizedProfiles: profilePages, languages: languages.map(({ code }) => code),
  jsonLdDocuments, localReferences, referencedDocuments: referencedDocuments.size, cssReferences, sourceCitations,
  nonIndexableDocumentsChecked: languages.length * 3, robotsPolicy: "unchanged universal allow",
}, null, 2));
