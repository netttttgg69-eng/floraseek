import { localizedPath, splitLanguage } from "../i18n/languages.js";

// These labels describe an observed referral, never an endorsement or ranking.
const referralHosts = [
  ["chatgpt.com", "ChatGPT"],
  ["chat.openai.com", "ChatGPT"],
  ["gemini.google.com", "Gemini"],
  ["perplexity.ai", "Perplexity"],
  ["copilot.microsoft.com", "Microsoft Copilot"],
];
const sourceLabels = new Map([
  ["chatgpt", "ChatGPT"], ["chatgpt.com", "ChatGPT"],
  ["gemini", "Gemini"], ["gemini.google.com", "Gemini"],
  ["perplexity", "Perplexity"], ["perplexity.ai", "Perplexity"],
  ["copilot", "Microsoft Copilot"], ["copilot.microsoft.com", "Microsoft Copilot"],
]);

function httpUrl(value, base) {
  try {
    const url = new URL(value, base);
    return /^https?:$/.test(url.protocol) && !url.username && !url.password ? url : null;
  } catch { return null; }
}

export function classifyAiReferral(referrer = "", search = "") {
  const host = httpUrl(referrer)?.hostname.toLowerCase().replace(/\.$/, "");
  const match = host && referralHosts.find(([domain]) => host === domain || host.endsWith("." + domain));
  if (match) return { platform: match[1], method: "referrer" };

  const params = new URLSearchParams(search);
  const googleSources = params.getAll("googsrc");
  // Google's documented UK-only signal groups generative Search features;
  // it does not distinguish AI Overviews, AI Mode and Discover from each other.
  if (googleSources.length === 1 && googleSources[0] === "ai-uk") {
    return { platform: "Google Search AI (UK)", method: "googsrc" };
  }

  // Campaign labels are weaker evidence and can be supplied by anyone. Keep
  // their attribution separate and never retain arbitrary parameter values.
  const sources = params.getAll("utm_source");
  const platform = sources.length === 1 && sourceLabels.get(sources[0].trim().toLowerCase());
  return platform ? { platform, method: "utm_source" } : null;
}

export function privacyOptOut(navigatorLike = {}, windowDoNotTrack) {
  const enabled = value => value === "1" || value === 1 || value === "yes";
  return navigatorLike.globalPrivacyControl === true || enabled(navigatorLike.doNotTrack)
    || enabled(navigatorLike.msDoNotTrack) || enabled(windowDoNotTrack);
}

export function hasStoredAnalyticsIdentity(readValue) {
  try {
    // The hosted collector can attach this provider-owned identity record even
    // when the application only calls track(). Floraseek never creates it.
    return Boolean(readValue("__va_attribution"));
  } catch {
    // If storage cannot be inspected, do not assume there is no identity.
    return true;
  }
}

// The installed Vercel beforeSend API exposes only type and URL, not its
// separately collected referrer. Fail closed instead of pretending to redact
// an unsupported field. A bare referring origin carries no conversation URL.
export function isSafeAnalyticsReferrer(referrer = "") {
  if (!referrer) return true;
  const url = httpUrl(referrer);
  return Boolean(url && url.pathname === "/" && !url.search && !url.hash
    && (referrer === url.origin || referrer === url.origin + "/"));
}

export function sanitiseAnalyticsEvent(event, publicPaths, origin) {
  if (event?.type !== "pageview" && event?.type !== "event") return null;
  const url = typeof event.url === "string" && httpUrl(event.url, origin);
  if (!url || url.origin !== origin) return null;
  const { locale, path } = splitLanguage(url.pathname);
  const canonicalPath = path.replace(/\/+$/, "") || "/";
  if (canonicalPath === "/saved-plants" || canonicalPath === "/my-garden" || !publicPaths.has(canonicalPath)) return null;
  return { type: event.type, url: origin + localizedPath(locale, canonicalPath) };
}

// The closure is kept in memory only. It survives SPA navigation/remounts, but
// does not create a cookie, browser-storage key or visitor/session identifier.
export function createAiReferralRecorder() {
  let attempted = false;
  return (send, referrer, search) => {
    if (attempted) return false;
    attempted = true;
    const referral = classifyAiReferral(referrer, search);
    if (!referral) return false;
    try {
      send("AI referral", referral);
      return true;
    } catch {
      // Analytics must never interrupt plant discovery if a provider is absent.
      return false;
    }
  };
}
