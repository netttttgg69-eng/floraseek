# AI referral analytics

Implemented 8 December 2026. This extends the existing Vercel Web Analytics integration; no new analytics service, account, cookie, storage key or deployment is created.

## What is measured

The `AI referral` event has exactly two properties:

| Property | Values |
| --- | --- |
| `platform` | `ChatGPT`, `Gemini`, `Perplexity`, `Microsoft Copilot`, `Google Search AI (UK)` |
| `method` | `referrer`, `utm_source`, `googsrc` |

Attribution checks service hostnames with explicit domain boundaries: `chatgpt.com`, the older `chat.openai.com`, `gemini.google.com`, `perplexity.ai` and `copilot.microsoft.com`, including subdomains. A recognised referrer takes precedence. Otherwise a single `utm_source` equal to the platform's short name or listed main hostname supplies a separate, weaker campaign attribution. Arbitrary campaign text is discarded. A campaign label can be supplied by anyone and is not proof of a recommendation.

Ordinary Google and Bing referrals are not counted as AI referrals. Google's [December 2026 referral guidance](https://developers.google.com/search/docs/monitor-debug/identify-google-search-traffic) documents `googsrc=ai-uk` for UK organic clicks from its generative Search features. Exactly one matching parameter produces the fixed `Google Search AI (UK)` label. It groups AI Overviews, AI Mode and generative Discover features; it does not distinguish them or cover other countries. Like a campaign label, the parameter can be copied or supplied by anyone. It is removed from the transmitted page URL after local classification. A recognised AI-service referrer takes precedence over this parameter, which takes precedence over `utm_source`.

Without that explicit marker, Google referrals do not establish AI attribution; Bing's general hostname does not establish Copilot attribution. Do not relabel all Google/Bing visits as AI. Use Google's [generative AI performance and Insights reporting](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) for broader Search performance.

The event is attempted once per browser document lifetime using an in-memory closure. SPA navigation, language changes and component remounts do not create extra referral events. A page reload is a new arrival; no persistent session or user identifier is added. A browser visit with no initial AI attribution cannot become an AI referral merely by navigating to a tagged internal URL.

## Privacy boundaries

- Before Vercel loads, the wrapper checks Do Not Track and Global Privacy Control. If either is enabled, no analytics script is inserted. The `beforeSend` filter checks these settings again for each event.
- Only known public production routes are reported. Unknown/404 paths, saved-plant pages, preview hosts and local development are excluded. English, French and Simplified Chinese URLs are normalised to their known route paths.
- All page and custom-event URLs lose every query parameter and fragment. Search terms, filter selections, quiz answers, geolocation input, room photos, filenames and raw campaign values are not event properties. No click or affiliate tracking is added.
- The document's `strict-origin` referrer policy also limits outgoing HTTP `Referer` headers to the origin, including same-origin requests for the analytics script and event endpoints. This closes the separate request-header route by which a landing query could otherwise be sent. It does not retroactively change the incoming `document.referrer`, so the guard below is still required. See the browser [Referrer-Policy reference](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Referrer-Policy).
- Vercel's installed `@vercel/analytics` 2.0.1 `beforeSend` interface exposes only `type` and `url`; it does not expose its separately collected referrer. The wrapper therefore **does not load analytics when `document.referrer` contains anything beyond a bare HTTP(S) origin**. Paths, query strings, fragments, credentials and malformed values fail closed. Empty referrers and bare origins are allowed. This avoids falsely claiming that an unsupported referrer field was redacted.
- Inspection of the public production collector on 8 December found an optional identity feature that reads `__va_attribution` from local storage. Floraseek never creates this record or calls the provider's identity, group or cookie-enabling APIs. As a precaution, analytics is disabled if this provider-owned storage key already has a value or storage cannot be inspected. The key is neither modified nor removed. No feature-flag data attributes or automatic interaction collectors are configured by Floraseek.
- Vercel may still process its normal aggregate request/device data and the bare referring origin. Its [privacy documentation](https://vercel.com/docs/analytics/privacy-policy) describes its visitor hash and retention. Floraseek adds no persistent identifiers, but this is not a claim that the analytics provider processes no technical identifiers.

The referrer guard intentionally loses some visits, including same-origin full-page reload referrals with a path from older pages without the new referrer policy. Standard origin-only cross-origin referrals still work. A document initially opened at an unknown/private route stays untracked through SPA navigation; a document admitted on a public route filters every subsequent event against the known public routes. Privacy settings, blocked storage, blockers, missing referrers, copied links, app browsers and unsupported collector plans all reduce observed counts. Counts measure attributed arrivals, not total AI recommendations, citations, impressions or rankings.

## Deployment and dashboard verification

No private Vercel account or dashboard settings were available during implementation. The existing production script, project entitlement and event ingestion must be verified after an authorised deployment. The integration queues events safely; local tests do not establish successful ingestion.

1. Confirm Web Analytics is enabled on the intended production project. Under the current [Vercel plan limits](https://vercel.com/docs/analytics/limits-and-pricing), custom events require Pro or Enterprise; Pro permits two event properties, which this event uses. Hobby does not report custom events. This change neither upgrades the plan nor enables billing. Without custom events, the existing Referrers panel remains useful for origin-based counts; tagged visits without a referrer will not be grouped by this event.
2. With no privacy opt-out, visit a known production page using `?utm_source=chatgpt.com`. In browser network tools, check the Vercel event name/properties and confirm that the payload's page URL has no query or fragment. Referrer attribution uses the browser's actual origin signal; changing a campaign parameter does not simulate a real referring site.
3. Navigate to Finder, use its query/filter controls and switch language. Check that page URLs remain query-free and that no second `AI referral` event is sent. Unknown and saved-plant URLs must produce no event.
4. Verify DNT/GPC visits make no analytics requests. Verify a test visit with a full referring path/query makes no analytics requests. An empty or origin-only referrer should permit the normal public-page collector.
5. In Analytics, filter `AI referral` by `platform` and `method`. Compare weekly landing-page visits and referral trends. Keep campaign and UK-marker attribution separate from observed referrers, and use Search Console's generative AI performance report/Bing reporting for broader search performance. Do not report an AI ranking gain from this implementation alone.

The provider's [beforeSend documentation](https://vercel.com/docs/analytics/package) and [custom-event documentation](https://vercel.com/docs/analytics/custom-events) describe the supported integration. If the SDK changes, recheck its referrer handling before relaxing the conservative guard.

## Local validation

`node --test tests/aiReferrals.test.js` covers the four service domains, legacy ChatGPT domain, boundary spoofing, malformed URLs, ordinary Google/Bing exclusions, the exact UK Google marker, allowlisted campaign fallback, duplicate parameter values, DNT/GPC, pre-existing provider identity/storage failures, safe-referrer gating, all published languages, unknown/private/preview route rejection, query and fragment removal, once-per-document tracking and a failing collector. The integration renders nothing during prerendering and does not use browser globals until effects execute.

An additional audit executed the production-hosted collector in a mocked browser VM with synthetic values. Pageview and custom-event payloads used query-free public URLs, navigating to `/saved-plants` emitted nothing, and navigating onward to a known profile resumed clean pageviews. This checks the collector's current payload behavior, not actual network ingestion or a browser's enforcement of the referrer policy.
