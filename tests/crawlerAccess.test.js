import assert from "node:assert/strict";
import { test } from "node:test";
import { inspectHtml, agents } from "../scripts/audit-crawler-access.mjs";

test("crawler audit extracts HTML without executing JavaScript and flags challenges", () => {
  const html = `<html lang="fr"><head><link href="https://www.floraseek.org/fr/finder" rel="canonical">
    <link rel="alternate" hreflang="zh-Hans" href="https://www.floraseek.org/zh-hans/finder">
    <meta content="index, follow" name="robots"><script type="application/ld+json">{"@type":"WebPage"}</script>
    </head><body><main><h1>Recherche</h1><p>Une plante pour votre maison.</p><script>throw new Error("Not executed")</script></main></body></html>`;
  const result = inspectHtml(html);
  assert.equal(result.lang, "fr");
  assert.equal(result.canonical, "https://www.floraseek.org/fr/finder");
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
