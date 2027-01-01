import assert from "node:assert/strict";
import { test } from "node:test";
import { inspectHtml, agents, auditPreview, publicPaths } from "../scripts/audit-crawler-access.mjs";

test("crawler audit extracts HTML without executing JavaScript and flags challenges", () => {
  const html = `<html lang="fr"><head><link href="https://floraseek.org/fr/finder" rel="canonical">
    <link rel="alternate" hreflang="zh-Hans" href="https://floraseek.org/zh-hans/finder">
    <meta content="index, follow" name="robots"><script type="application/ld+json">{"@type":"WebPage"}</script>
    </head><body><main><h1>Recherche</h1><p>Une plante pour votre maison.</p><script>throw new Error("Not executed")</script></main></body></html>`;
  const result = inspectHtml(html);
  assert.equal(result.lang, "fr");
  assert.equal(result.canonical, "https://floraseek.org/fr/finder");
  assert.deepEqual(result.alternateLanguages, ["zh-Hans"]);
  assert.deepEqual(result.robots, ["index, follow"]);
  assert.equal(result.h1Count, 1);
  assert.equal(result.jsonLdCount, 1);
  assert.equal(result.invalidJsonLd, 0);
  assert.ok(result.mainTextCharacters > 20 && result.mainTextCharacters < 70);
  assert.equal(result.challengeSuspected, false);
  assert.equal(inspectHtml("<html><title>Vercel Security Checkpoint</title></html>").challengeSuspected, true);
  assert.equal(inspectHtml('<script type="application/ld+json">invalid</script>').invalidJsonLd, 1);
});

test("crawler probes do not mistake the Google-Extended product token for an HTTP crawler", () => {
  assert.ok(agents.Googlebot && agents["OAI-SearchBot"] && agents.PerplexityBot && agents.bingbot);
  assert.ok(!agents["Google-Extended"] && !agents.GPTBot);
});

test("preview crawler checks stay on one origin and distinguish header protection from page metadata", async t => {
  const host = "https://floraseek-test.vercel.app";
  const live = "https://floraseek.org";
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    calls.push([url, options.redirect]);
    const path = new URL(url).pathname;
    const headers = { "x-robots-tag": "noindex", "content-type": "text/html" };
    const missing = path.includes("__floraseek_crawler_audit_missing__");
    const canonical = (path === "/finder" ? host : live) + path;
    let body = `<link rel="canonical" href="${canonical}"><meta property="og:url" content="${canonical}">
      ${["en", "fr", "zh-Hans", "x-default"].map(lang => `<link rel="alternate" hreflang="${lang}">`).join("")}
      <script type="application/ld+json">{}</script><main><h1>Title</h1>${"a".repeat(220)}</main>`;
    if (path === "/about") delete headers["x-robots-tag"];
    if (path === "/compare") body += '<meta name="robots" content="noindex">';
    if (path === "/robots.txt") {
      headers["content-type"] = "text/plain";
      body = "User-agent: *\nAllow: /\nSitemap: " + live + "/sitemap.xml";
    }
    const response = new Response(body, { headers, status: missing ? 404 : 200 });
    return Object.defineProperty(response, "url", { value: url });
  });
  for (const origin of [live, "https://floraseek.vercel.app", host + "/finder", "http://example.vercel.app", ""]) {
    await assert.rejects(auditPreview(origin));
  }
  assert.equal(calls.length, 0);
  const { results } = await auditPreview(host);
  assert.equal(calls.length, (publicPaths.length + 4) * Object.keys(agents).length + 4);
  assert.ok(calls.every(([url, redirect]) => new URL(url).origin === host && redirect === "manual"));
  assert.ok(calls.some(([url]) => url === host + "/fr/plants/alocasia-macrorrhizos"));
  for (const { url, problems } of results) {
    const expected = {
      "/finder": ["Unexpected canonical URL", "Unexpected Open Graph URL"],
      "/about": ["Preview lacks X-Robots-Tag: noindex"],
      "/compare": ["Public page is noindex"],
    };
    assert.deepEqual(problems, expected[new URL(url).pathname] ?? [], url);
  }
});
