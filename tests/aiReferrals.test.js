import assert from "node:assert/strict";
import { test } from "node:test";
import {
  classifyAiReferral, createAiReferralRecorder, hasStoredAnalyticsIdentity, isSafeAnalyticsReferrer,
  privacyOptOut, sanitiseAnalyticsEvent,
} from "../src/utils/aiReferrals.js";

test("AI attribution uses bounded service domains and only emits two fixed labels", () => {
  for (const [url, platform] of [
    ["https://chatgpt.com/", "ChatGPT"], ["https://chat.openai.com/", "ChatGPT"],
    ["https://gemini.google.com/", "Gemini"], ["https://www.perplexity.ai/", "Perplexity"],
    ["https://copilot.microsoft.com/", "Microsoft Copilot"],
  ]) assert.deepEqual(classifyAiReferral(url), { platform, method: "referrer" });
  assert.deepEqual(classifyAiReferral("https://chatgpt.com/c/private-prompt?q=secret#fragment"),
    { platform: "ChatGPT", method: "referrer" });
});

test("domain impersonation, unrelated products and ordinary Google/Bing are not AI referrals", () => {
  for (const url of ["https://notchatgpt.com/", "https://chatgpt.com.example.org/",
    "https://chatgpt.com@evil.example/", "https://evil.example/?next=perplexity.ai",
    "https://openai.com/", "https://google.com/", "https://www.google.com/search?q=plants",
    "https://bing.com/search?q=plants", "https://microsoft.com/", "ftp://chatgpt.com/", "invalid", ""]) {
    assert.equal(classifyAiReferral(url), null, url);
  }
});

test("utm_source uses a strict vocabulary and labels campaign evidence separately", () => {
  assert.deepEqual(classifyAiReferral("", "?utm_source=chatgpt.com&q=private"),
    { platform: "ChatGPT", method: "utm_source" });
  assert.deepEqual(classifyAiReferral("https://gemini.google.com/", "?utm_source=chatgpt"),
    { platform: "Gemini", method: "referrer" });
  for (const search of ["?utm_source=google", "?utm_source=bing", "?utm_source=AI%20Overviews",
    "?utm_source=chatgpt.com.evil.org", "?utm_source=private%20prompt", "?utm_source=chatgpt&utm_source=gemini",
    "?source=perplexity", "?ref=chatgpt"]) assert.equal(classifyAiReferral("", search), null, search);
});

test("Google's documented UK marker is recognised without labelling ordinary Google or claiming Overviews alone", () => {
  assert.deepEqual(classifyAiReferral("https://www.google.co.uk/", "?googsrc=ai-uk&q=private"),
    { platform: "Google Search AI (UK)", method: "googsrc" });
  assert.deepEqual(classifyAiReferral("", "?googsrc=ai-uk"),
    { platform: "Google Search AI (UK)", method: "googsrc" });
  for (const search of ["", "?googsrc=ai", "?googsrc=AI-UK", "?googsrc=ai-uk&utm_source=google&googsrc=other"]) {
    assert.equal(classifyAiReferral("https://www.google.com/", search), null);
  }
});

test("DNT and GPC disable analytics without relying on browser storage", () => {
  for (const settings of [{ globalPrivacyControl: true }, { doNotTrack: "1" },
    { doNotTrack: 1 }, { msDoNotTrack: "1" }, { doNotTrack: "yes" }]) {
    assert.equal(privacyOptOut(settings), true);
  }
  assert.equal(privacyOptOut({}, "1"), true);
  assert.equal(privacyOptOut({ doNotTrack: "0", globalPrivacyControl: false }), false);
  assert.equal(privacyOptOut(), false);
});

test("pre-existing provider identity data or unreadable storage disables analytics", () => {
  assert.equal(hasStoredAnalyticsIdentity(key => {
    assert.equal(key, "__va_attribution");
    return null;
  }), false);
  assert.equal(hasStoredAnalyticsIdentity(() => '{"userId":"private"}'), true);
  assert.equal(hasStoredAnalyticsIdentity(() => "malformed"), true);
  assert.equal(hasStoredAnalyticsIdentity(() => { throw new Error("Storage denied"); }), true);
});

test("collector is only safe for absent referrers or bare HTTP(S) origins", () => {
  for (const url of ["", "https://chatgpt.com/", "https://gemini.google.com", "https://example.org/"]) {
    assert.equal(isSafeAnalyticsReferrer(url), true, url);
  }
  for (const url of ["https://chatgpt.com/c/secret", "https://gemini.google.com/?prompt=secret",
    "https://floraseek.org/finder?q=home", "https://example.org/#secret",
    "https://username:password@example.org/", "https://example.org/?", "https://example.org/#",
    "file:///private/photo.jpg", "invalid", " https://example.org/"]) {
    assert.equal(isSafeAnalyticsReferrer(url), false, url);
  }
});

const paths = new Set(["/", "/finder", "/floraview", "/plants/pothos", "/saved-plants", "/my-garden"]);
const origin = "https://floraseek.org";
test("pageviews and custom events keep only canonical public paths in all languages", () => {
  for (const type of ["pageview", "event"]) {
    assert.deepEqual(sanitiseAnalyticsEvent({ type, url: origin + "/finder?q=address&utm_source=chatgpt&googsrc=ai-uk#room", extra: "private" }, paths, origin),
      { type, url: origin + "/finder" });
    assert.deepEqual(sanitiseAnalyticsEvent({ type, url: origin + "/fr/plants/pothos/?private=yes" }, paths, origin),
      { type, url: origin + "/fr/plants/pothos" });
    assert.deepEqual(sanitiseAnalyticsEvent({ type, url: origin + "/zh-hans/?utm_source=gemini" }, paths, origin),
      { type, url: origin + "/zh-hans/" });
  }
});

test("unknown, private, preview and malformed destinations produce no telemetry", () => {
  for (const url of [origin + "/private-token", origin + "/plants/private-token",
    origin + "/saved-plants", origin + "/fr/saved-plants",
    origin + "/my-garden", origin + "/fr/my-garden", origin + "/zh-hans/my-garden?source=test", origin + "/es/finder",
    "https://preview.vercel.app/finder", "https://floraseek.org.evil.org/finder",
    "https://user:password@floraseek.org/finder", "file:///finder"]) {
    assert.equal(sanitiseAnalyticsEvent({ type: "pageview", url }, paths, origin), null, url);
  }
  assert.equal(sanitiseAnalyticsEvent({ type: "secret", url: origin }, paths, origin), null);
  assert.equal(sanitiseAnalyticsEvent({}, paths, origin), null);
});

test("AI event is recorded once in memory and does not retain raw URLs or campaign values", () => {
  const record = createAiReferralRecorder();
  const events = [];
  const send = (...args) => events.push(args);
  assert.equal(record(send, "https://perplexity.ai/", "?q=private"), true);
  assert.equal(record(send, "https://perplexity.ai/", "?q=private"), false);
  assert.equal(record(send, "https://chatgpt.com/", ""), false);
  assert.deepEqual(events, [["AI referral", { platform: "Perplexity", method: "referrer" }]]);
});

test("later SPA campaign changes do not turn a non-AI arrival into an AI referral", () => {
  const record = createAiReferralRecorder();
  const send = () => assert.fail("An internal navigation is not an AI arrival");
  assert.equal(record(send, "", ""), false);
  assert.equal(record(send, "", "?utm_source=chatgpt"), false);
});

test("unavailable analytics cannot throw or retry repeatedly", () => {
  const record = createAiReferralRecorder();
  const unavailable = () => { throw new Error("Collector unavailable"); };
  assert.equal(record(unavailable, "https://chatgpt.com/", ""), false);
  assert.equal(record(() => assert.fail("Do not retry"), "https://chatgpt.com/", ""), false);
});
