import { writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

// These are diagnostic requests from the operator's IP, not verified bot visits.
// Google-Extended is a robots product token, not an HTTP crawler user agent.
export const agents = {
  baseline: "FloraseekPublicAccessAudit/1.0 (+https://floraseek.org/about)",
  "OAI-SearchBot": "Mozilla/5.0 (compatible; OAI-SearchBot/1.4; +https://openai.com/searchbot)",
  "ChatGPT-User": "Mozilla/5.0 (compatible; ChatGPT-User/1.0; +https://openai.com/bot)",
  PerplexityBot: "Mozilla/5.0 (compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)",
  "Perplexity-User": "Mozilla/5.0 (compatible; Perplexity-User/1.0; +https://perplexity.ai/perplexity-user)",
  bingbot: "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)",
  Googlebot: "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
};

export const publicPaths = [
  "/", "/fr/", "/zh-hans/", "/about", "/contact", "/plants/pothos", "/plants/howea-forsteriana", "/finder", "/find-my-plant",
  "/compare", "/floraview", "/best-indoor-plants", "/low-maintenance-plants",
  "/blog/7-easy-houseplants-for-beginners", "/fr/plants/pothos", "/zh-hans/plants/pothos",
];

function attributes(tag) {
  return Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*["']([^"']*)["']/g)]
    .map(([, key, value]) => [key.toLowerCase(), value]));
}

export function inspectHtml(html) {
  const links = [...html.matchAll(/<link\b[^>]*>/gi)].map(match => attributes(match[0]));
  const metas = [...html.matchAll(/<meta\b[^>]*>/gi)].map(match => attributes(match[0]));
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] || "";
  const mainText = main.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  const scripts = [...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  let invalidJsonLd = 0;
  for (const [, value] of scripts) {
    try { JSON.parse(value); } catch { invalidJsonLd++; }
  }
  return {
    lang: html.match(/<html\b[^>]*lang=["']([^"']*)/i)?.[1] || null,
    canonical: links.find(link => link.rel === "canonical")?.href || null,
    ogUrl: metas.find(meta => meta.property === "og:url")?.content || null,
    alternateLanguages: links.filter(link => link.rel === "alternate" && link.hreflang).map(link => link.hreflang),
    robots: metas.filter(meta => /^(robots|googlebot|bingbot)$/i.test(meta.name || "")).map(meta => meta.content),
    h1Count: (html.match(/<h1(?:\s|>)/gi) || []).length,
    mainTextCharacters: mainText.length,
    jsonLdCount: scripts.length,
    invalidJsonLd,
    challengeSuspected: /Vercel Security Checkpoint|cf-chl-|Checking your browser|verify you are human/i.test(html),
  };
}

async function request(url, agent, redirect = "follow") {
  try {
    const response = await fetch(url, {
      headers: { "User-Agent": agents[agent], Accept: "text/html,text/plain,application/xml;q=0.9,*/*;q=0.8" },
      redirect, signal: AbortSignal.timeout(15000),
    });
    // Public pages are small; cap the response to prevent unexpected unbounded downloads.
    const reader = response.body?.getReader();
    const chunks = [];
    let bytes = 0;
    if (reader) {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        bytes += value.byteLength;
        if (bytes > 5 * 1024 * 1024) { await reader.cancel(); throw new Error("Response exceeds 5 MiB"); }
        chunks.push(value);
      }
    }
    const body = Buffer.concat(chunks).toString("utf8");
    const headers = Object.fromEntries(["content-type", "x-robots-tag", "server", "location", "x-vercel-mitigated", "cf-mitigated", "etag"]
      .map(name => [name, response.headers.get(name)]).filter(([, value]) => value !== null));
    return {
      url, agent, status: response.status, finalUrl: response.url, headers, bytes,
      ...(headers["content-type"]?.includes("text/html") ? { html: inspectHtml(body) } : {}),
      ...(new URL(url).pathname === "/robots.txt" ? { body } : {}),
      ...(new URL(url).pathname === "/sitemap.xml" ? { sitemapUrlCount: (body.match(/<loc>/g) || []).length } : {}),
    };
  } catch (error) {
    return { url, agent, error: [error.message, error.cause?.code].filter(Boolean).join(": ") };
  }
}

const publicOrigin = "https://floraseek.org";

// A preview serves the public site's canonical URLs but must remain unindexed.
// Never follow a redirect from an isolated preview to the live site.
export async function auditPreview(origin) {
  const url = new URL(origin);
  if (url.protocol !== "https:" || !url.hostname.endsWith(".vercel.app") ||
      url.hostname === "floraseek.vercel.app" || url.href !== url.origin + "/") {
    throw new Error("Use the HTTPS origin of the isolated Vercel preview");
  }
  return runAudit(url.origin, undefined, true);
}

export async function audit(origin = publicOrigin, previewOrigin) {
  return runAudit(origin, previewOrigin, false);
}

async function runAudit(origin, previewOrigin, previewOnly) {
  const site = new URL(origin);
  if (!["https:", "http:"].includes(site.protocol)) throw new Error("Use an HTTP(S) origin");
  const canonicalOrigin = previewOnly ? publicOrigin : site.origin;
  const paths = ["/robots.txt", ...publicPaths];
  if (previewOnly) {
    for (const prefix of ["", "/fr", "/zh-hans"]) paths.push(prefix + "/plants/alocasia-macrorrhizos");
  }
  const tasks = [];
  for (const agent of Object.keys(agents)) {
    for (const path of paths) tasks.push({ url: new URL(path, site).href, agent, expected: 200 });
  }
  tasks.push({ url: new URL("/sitemap.xml", site).href, agent: "baseline", expected: 200 });
  for (const prefix of ["", "/fr", "/zh-hans"]) {
    tasks.push({ url: new URL(prefix + "/__floraseek_crawler_audit_missing__", site).href, agent: "baseline", expected: 404 });
  }
  if (!previewOnly && site.origin === publicOrigin) {
    const redirects = [
      ["http://floraseek.org/", "/"], ["/index.html", "/"], ["/fr", "/fr/"], ["/zh-hans", "/zh-hans/"],
      ["/about/", "/about"], ["/zh-hans/plants/pothos/", "/zh-hans/plants/pothos"],
    ];
    for (const host of ["www.floraseek.org", "floraseek.vercel.app"]) {
      for (const path of ["/", "/fr/finder?placement=indoors", "/zh-hans/plants/pothos"]) {
        redirects.push(["https://" + host + path, path]);
      }
    }
    for (const [from, to] of redirects) {
      tasks.push({ url: new URL(from, site).href, agent: "baseline", expected: 308,
        redirect: "manual", destination: new URL(to, site).href });
    }
  }
  if (!previewOnly && previewOrigin) tasks.push({ url: new URL("/", previewOrigin).href, agent: "baseline", expected: 200, preview: true });
  const results = new Array(tasks.length);
  let next = 0;
  // At most three simultaneous requests; no retries or recursive site crawl.
  await Promise.all(Array.from({ length: 3 }, async () => {
    while (next < tasks.length) {
      const index = next++;
      const task = tasks[index];
      const result = await request(task.url, task.agent, previewOnly ? "manual" : task.redirect);
      const problems = [];
      if (result.error) problems.push(result.error);
      if (result.status !== task.expected) problems.push(`Expected HTTP ${task.expected}`);
      if (task.destination && (!result.headers?.location || new URL(result.headers.location, task.url).href !== task.destination)) {
        problems.push("Expected redirect to " + task.destination);
      }
      if (task.expected === 200 && result.finalUrl !== task.url) problems.push("Unexpected redirect");
      if (task.expected === 200 && !task.url.endsWith("/robots.txt") && !task.url.endsWith("/sitemap.xml") && !result.html) problems.push("Expected HTML");
      if (result.html?.challengeSuspected || result.headers?.["x-vercel-mitigated"] === "challenge" || result.headers?.["cf-mitigated"] === "challenge") problems.push("Possible bot challenge");
      if (task.expected === 200 && result.html && !task.preview) {
        const canonical = new URL(new URL(task.url).pathname, canonicalOrigin).href;
        if (result.html.h1Count !== 1 || result.html.mainTextCharacters < 200) problems.push("Missing substantial prerendered main content");
        if (!result.html.canonical) problems.push("Missing canonical");
        else if (result.html.canonical !== canonical) problems.push("Unexpected canonical URL");
        if (result.html.ogUrl !== canonical) problems.push("Unexpected Open Graph URL");
        if (!["en", "fr", "zh-Hans", "x-default"].every(lang => result.html.alternateLanguages.includes(lang))) problems.push("Missing language alternates");
        const robots = previewOnly ? result.html.robots : [result.headers["x-robots-tag"], ...result.html.robots];
        if (/noindex/i.test(robots.join(" "))) problems.push("Public page is noindex");
        if (!result.html.jsonLdCount || result.html.invalidJsonLd) problems.push("Missing or invalid JSON-LD");
      }
      if (new URL(task.url).pathname === "/robots.txt" && result.body) {
        const directives = result.body.split(/\r?\n/).map(line => line.replace(/#.*/, "").trim()).filter(Boolean);
        const baseline = ["User-agent: *", "Allow: /", `Sitemap: ${canonicalOrigin}/sitemap.xml`];
        if (JSON.stringify(directives) !== JSON.stringify(baseline)) problems.push("Robots policy changed: review crawl and training permissions");
      }
      if ((previewOnly || task.preview) && !/\bnoindex\b/i.test(result.headers?.["x-robots-tag"] || "")) problems.push("Preview lacks X-Robots-Tag: noindex");
      results[index] = { ...result, expectedStatus: task.expected, problems };
    }
  }));
  return {
    checkedAt: new Date().toISOString(), origin: site.origin,
    limitation: "User-agent probes originate from the operator's IP. They do not verify provider IP access, private WAF rules, indexing, citations or ranking.",
    results,
  };
}

async function main() {
  const options = Object.fromEntries(process.argv.slice(2).map(value => {
    const at = value.indexOf("=");
    if (at === -1 || !["--origin", "--json", "--preview-origin", "--preview-only"].includes(value.slice(0, at))) {
      throw new Error("Usage: node scripts/audit-crawler-access.mjs [--origin=URL] [--preview-origin=URL] [--json=FILE] or --preview-only=URL [--json=FILE]");
    }
    return [value.slice(2, at), value.slice(at + 1)];
  }));
  const isolated = Object.hasOwn(options, "preview-only");
  if (isolated && ("origin" in options || "preview-origin" in options)) throw new Error("Use --preview-only by itself or with --json");
  const report = isolated ? await auditPreview(options["preview-only"]) : await audit(options.origin, options["preview-origin"]);
  if (options.json) await writeFile(options.json, JSON.stringify(report, null, 2) + "\n");
  console.table(report.results.map(result => ({
    agent: result.agent, path: new URL(result.url).pathname,
    status: result.status || "ERROR", main: result.html?.mainTextCharacters || "",
    problems: result.problems.join("; "),
  })));
  const problems = report.results.filter(result => result.problems.length).length;
  console.log(`${report.results.length} requests; ${problems} results need attention. ${report.limitation}`);
  if (options.json) console.log("Full report: " + options.json);
  if (problems) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
