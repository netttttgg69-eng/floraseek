import { useEffect, useState } from "react";
import { articleUrl, coverUrl, feedLifetime } from "../utils/medium.js";

// Share a single request and its expiry across homepage and journal navigation.
let feed = { articles: [], status: "idle", refreshAt: 0 };
let pending;
const retryDelay = 60_000;

function validArticle(post) {
  return post?.category === "Medium" && post.url && articleUrl(post.url) === post.url
    && typeof post.title === "string" && typeof post.description === "string"
    && typeof post.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(post.date) && Number.isFinite(Date.parse(post.date))
    && Number.isInteger(post.minutes) && post.minutes > 0
    && Array.isArray(post.topics) && post.topics.every(topic => typeof topic === "string");
}

async function loadFeed() {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 12_000);
  try {
    const response = await fetch("/api/medium", { signal: controller.signal });
    if (!response.ok) throw new Error("Medium unavailable");
    const { articles, expiresAt } = await response.json();
    if (!Array.isArray(articles) || !articles.every(validArticle) || !Number.isFinite(expiresAt)) {
      throw new Error("Invalid article data");
    }
    const now = Date.now();
    const stale = expiresAt <= now;
    feed = {
      articles: articles.map(post => ({ ...post, coverImage: coverUrl(post.coverImage) })),
      status: stale ? "stale" : "ready",
      refreshAt: stale ? now + retryDelay : Math.min(expiresAt, now + feedLifetime),
    };
  } catch {
    // A failed background refresh should leave the last successful cards visible.
    feed = { ...feed, status: feed.articles.length ? "stale" : "error", refreshAt: Date.now() + retryDelay };
  } finally {
    window.clearTimeout(timeout);
  }
}

export default function useMediumFeed() {
  const [result, setResult] = useState(feed);
  useEffect(() => {
    let active = true;
    let timer;
    async function sync() {
      if (Date.now() >= feed.refreshAt) {
        if (feed.status === "idle") setResult({ ...feed, status: "loading" });
        pending ??= loadFeed().finally(() => { pending = null; });
        await pending;
      }
      if (!active) return;
      setResult(feed);
      timer = window.setTimeout(sync, Math.max(1000, feed.refreshAt - Date.now()));
    }
    sync();
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, []);
  return result;
}
