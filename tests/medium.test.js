import assert from "node:assert/strict";
import test from "node:test";
import medium from "../api/medium.js";
import { parseMediumFeed } from "../server/mediumFeed.js";
import { getBlogSearchText, getPublishedBlogPosts } from "../src/data/blogPosts.js";
import { articleUrl, coverUrl, feedLifetime, mediumProfile } from "../src/utils/medium.js";

const rss = items => `<?xml version="1.0"?><rss><channel>${items}</channel></rss>`;
const item = ({
  title = "Garden notes", url = mediumProfile + "/garden-notes-001122334455",
  date = "Sat, 24 Oct 2026 01:14:55 GMT", body = "<p>New leaves on the fern.</p>", extra = "",
} = {}) => `<item>
  <title><![CDATA[${title}]]></title>
  <link>${url}</link>
  <pubDate>${date}</pubDate>
  <category><![CDATA[Indoor gardening]]></category>
  <content:encoded><![CDATA[${body}]]></content:encoded>
  ${extra}
</item>`;

test("RSS becomes plain previews with no article HTML, tracking pixels or full text", () => {
  const cover = "https://cdn-images-1.medium.com/max/1024/1*sample.png";
  const article = item({
    title: '<b>Grow</b> &amp; learn<script>danger()</script>',
    body: `<style>secret</style><p>Ferns&nbsp;&amp; <strong>flowers</strong></p>
      <script>danger()</script><iframe>hidden</iframe>
      <img src="https://medium.com/_/stat?event=tracked" width="1">
      <img src="https://miro.medium.com/pixel" height="1">
      <img src="https://untrusted.example/cover">
      <figure><img src="${cover}" onerror="danger()"><figcaption>credit</figcaption></figure>
      <p>${"fern ".repeat(440)}Private ending</p>`,
  });
  const [post] = parseMediumFeed(rss(article));
  assert.equal(post.title, "Grow & learn");
  assert.equal(post.coverImage, cover);
  assert.equal(post.minutes, 3);
  assert.equal(post.date, "2026-10-24");
  assert.match(post.description, /^Ferns & flowers fern /);
  assert.ok(post.description.length <= 176);
  assert.doesNotMatch(JSON.stringify(post), /<|danger|credit|hidden|secret|tracked|Private ending/);
  assert.match(getBlogSearchText(post), /indoor gardening/);
  assert.ok(getPublishedBlogPosts().every(local => local.url !== post.url));
});

test("short stories, description-only feeds, missing images and RSS media fallbacks", () => {
  const [short] = parseMediumFeed(rss(item({ body: "<p>A tiny story.</p><img src='https://medium.com/_/stat'>" })));
  assert.equal(short.coverImage, null);
  assert.equal(short.minutes, 1);
  assert.ok(short.description && !short.description.includes("A tiny story."));
  const [summary] = parseMediumFeed(rss(item({
    body: "",
    extra: `<description>&lt;p&gt;A preview of a much longer story.&lt;/p&gt;</description>
      <media:content url="https://miro.medium.com/cover.jpg" />`,
  })));
  assert.match(summary.description, /^A preview/);
  assert.equal(summary.coverImage, "https://miro.medium.com/cover.jpg");
});

test("rejects unsafe destinations, skips malformed items and sorts by publication time", () => {
  for (const url of ["javascript:alert(1)", "data:text/html,hi", "//medium.com/x", "https://medium.com.bad.test/x",
    "http://medium.com/x", "https://medium.com@bad.test/x", "https://bad.test@medium.com/x", "https://medium.com:8080/x"]) {
    assert.equal(articleUrl(url), null);
    assert.equal(coverUrl(url), null);
  }
  assert.equal(coverUrl("https://medium.com/_/stat"), null);
  assert.equal(coverUrl("https://miro.medium.com.bad.test/x"), null);
  const posts = parseMediumFeed(rss(
    item() + item({ title: "Duplicate", url: mediumProfile + "/garden-notes-001122334455?source=rss" })
    + item({ title: "Latest", date: "Sat, 24 Oct 2026 07:15:00 GMT", url: mediumProfile + "/latest?source=rss" })
    + item({ title: "Invalid", url: "https://bad.test/x" }) + item({ date: "unknown", url: mediumProfile + "/bad" })
  ));
  assert.deepEqual(posts.map(post => post.title), ["Latest", "Garden notes"]);
  assert.equal(posts[0].url, mediumProfile + "/latest");
  assert.deepEqual(parseMediumFeed(rss("")), []);
  for (const invalid of ["<html>Blocked</html>", "<rss><channel>", rss(item({ title: "" }))]) {
    assert.throws(() => parseMediumFeed(invalid));
  }
});

async function request(method = "GET") {
  const headers = new Headers();
  const res = {
    statusCode: 200,
    setHeader: (name, value) => headers.set(name, value),
    end: body => { res.body = body && JSON.parse(body); },
  };
  await medium({ method, url: "/api/medium?url=https://bad.test" }, res);
  return { status: res.statusCode, headers, body: res.body };
}

test("the endpoint shares requests, refreshes hourly and recovers after Medium outages", async t => {
  let now = Date.parse("2026-12-19T00:00:00Z");
  t.mock.method(Date, "now", () => now);
  let response = () => new Response("Unavailable", { status: 503 });
  const fetchMock = t.mock.method(globalThis, "fetch", async () => response());
  const disallowed = await request("POST");
  assert.equal(disallowed.status, 405);
  assert.equal(fetchMock.mock.callCount(), 0);

  const failed = await request();
  assert.equal(failed.status, 503);
  assert.equal(failed.headers.get("cache-control"), "no-store");
  assert.equal(failed.headers.get("retry-after"), "60");
  await request();
  assert.equal(fetchMock.mock.callCount(), 1);
  assert.equal(fetchMock.mock.calls[0].arguments[0], "https://medium.com/feed/@netttttgg69");
  assert.ok(fetchMock.mock.calls[0].arguments[1].signal instanceof AbortSignal);

  now += 60_000;
  response = () => new Response(rss(item()));
  const [first, concurrent] = await Promise.all([request(), request()]);
  assert.equal(fetchMock.mock.callCount(), 2);
  assert.equal(first.status, 200);
  assert.equal(first.headers.get("x-robots-tag"), "noindex");
  assert.match(first.headers.get("cache-control"), /s-maxage=3600/);
  assert.equal(first.body.expiresAt, now + 3_600_000);
  assert.deepEqual(first.body, concurrent.body);

  now += feedLifetime - 1000;
  const head = await request("HEAD");
  assert.equal(head.body, undefined);
  assert.match(head.headers.get("cache-control"), /s-maxage=1,/);
  assert.equal(fetchMock.mock.callCount(), 2);

  now += 1000;
  response = () => new Response(rss(item({ title: "New story" })));
  const latest = await request();
  assert.equal(latest.body.articles[0].title, "New story");
  assert.equal(fetchMock.mock.callCount(), 3);

  now += feedLifetime;
  response = () => new Response("<html>Service interruption</html>");
  const stale = await request();
  assert.deepEqual(stale.body, latest.body);
  assert.equal(stale.headers.get("cache-control"), "no-store");
  now += 24 * feedLifetime;
  response = () => { throw new Error("network offline"); };
  assert.equal((await request()).status, 503);
  now += 60_000;
  response = () => new Response(rss(item({ body: "a".repeat(2 * 1024 * 1024) })));
  assert.equal((await request()).status, 503);
  now += 60_000;
  response = () => new Response(rss(item()));
  assert.equal((await request()).status, 200);
});
