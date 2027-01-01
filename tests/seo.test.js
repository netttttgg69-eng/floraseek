import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "vite";
import { DomUtils, parseDocument } from "htmlparser2";
import { getPlantBySlug, plants } from "../src/data/plants.js";
import { getProfileById } from "../src/data/discovery.js";
import { plantFactFields, plantFactText } from "../src/utils/plantFacts.js";
import { getPublishedBlogPosts, blogPosts } from "../src/data/blogPosts.js";
import { cleanDocumentPath } from "../src/i18n/languages.js";
import { readFileSync } from "node:fs";

let server, site;
before(async () => {
  server = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    appType: "custom",
  });
  site = await server.ssrLoadModule("/src/entry-server.jsx");
});
after(() => server?.close());

test("home and About connect the real catalogue, official accounts and localized tools", async () => {
  const profiles = plants.filter(plant => plant.type !== "technique").length;
  const accounts = ["https://www.youtube.com/@Floraseekplants", "https://medium.com/@netttttgg69"];
  assert.equal(site.origin, "https://floraseek.org");
  for (const { code, prefix } of site.languages) {
    const { body, meta } = await site.renderPage("/", code);
    const about = await site.renderPage("/about", code);
    assert.ok(meta.title.startsWith("Floraseek | "));
    if (code === "en") assert.equal(meta.title, "Floraseek | Plant Finder and Quiz for Your Home or Garden");
    assert.equal(meta.schema["@type"], "WebPage");
    assert.equal(meta.schema.url, site.origin + prefix + "/");
    const website = meta.identitySchema["@graph"].find(node => node["@type"] === "WebSite");
    assert.equal(website["@id"], site.origin + "/#website");
    assert.equal(website.url, site.origin + "/");
    assert.equal(meta.schema.isPartOf["@id"], website["@id"]);
    assert.equal(about.meta.schema.mainEntity["@id"], website.publisher["@id"]);
    const contact = await site.renderPage("/contact", code);
    const contactOrg = contact.meta.identitySchema["@graph"].find(node => node["@type"] === "Organization");
    assert.equal(contact.meta.schema["@type"], "ContactPage");
    assert.equal(contactOrg.contactPoint["@id"], contact.meta.schema.mainEntity["@id"]);
    assert.ok(contact.body.includes('href="mailto:' + contactOrg.contactPoint.email + '"'));
    assert.ok(body.includes('id="how-it-works"'));
    for (const document of [about, contact]) {
      assert.ok(document.body.includes('href="' + prefix + '/#how-it-works"'));
      assert.equal(document.meta.title.split("Floraseek").length, 2);
      assert.ok(document.body.includes('id="official-profiles"'));
    }
    assert.ok(about.body.includes("floraseek.org"));
    if (code !== "en") {
      assert.ok(!about.body.includes("United Arab Emirates"));
      assert.ok(!contact.body.includes("Correct a plant profile"));
      assert.ok(!body.includes("independent plant discovery website"));
    }
    const org = meta.identitySchema["@graph"].find(node => node["@type"] === "Organization");
    assert.equal(org.url, site.origin + "/");
    assert.deepEqual(org.sameAs, accounts);
    for (const link of accounts) assert.ok(about.body.includes('href="' + link + '"'));
    const main = body.match(/<main>([\s\S]*?)<\/main>/)[1];
    const guide = main.match(/id="discovery-title"([\s\S]*?)<\/section>/)[1];
    for (const count of [plants.length, profiles, plants.length - profiles]) assert.ok(guide.includes(String(count)));
    assert.doesNotMatch(guide, /\{(?:profiles|total|techniques)\}/);
    assert.ok(about.body.includes('href="' + prefix + '/"'));
    for (const path of ["/about", "/contact", "/finder", "/find-my-plant", "/compare", "/floraview"]) {
      assert.ok(main.includes('href="' + prefix + path + '"'), code + path);
    }
  }
});

test("only former production hosts redirect, with a single nonindexable www helper", () => {
  const { routes } = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url)));
  function redirect(host, path) {
    const rule = routes.find(route => route.status === 308 && route.has?.some(test => test.type === "host" && test.value === host)
      && new RegExp("^" + route.src).test(path));
    return rule && path.replace(new RegExp("^" + rule.src), rule.headers.Location);
  }
  for (const path of ["/", "/fr/", "/zh-hans/plants/pothos", "/finder", "/sitemap.xml"]) {
    for (const host of ["www.floraseek.org", "floraseek.vercel.app"]) assert.equal(redirect(host, path), site.origin + path);
    for (const host of ["floraseek.org", "floraseek-preview.vercel.app"]) assert.equal(redirect(host, path), undefined);
  }
  assert.equal(redirect("www.floraseek.org", "/www-preferences.html"), undefined);
  assert.ok(redirect("www.floraseek.org", "/www-preferences.html/other"));
  const helper = readFileSync(new URL("../public/www-preferences.html", import.meta.url), "utf8");
  assert.match(helper, /name="robots" content="noindex"/);
  assert.doesNotMatch(helper, /fetch\(|document.cookie|\.clear\(|\.removeItem\(/);
});

test("host rules keep preview noindex off public production paths", () => {
  const { routes } = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url)));
  const rules = routes.filter(route => Object.entries(route.headers ?? {}).some(([key, value]) =>
    key.toLowerCase() === "x-robots-tag" && /\b(noindex|none)\b/i.test(value)));
  const blocked = (host, path) => rules.some(rule => new RegExp("^" + rule.src).test(path)
    && (rule.missing ?? []).every(condition => condition.type === "host" && condition.value !== host));
  assert.ok(rules.every(rule => rule.continue && !rule.has));
  for (const code of site.languages.map(lang => lang.code)) {
    for (const path of [...site.canonicalPaths, "/robots.txt", "/sitemap.xml", "/favicon.svg"]) {
      const url = site.localizedPath(code, path);
      assert.equal(blocked("floraseek.org", url), false, url);
      assert.equal(blocked("floraseek-preview.vercel.app", url), true, url);
    }
  }
  assert.equal(blocked("www.floraseek.org", "/www-preferences.html"), true);
});

test("a new profile exposes a sponsored action only when a merchant URL is supplied", async () => {
  const { getPlantBySlug } = await server.ssrLoadModule("/src/data/plants.js");
  const plant = getPlantBySlug("ananas-comosus");
  const path = "/plants/" + plant.slug;
  const original = plant.shopUrl;
  const merchant = "https://merchant.example/pineapple";
  try {
    for (const { code } of site.languages) {
      plant.shopUrl = "";
      const unlisted = await site.renderPage(path, code);
      assert.doesNotMatch(unlisted.body, /rel="sponsored/);
      plant.shopUrl = merchant;
      const listed = await site.renderPage(path, code);
      assert.ok(listed.body.includes(`href="${merchant}" target="_blank" rel="sponsored noopener noreferrer"`));
    }
  } finally {
    plant.shopUrl = original;
  }
});

test("brand entities, public tool descriptions and sourced answer guides are available in every locale", async () => {
  const { toolInfo, siteDescription, analyticsNotice } = await server.ssrLoadModule("/src/data/siteInfo.js");
  const { loadLanguage } = await server.ssrLoadModule("/src/i18n/resources.js");
  const { answerGuides, standaloneAnswerPaths } = await server.ssrLoadModule("/src/data/answerGuides.js");
  for (const { code } of site.languages) {
    for (const path of [...Object.keys(toolInfo), ...Object.keys(answerGuides), "/about", "/ai-policy"]) {
      const { body, meta } = await site.renderPage(path, code);
      const t = await loadLanguage(code, path);
      assert.equal(meta.social.find(([, name]) => name === "og:url")[2], meta.canonical);
      assert.equal(meta.identitySchema["@graph"].find(node => node["@type"] === "Organization").name, "Floraseek");
      if (toolInfo[path]) {
        assert.equal(meta.schema.mainEntity["@type"], "WebApplication");
        assert.equal(meta.schema.mainEntity.url, meta.canonical);
        assert.ok(body.includes(t(path === "/floraview" ? answerGuides[path].question : toolInfo[path].title)));
      }
      if (standaloneAnswerPaths.includes(path)) {
        assert.equal(meta.schema["@type"], "CollectionPage");
        assert.equal(meta.breadcrumbSchema.itemListElement.at(-1).item, meta.canonical);
        for (const item of meta.schema.mainEntity.itemListElement) assert.ok(body.includes(new URL(item.url).pathname));
      }
      for (const source of meta.schema.citation || []) assert.ok(body.includes(source), source);
      if (path === "/about") assert.ok(body.includes(t(siteDescription)));
      if (path === "/ai-policy" && code !== "en") assert.notEqual(t(analyticsNotice), analyticsNotice);
      assert.doesNotMatch(body, /<script[^>]+(?:va\.vercel|_vercel\/insights)/, "SSR never injects analytics before privacy checks");
    }
  }
});

test("query strings and fragments never become canonical or social URLs", async () => {
  const { pageMetadata } = await server.ssrLoadModule("/src/utils/meta.js");
  for (const path of ["/finder", "/find-my-plant", "/floraview", "/compare", "/pet-safe-houseplants"]) {
    const meta = pageMetadata(path + "?q=private&googsrc=ai-uk#secret", "en", value => value);
    assert.equal(meta.canonical, site.origin + path);
    assert.ok(meta.social.every(([, , value]) => !value.includes("private") && !value.includes("secret")));
  }
});

test("Chinese inline article fragments use Chinese punctuation without English word spaces", async () => {
  const { loadLanguage } = await server.ssrLoadModule("/src/i18n/resources.js");
  const zh = await loadLanguage("zh-Hans", "/blog/7-easy-houseplants-for-beginners");
  const fr = await loadLanguage("fr", "/blog/7-easy-houseplants-for-beginners");
  assert.equal(zh(", "), "、");
  assert.equal(zh(" before moving into fussier tropical plants."), "，积累经验后再尝试要求更高的热带植物。");
  assert.ok(fr(" before moving into fussier tropical plants.").startsWith(" "));
});

function checkPlantProfile(path, code, t, body, meta) {
  const plant = getPlantBySlug(path.slice("/plants/".length));
  const { taxon, traits, evidence } = getProfileById(plant.id);
  const route = code + path;
  const doc = parseDocument(body);
  const [identity] = DomUtils.getElements({ class: "plant-identity" }, doc);
  assert.equal(DomUtils.textContent(DomUtils.getElementsByTagName("h1", identity)), t(plant.name), route);
  const [actions] = DomUtils.getElements({ class: "profile-actions" }, doc);
  assert.equal(DomUtils.getElementsByTagName("button", actions).length, 2, route);
  assert.equal(DomUtils.getElements({ class: "plant-title-link" }, doc).length, 3, route);
  const facts = DomUtils.getElementById("plant-facts", doc);
  const guide = DomUtils.getElementById("growing-guide", doc);
  assert.equal(DomUtils.getElementsByTagName("button", guide).length, 2, route);
  assert.ok(body.includes('class="profile-photo"') && body.includes('href="#growing-guide"'), route);
  if (plant.type === "technique") {
    assert.ok(!facts && !body.includes('href="#plant-facts"'), route);
    return;
  }
  const name = plant.scientificName || taxon;
  assert.equal(DomUtils.textContent(DomUtils.getElements({ lang: "la" }, identity)), name, route);
  assert.ok(meta.schema.about.alternateName.includes(name), route);
  assert.ok(facts && body.includes('href="#plant-facts"'), route);
  const labels = DomUtils.getElementsByTagName("dt", facts).map(node => DomUtils.textContent(node));
  const values = DomUtils.getElementsByTagName("dd", facts).map(node => DomUtils.textContent(node));
  const required = ["sunlight", "water", "height", "width", "temperature", "speed", "catSafety", "dogSafety", "humanToxicity"];
  const fields = plantFactFields.filter(([key]) => traits[key]?.length || required.includes(key));
  assert.deepEqual(labels, fields.map(([, label]) => t(label)), route);
  assert.deepEqual(values, fields.map(([key, , unit]) => plantFactText(traits[key], unit, t, code)), route);
  const sources = DomUtils.getElementsByTagName("a", guide).map(link => link.attribs.href);
  assert.equal(new Set(sources).size, sources.length, route);
  for (const { source } of Object.values(evidence).flat()) assert.ok(sources.includes(source), route + " " + source);
}

test("indexable pages and canonical profile URLs render without a browser", async () => {
  const { loadLanguage } = await server.ssrLoadModule("/src/i18n/resources.js");
  for (const { code } of site.languages) {
    const titles = new Set();
    const descriptions = new Set();
    for (const path of site.canonicalPaths) {
      const { body, meta } = await site.renderPage(path, code);
      assert.equal(meta.canonical, site.origin + site.localizedPath(code, path));
      assert.equal(body.match(/<h1[ >]/g)?.length, 1, path);
      assert.equal(meta.indexable, path !== "/saved-plants", path);
      if (!meta.indexable) continue;
      assert.ok(meta.schema && meta.alternates.length, path);
      if (path === "/") assert.equal(meta.schema.url, meta.canonical);
      if (path.startsWith("/plants/")) checkPlantProfile(path, code, await loadLanguage(code, path), body, meta);
      if (path.startsWith("/plants/") || path.startsWith("/blog/")) {
        assert.equal(meta.breadcrumbSchema["@type"], "BreadcrumbList", path);
        const items = meta.breadcrumbSchema.itemListElement;
        assert.deepEqual(items.map(item => item.position), [1, 2, 3], path);
        assert.equal(items.at(-1).item, meta.canonical, path);
        for (const item of items.slice(0, -1)) {
          assert.ok(body.includes('href="' + new URL(item.item).pathname + '"'), item.item);
        }
        assert.ok(body.includes('aria-current="page"'), path);
      }
      assert.ok(!titles.has(meta.title) && !descriptions.has(meta.description), path);
      titles.add(meta.title);
      descriptions.add(meta.description);
    }
    for (const { slug } of plants) assert.ok(site.canonicalPaths.includes("/plants/" + slug));
    for (const { slug } of getPublishedBlogPosts()) assert.ok(site.canonicalPaths.includes("/blog/" + slug));
  }
});

test("unfinished articles are not indexable or included in the sitemap route set", async () => {
  for (const post of blogPosts.filter(entry => entry.status !== "published")) {
    const path = "/blog/" + post.slug;
    assert.ok(!site.canonicalPaths.includes(path));
    for (const { code } of site.languages) {
      const { meta, body } = await site.renderPage(path, code);
      assert.equal(meta.indexable, false);
      assert.equal(meta.schema, undefined);
      assert.equal(meta.breadcrumbSchema, undefined);
      assert.equal(meta.canonical, null);
      assert.ok(!body.includes("[add"));
    }
  }
});

test("global navigation includes the quiz, evergreen guides and Medium profile in every language", async () => {
  for (const { code } of site.languages) {
    const { body } = await site.renderPage("/about", code);
    const footer = body.match(/<footer[\s\S]*?<\/footer>/)?.[0];
    assert.ok(footer.includes('href="https://medium.com/@netttttgg69" target="_blank" rel="noopener noreferrer"'));
    for (const path of ["/find-my-plant", "/best-indoor-plants", "/low-maintenance-plants", "/blog/7-easy-houseplants-for-beginners"]) {
      assert.ok(footer?.includes('href="' + site.localizedPath(code, path) + '"'), code + path);
    }
  }
});

test("legacy, personal, administrative and missing routes stay outside the indexable set", async () => {
  const alias = await site.renderPage("/aloevera", "fr");
  assert.equal(alias.redirect, "/fr/plants/aloe-vera");
  assert.ok(!site.canonicalPaths.includes("/aloevera"));
  for (const path of ["/saved-plants", "/admin", "/preview", "/private", "/blog/unpublished-post", "/missing-page"]) {
    const { meta } = await site.renderPage(path, "en");
    assert.equal(meta.indexable, false, path);
    assert.deepEqual(meta.alternates, [], path);
  }
});

test("Vercel and the browser agree on the URL for every prerendered index document", () => {
  const { routes } = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url)));
  const filesystem = routes.findIndex(route => route.handle === "filesystem");
  assert.ok(filesystem > 0);
  const redirects = routes.slice(0, filesystem).filter(route => route.status === 308 && !route.has);
  for (const { code } of site.languages) {
    for (const path of [...site.canonicalPaths, ...site.legacyPaths]) {
      const url = site.localizedPath(code, path);
      const file = url.replace(/\/$/, "") + "/index.html";
      const route = redirects.find(rule => new RegExp("^" + rule.src).test(file));
      assert.ok(route, file);
      assert.equal(file.replace(new RegExp("^" + route.src), route.headers.Location), url);
      assert.equal(cleanDocumentPath(file), url);
      assert.equal(cleanDocumentPath(url), url);
      assert.ok(!redirects.some(rule => new RegExp("^" + rule.src).test(url)), url + " should resolve directly");
      if (url !== "/") {
        const alternate = url.endsWith("/") ? url.slice(0, -1) : url + "/";
        const slashRule = redirects.find(rule => new RegExp("^" + rule.src).test(alternate));
        assert.ok(slashRule, alternate);
        assert.equal(alternate.replace(new RegExp("^" + slashRule.src), slashRule.headers.Location), url);
        assert.equal(cleanDocumentPath(alternate), url);
      }
    }
  }
});

test("recommendation guides link to the profiles and Finder presets they describe", async () => {
  const guides = [
    ["/best-indoor-plants", ["/finder?placement=indoors", "/compare", "/find-my-plant", "/floraview?plant=pothos"]],
    ["/low-maintenance-plants", ["/finder?placement=indoors&water=allow-to-dry-between-waterings",
      "/finder?placement=outdoors&water=little-once-established", "/compare"]],
  ];
  for (const { code } of site.languages) {
    for (const [guide, links] of guides) {
      const { body, meta } = await site.renderPage(guide, code);
      assert.equal(meta.schema["@type"], "CollectionPage");
      for (const item of meta.schema.mainEntity.itemListElement) {
        assert.ok(body.includes('href="' + new URL(item.url).pathname + '"'), item.url);
      }
      for (const path of links) {
        const href = site.localizedPath(code, path).replaceAll("&", "&amp;");
        assert.ok(body.includes('href="' + href + '"'), path);
      }
    }
  }
});

test("comparison examples and indoor Finder shortcuts work in every published language", async () => {
  const { buildSearchIndex, discover, readSelections } = await server.ssrLoadModule("/src/data/discovery.js");
  const { loadLanguage } = await server.ssrLoadModule("/src/i18n/resources.js");
  for (const { code } of site.languages) {
    const compare = await site.renderPage("/compare", code);
    const example = compare.body.match(/class="empty-state"([\s\S]*?)<\/section>/)?.[1];
    for (const slug of ["cast-iron-plant", "parlor-palm"]) {
      assert.ok(example?.includes('href="' + site.localizedPath(code, "/plants/" + slug) + '"'), code + slug);
    }

    const { body, meta } = await site.renderPage("/finder", code);
    const t = await loadLanguage(code, "/finder");
    const index = buildSearchIndex(t);
    const links = [...body.matchAll(/href="([^"]+\?[^"]+#finder-results)"/g)];
    assert.equal(links.length, 2);
    assert.ok(body.includes('id="finder-results"'));
    for (const [, href] of links) {
      const url = new URL(href.replaceAll("&amp;", "&"), site.origin);
      assert.equal(url.origin + url.pathname, meta.canonical);
      const { results } = discover(readSelections(url.searchParams), "", index);
      const lowLight = url.searchParams.has("sunlight");
      assert.ok(results.some(({ plant }) => plant.slug === (lowLight ? "cast-iron-plant" : "zz-plant")));
      for (const { traits } of results) {
        assert.ok(traits.placement.includes("Indoors"));
        if (lowLight) {
          assert.ok(traits.difficulty.includes("easy"));
          assert.ok(traits.sunlight.includes("Low indoor light"));
        } else {
          assert.ok(traits.water.includes("Allow to dry between waterings"));
        }
      }
    }
  }
});

test("localized guide links reach the Compare example, its full table and low-light results", async () => {
  for (const { code } of site.languages) {
    const low = await site.renderPage("/low-light-houseplants", code);
    const beginner = await site.renderPage("/blog/7-easy-houseplants-for-beginners", code);
    const compare = await site.renderPage("/compare", code);
    const href = path => 'href="' + site.localizedPath(code, path).replaceAll("&", "&amp;") + '"';
    for (const page of [low, beginner]) {
      assert.ok(page.body.match(/class="answer-guide[\s\S]*?<\/main>/)?.[0].includes(href("/compare")), code);
    }
    const id = "answer--low-light-houseplants-comparison";
    assert.ok(compare.body.includes(href("/low-light-houseplants#" + id)));
    assert.ok(low.body.includes('id="' + id + '"'));
    assert.ok(low.body.includes(href("/finder?placement=indoors&sunlight=low-indoor-light#finder-results")));
    if (code !== "en") {
      assert.doesNotMatch(compare.body, /See how they compare with a ZZ plant/);
      assert.doesNotMatch(low.body, /Compare houseplants by light|Find houseplants for low indoor light/);
    }
  }
});
