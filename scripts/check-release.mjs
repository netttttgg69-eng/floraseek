// Compare like-for-like built project directories. Never contact the deployed site.
import assert from "node:assert/strict";
import { readFile, readdir, realpath } from "node:fs/promises";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

assert.ok(process.argv[2], "Usage: npm run check:release -- <previous project directory containing dist and vercel.json>");
const current = await realpath("dist");
const prior = await realpath(join(process.argv[2], "dist"));
assert.notEqual(current, prior, "Choose an independent baseline build");
const read = (root, path) => readFile(join(root, path), "utf8");

async function payload(root) {
  const home = await read(root, "index.html");
  const linked = [...home.matchAll(/"(\/assets\/[\w-]+\.(?:js|css))"/g)].map(match => match[1]);
  assert.ok(linked.length && new Set(linked).size === linked.length, "Missing or duplicate initial assets");
  let bytes = 0, gzip = 0, entry = 0;
  for (const path of linked) {
    const data = await readFile(join(root, path));
    bytes += data.length;
    gzip += gzipSync(data).length;
    if (/^\/assets\/index-.*\.js$/.test(path)) entry = data.length;
  }
  assert.ok(entry > 0, "Missing entry point");
  return { entry, bytes, gzip, linked: linked.map(normalizeAsset) };
}

// Vite content hashes change transitively. Preserve module names, loading
// attributes, ordering, canonical URLs, alternates and all inline metadata.
function normalizeAsset(path) {
  return path.replace(/-[\w-]{8}\.(js|css)$/, ".$1");
}

function head(html) {
  assert.ok(html.includes("</head>"));
  return html.split("</head>", 1)[0].replace(/(?:src|href)="\/assets\/[\w-]+\.(?:js|css)"/g,
    tag => normalizeAsset(tag.slice(0, -1)) + '"');
}

const before = await payload(prior);
const after = await payload(current);
console.log({ before, after, gzipDelta: after.gzip - before.gzip });
assert.ok(after.entry <= 500000, "Entry exceeds the 500 kB Vite warning threshold");
assert.deepEqual(after.linked, before.linked, "Review homepage preload changes");
const assets = await readdir(join(current, "assets"));
for (const name of ["FinderPage", "Workspace", "RewardPanel", "FloraViewPage", "PlantCanvas", "DesignDialog", "DoctorDialog"]) {
  assert.ok(assets.some(file => file.startsWith(name + "-") && file.endsWith(".js")), name + " missing separate chunk");
  assert.ok(!after.linked.includes("/assets/" + name + ".js"), name + " loaded on the homepage");
}

assert.equal(await read(".", "vercel.json"), await read(process.argv[2], "vercel.json"), "Hosting routes changed");
for (const path of ["robots.txt", "sitemap.xml", "www-preferences.html"]) {
  assert.ok(await read(current, path) === await read(prior, path), path + " changed");
}
const documents = async root => (await readdir(root, { recursive: true })).filter(file => file.endsWith(".html")).sort();
const pages = await documents(current);
assert.deepEqual(pages, await documents(prior), "Generated HTML paths changed");
let redirects = 0;
for (const path of pages) {
  const [a, b] = await Promise.all([read(prior, path), read(current, path)]);
  assert.ok(head(a) === head(b), "Document head changed at " + path);
  if (a.includes("location.replace(") || b.includes("location.replace(")) {
    assert.ok(a === b, "Redirect changed at " + path);
    redirects++;
  }
}
console.log("Verified", pages.length, "HTML heads,", redirects, "redirects, hosting rules, robots, sitemap and preference bridge.");
