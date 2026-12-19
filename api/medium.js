import { parseMediumFeed } from "../server/mediumFeed.js";
import { feedLifetime, mediumFeed } from "../src/utils/medium.js";

const maxBytes = 2 * 1024 * 1024;
const retryDelay = 60 * 1000;
const staleLifetime = 24 * feedLifetime;
let cached;
let pending;
let retryAt = 0;

async function refresh() {
  const response = await fetch(mediumFeed, {
    headers: { Accept: "application/rss+xml, application/xml, text/xml" },
    signal: AbortSignal.timeout(8000),
    redirect: "error",
  });
  if (!response.ok) throw new Error("Medium unavailable");

  const decoder = new TextDecoder();
  let xml = "";
  let bytes = 0;
  for await (const chunk of response.body) {
    bytes += chunk.byteLength;
    if (bytes > maxBytes) throw new Error("RSS feed too large");
    xml += decoder.decode(chunk, { stream: true });
  }
  const articles = parseMediumFeed(xml + decoder.decode());
  cached = { articles, expiresAt: Date.now() + feedLifetime };
}

export default async function medium(req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("X-Robots-Tag", "noindex");
  res.setHeader("Cache-Control", "no-store");
  if (!["GET", "HEAD"].includes(req.method)) {
    res.setHeader("Allow", "GET, HEAD");
    res.statusCode = 405;
    return res.end(JSON.stringify({ error: "Method not allowed" }));
  }

  const now = Date.now();
  if ((!cached || now >= cached.expiresAt) && now >= retryAt) {
    pending ??= refresh()
      .catch(() => { retryAt = Date.now() + retryDelay; })
      .finally(() => { pending = null; });
    await pending;
  }

  const remaining = cached && cached.expiresAt - Date.now();
  if (!cached || remaining <= -staleLifetime) {
    res.statusCode = 503;
    res.setHeader("Retry-After", "60");
    return res.end(req.method === "HEAD" ? undefined : JSON.stringify({ error: "Medium unavailable" }));
  }
  if (remaining > 0) {
    // A warm function must not grant a second full hour to an older response.
    res.setHeader("Cache-Control", `public, max-age=0, s-maxage=${Math.floor(remaining / 1000)}, stale-if-error=86400`);
  }
  return res.end(req.method === "HEAD" ? undefined : JSON.stringify(cached));
}
