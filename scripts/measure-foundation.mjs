// Run after npm run build with node --expose-gc scripts/measure-foundation.mjs.
// Compare identical inputs on the same machine. These are not field timings.
import { readFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import { createServer } from "vite";
import { createPlantSearch, plants } from "../src/data/plants.js";

const html = await readFile("dist/index.html", "utf8");
let bytes = 0, gzip = 0;
for (const [, path] of html.matchAll(/"(\/assets\/[^"]+\.(?:js|css))"/g)) {
  const buffer = await readFile("dist" + path);
  bytes += buffer.length;
  gzip += gzipSync(buffer).length;
}
console.log("HTML-linked JS and CSS", { bytes, gzip });

const query = "Dracaena trifasciata";
for (let i = 0; i < 4; i++) {
  const search = createPlantSearch();
  const start = performance.now();
  let matches = 0;
  for (let n = 1; n <= query.length; n++) matches += search(query.slice(0, n)).length;
  console.log("Header search prefixes", { ms: (performance.now() - start).toFixed(1), matches });
}

const server = await createServer({
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  appType: "custom",
  // Only SSR imports are measured. Client dependency discovery can still be
  // crawling unrelated HTML when this short-lived server shuts down.
  optimizeDeps: { noDiscovery: true, include: [] },
});
try {
  const { loadLanguage } = await server.ssrLoadModule("/src/i18n/resources.js");
  const { loadSections } = await server.ssrLoadModule("/src/i18n/catalogs.js");
  const locales = ["fr", "zh-Hans"];
  for (const locale of locales) {
    await loadSections(locale, ["interface", "names", "site-info", "profiles", "finder", ...plants.map(p => "guide-" + p.id)]);
  }
  global.gc();
  const before = process.memoryUsage().heapUsed;
  const start = performance.now();
  for (const locale of locales) {
    for (const plant of plants) await loadLanguage(locale, "/plants/" + plant.slug);
  }
  global.gc();
  console.log("Warm translated profiles", {
    count: plants.length * locales.length,
    ms: Math.round(performance.now() - start),
    heapDeltaMB: ((process.memoryUsage().heapUsed - before) / 1e6).toFixed(2),
  });
} finally {
  await server.close();
}
