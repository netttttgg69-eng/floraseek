import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "vite";
import { plants } from "../src/data/plants.js";

let server, site;
before(async () => {
  server = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    appType: "custom",
  });
  site = await server.ssrLoadModule("/src/entry-server.jsx");
});
after(() => server?.close());

test("indexable pages and canonical profile URLs render without a browser", async () => {
  for (const { code } of site.languages) {
    const titles = new Set();
    const descriptions = new Set();
    for (const path of site.canonicalPaths) {
      const { body, meta } = await site.renderPage(path, code);
      assert.equal(meta.canonical, site.origin + site.localizedPath(code, path));
      assert.equal(body.match(/<h1[ >]/g)?.length, 1, path);
      if (!meta.indexable) continue;
      assert.ok(meta.schema && meta.alternates.length, path);
      assert.ok(!titles.has(meta.title) && !descriptions.has(meta.description), path);
      titles.add(meta.title);
      descriptions.add(meta.description);
    }
    for (const { slug } of plants) assert.ok(site.canonicalPaths.includes("/plants/" + slug));
  }
});

test("legacy, personal, draft and missing routes stay outside the indexable set", async () => {
  const alias = await site.renderPage("/aloevera", "fr");
  assert.equal(alias.redirect, "/fr/plants/aloe-vera");
  assert.ok(!site.canonicalPaths.includes("/aloevera"));
  for (const path of ["/saved-plants", "/blog/the-story-behind-floraseek", "/missing-page"]) {
    const { meta } = await site.renderPage(path, "en");
    assert.equal(meta.indexable, false, path);
    assert.deepEqual(meta.alternates, [], path);
  }
});

test("the indoor shortlist links to the same profiles it describes in structured data", async () => {
  for (const { code } of site.languages) {
    const { body, meta } = await site.renderPage("/best-indoor-plants", code);
    for (const item of meta.schema.mainEntity.itemListElement) {
      assert.ok(body.includes('href="' + new URL(item.url).pathname + '"'), item.url);
    }
    for (const path of ["/finder?placement=indoors", "/compare", "/find-my-plant", "/floraview?plant=pothos"]) {
      assert.ok(body.includes('href="' + site.localizedPath(code, path) + '"'), path);
    }
  }
});
