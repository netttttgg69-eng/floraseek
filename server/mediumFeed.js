import { DomUtils, parseDocument, Parser } from "htmlparser2";
import { articleUrl, coverUrl } from "../src/utils/medium.js";

const ignored = new Set(["script", "style", "noscript", "template", "iframe", "svg", "figcaption"]);
const blocks = new Set(["p", "br", "div", "li", "blockquote", "h1", "h2", "h3", "h4", "pre"]);

// Only collect visible text and a trusted image URL. Never return the RSS HTML.
function summarizeHtml(html) {
  let text = "";
  let coverImage = null;
  let hidden = 0;
  const parser = new Parser({
    onopentag(name, attrs) {
      if (ignored.has(name)) hidden++;
      if (hidden) return;
      if (blocks.has(name)) text += " ";
      if (name === "img" && !coverImage && !(parseInt(attrs.width) <= 1 || parseInt(attrs.height) <= 1)) {
        coverImage = coverUrl(attrs.src);
      }
    },
    onclosetag(name) {
      if (ignored.has(name)) hidden--;
      if (blocks.has(name)) text += " ";
    },
    ontext(chunk) {
      if (!hidden) text += chunk;
    },
  });
  parser.end(html);
  return { text: text.replace(/\s+/gu, " ").trim(), coverImage };
}

function excerpt(text) {
  // Even a very short post should remain a preview.
  const limit = Math.min(175, Math.floor(text.length / 2));
  const preview = text.slice(0, limit);
  const end = preview.search(/[.!?。！？](?=\s|$)[^.!?。！？]*$/u);
  if (end >= 65) return preview.slice(0, end + 1);
  const space = preview.lastIndexOf(" ");
  return preview ? preview.slice(0, space > limit / 2 ? space : limit) + "…" : "";
}

function children(node, name) {
  return DomUtils.getElementsByTagName(name, node.children, false);
}

function field(item, name) {
  return DomUtils.textContent(children(item, name)).trim();
}

export function parseMediumFeed(xml) {
  const doc = parseDocument(xml, { xmlMode: true });
  const rss = children(doc, "rss")[0];
  const channel = rss && children(rss, "channel")[0];
  if (!channel || !xml.trimEnd().endsWith("</rss>")) throw new Error("Invalid RSS feed");

  const items = children(channel, "item");
  const stories = new Map();
  for (const item of items) {
    const url = articleUrl(field(item, "link"));
    const timestamp = Date.parse(field(item, "pubDate"));
    const title = summarizeHtml(field(item, "title")).text.slice(0, 250);
    if (!url || !Number.isFinite(timestamp) || !title || stories.has(url)) continue;

    const { text, coverImage } = summarizeHtml(field(item, "content:encoded") || field(item, "description"));
    const media = children(item, "media:content")[0] || children(item, "enclosure")[0];
    stories.set(url, {
      url,
      title,
      description: excerpt(text),
      coverImage: coverImage || coverUrl(media?.attribs.url),
      date: new Date(timestamp).toISOString().slice(0, 10),
      timestamp,
      minutes: Math.max(1, Math.ceil(text.split(" ").length / 220)),
      topics: children(item, "category").slice(0, 10).map(tag => summarizeHtml(DomUtils.textContent(tag)).text.slice(0, 60)),
      category: "Medium",
    });
  }
  if (items.length && !stories.size) throw new Error("No valid Medium articles");
  return [...stories.values()].sort((a, b) => b.timestamp - a.timestamp).slice(0, 10);
}
