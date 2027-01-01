import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createServer } from "vite";

const template = await readFile("dist/index.html", "utf8");
const escape = value => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
// Static aliases also work on ordinary static hosts and without JavaScript.
function redirectDocument(locale, meta, path) {
  const target = escape(path);
  return `<!doctype html>
<html lang="${locale}">
  <head>
    <meta charset="utf-8">
    <title>${escape(meta.title)}</title>
    <link rel="canonical" href="${escape(meta.canonical)}">
    <script>location.replace(${JSON.stringify(path).replaceAll("<", "\\u003c")} + location.search + location.hash)</script>
    <meta http-equiv="refresh" content="0; url=${target}">
  </head>
  <body><a href="${target}">${escape(meta.title)}</a></body>
</html>`;
}

const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false, watch: null }, appType: "custom" });
try {
  const { renderPage, canonicalPaths, legacyPaths, localizedPath, languages, origin } = await server.ssrLoadModule("/src/entry-server.jsx");
  const urls = new Map();
  for (const { code } of languages) {
    for (const path of [...canonicalPaths, ...legacyPaths, "/my-garden", "/404"]) {
      const { body, meta, redirect } = await renderPage(path, code);
      const dir = join("dist", localizedPath(code, path));
      await mkdir(dir, { recursive: true });
      if (redirect) {
        await writeFile(join(dir, "index.html"), redirectDocument(code, meta, redirect));
        continue;
      }
      const head = [
        meta.canonical && `<link data-floraseek-seo rel="canonical" href="${escape(meta.canonical)}">`,
        ...meta.alternates.map(([lang, href]) => `<link data-floraseek-seo rel="alternate" hreflang="${lang}" href="${escape(href)}">`),
        ...meta.social.map(([attribute, name, content]) => `<meta data-floraseek-seo ${attribute}="${name}" content="${escape(content)}">`),
        meta.schema && `<script data-floraseek-seo type="application/ld+json">${JSON.stringify(meta.schema).replaceAll("<", "\\u003c")}</script>`,
        meta.breadcrumbSchema && `<script data-floraseek-seo type="application/ld+json">${JSON.stringify(meta.breadcrumbSchema).replaceAll("<", "\\u003c")}</script>`,
        meta.identitySchema && `<script data-floraseek-seo type="application/ld+json">${JSON.stringify(meta.identitySchema).replaceAll("<", "\\u003c")}</script>`,
        !meta.indexable && '<meta data-floraseek-seo name="robots" content="noindex, follow">',
      ].filter(Boolean).join("\n    ");
      const html = template.replace('<html lang="en">', `<html lang="${code}">`)
        .replace(/<title>.*?<\/title>/, () => `<title>${escape(meta.title)}</title>`)
        .replace(/(<meta\s+name="description"\s+content=")[^"]*/, (_, prefix) => prefix + escape(meta.description))
        .replace("</head>", () => head + "\n  </head>").replace('<div id="root"></div>', () => '<div id="root">' + body + "</div>");
      await writeFile(join(dir, "index.html"), html);
      if (meta.indexable) {
        const requestedUrl = origin + localizedPath(code, path);
        if (meta.canonical !== requestedUrl) throw new Error("Noncanonical sitemap entry: " + requestedUrl);
        // Record actual editorial changes only. Rebuilding does not refresh dates.
        const lastmod = ["/", "/about", "/contact"].includes(path) ? "2027-01-01" : null;
        urls.set(meta.canonical, { alternates: meta.alternates, lastmod });
      }
    }
  }
  const entries = Array.from(urls, ([url, { alternates, lastmod }]) => "<url><loc>" + escape(url) + "</loc>" +
    (lastmod ? "<lastmod>" + lastmod + "</lastmod>" : "") +
    alternates.map(([lang, href]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${escape(href)}"/>`).join("") + "</url>");
  await writeFile("dist/sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + entries.join("\n") + "\n</urlset>\n");
  await writeFile("dist/robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`);
  console.log("Pre-rendered " + entries.length + " indexable URLs.");
} finally {
  await server.close();
}
