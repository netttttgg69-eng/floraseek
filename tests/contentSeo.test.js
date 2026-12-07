import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { blogPosts, getBlogPostBySlug, getPublishedBlogPosts } from "../src/data/blogPosts.js";
import { plants } from "../src/data/plants.js";

test("unfinished editorial drafts remain stored but cannot be published or linked as articles", () => {
  const draft = blogPosts.find(post => post.slug === "the-story-behind-floraseek");
  assert.equal(draft.status, "draft");
  assert.ok(draft.content.some(block => block.title === "Editable draft"));
  assert.equal(getBlogPostBySlug(draft.slug), undefined);
  assert.ok(!getPublishedBlogPosts().includes(draft));
  for (const post of getPublishedBlogPosts()) {
    const content = JSON.stringify(post);
    assert.doesNotMatch(content, /\[(?:add|write|describe)\b|Editable draft/i, post.slug);
  }
});

test("published article links resolve to current pages, profiles or published guides", () => {
  const pages = JSON.parse(readFileSync(new URL("../src/i18n/pages.json", import.meta.url)));
  const paths = new Set([
    ...Object.keys(pages),
    ...plants.map(plant => "/plants/" + plant.slug),
    ...getPublishedBlogPosts().map(post => "/blog/" + post.slug),
  ]);
  for (const post of getPublishedBlogPosts()) {
    for (const block of post.content) {
      const links = [block.to, ...(block.children || []).map(child => child.to)].filter(Boolean);
      for (const link of links) {
        const url = new URL(link, "https://www.floraseek.org");
        assert.ok(paths.has(url.pathname), post.slug + ": " + link);
      }
      for (const slug of block.plantSlugs || []) {
        assert.ok(paths.has("/plants/" + slug), post.slug + ": " + slug);
      }
    }
  }
});
