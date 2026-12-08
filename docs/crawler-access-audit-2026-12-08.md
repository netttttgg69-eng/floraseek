# Floraseek crawler and hosting audit — 8 December 2026

## Existing implementation

Reviewed `scripts/prerender.mjs`, `vercel.json`, the 7 December SEO handoff, and production responses before recommending changes. The existing build already emits complete HTML, language alternatives, canonical URLs, JSON-LD, sitemap and robots files. The current catalogue and Simplified Chinese work are newer than the previous handoff: production now has **645 sitemap URLs**, including the additional catalogue and Chinese pages. The prior report's 310/312 counts describe an earlier release.

The generated and live robots policy is:

```text
User-agent: *
Allow: /

Sitemap: https://www.floraseek.org/sitemap.xml
```

This permits public crawling by the named search agents through the wildcard group. It also leaves the pre-existing training permissions unrestricted. **Keep this policy unchanged.** Adding a special search-bot group is unnecessary; changing `GPTBot`, `Google-Extended`, training-use tokens or AI-use directives would be a separate policy decision. There is no need to trade training permission for search access.

Repository hosting rules serve generated files before the localized 404 fallback. Production domains are exempt from the preview `X-Robots-Tag: noindex` header. No application authentication, AI-user-agent denial, WAF configuration or JavaScript-only access challenge is present in the checked routing configuration.

## Live accessibility check

Completed at **8 December 2026, 5:54 pm AEDT** (`2026-12-08T06:54:20.204Z`). The new read-only script performed **96 requests with zero detected problems**. Raw results were written to `/tmp/floraseek-crawler-audit-2026-12-08.json`; this temporary machine-specific file is not required for the application or build.

For each of the baseline agent, `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `Perplexity-User`, `bingbot` and `Googlebot`, `/robots.txt` and all 12 representative public pages below returned **HTTP 200**. Each page included one H1, a canonical URL, valid JSON-LD and meaningful main text before JavaScript execution. No `noindex` or challenge signal was present on these public pages. The HTML exposes English, French, Simplified Chinese and `x-default` alternates.

| Public route | Main text characters in response |
| --- | ---: |
| `/` | 2,236 |
| `/plants/pothos` | 2,800 |
| `/plants/howea-forsteriana` | 5,132 |
| `/finder` | 5,947 |
| `/find-my-plant` | 569 |
| `/compare` | 281 |
| `/floraview` | 765 |
| `/best-indoor-plants` | 3,264 |
| `/low-maintenance-plants` | 2,586 |
| `/blog/7-easy-houseplants-for-beginners` | 4,715 |
| `/fr/plants/pothos` | 3,182 |
| `/zh-hans/plants/pothos` | 946 |

These counts measure stripped main-content text, including controls; they are an accessibility diagnostic, not a content-quality score. The small comparison-page response identifies a useful opportunity to explain the tool outside its browser-saved selection state. The live quiz and FloraView already describe their purpose, but their interactive operation still requires JavaScript.

Additional results:

- `https://www.floraseek.org/sitemap.xml`: HTTP 200, 645 `<loc>` entries, XML content type.
- A deliberately missing path in each of English, French and Chinese: HTTP 404 with localized HTML.
- `https://floraseek.org/`: HTTP 308 to the canonical `www` host.
- The historical public Vercel deployment linked by the previous audit, `https://floraseek-3zjhdey7d-floraseek.vercel.app/`: HTTP 200 and `X-Robots-Tag: noindex`, independently checked at 5:54 pm AEDT. Its identity comes from the [public deployment status](https://api.github.com/repos/netttttgg69-eng/floraseek/deployments/8238093686/statuses). This proves the header on that deployment, not every preview or the current production project settings.

**Limits:** these requests originate from this workstation and use diagnostic user-agent strings. They cannot authenticate as real provider crawler IPs or prove that provider-specific WAF, rate-limit or regional rules permit every request. Production observations describe the existing deployed site, not the local GEO implementation. Private hosting controls, access logs, Search Console and Bing Webmaster Tools were not available in this audit. No production setting, training permission or deployment was changed.

## Search access and training controls

| Service | Relevant access/control | Audit decision |
| --- | --- | --- |
| ChatGPT Search | `OAI-SearchBot`; `ChatGPT-User` is a user-triggered fetcher. `GPTBot` is separate training-related crawling. | Existing wildcard allow is sufficient; preserve training policy. [OpenAI crawler documentation](https://developers.openai.com/api/docs/bots) |
| Perplexity | `PerplexityBot` supports search; `Perplexity-User` supports user-triggered retrieval. Neither is for foundation-model training according to Perplexity. | Existing wildcard allow is sufficient. If a firewall exception is needed, verify the corresponding published IP range, not only a claimed user agent. [Perplexity crawler documentation](https://docs.perplexity.ai/docs/resources/perplexity-crawlers) |
| Google AI Overviews / AI Mode | Googlebot crawl and indexing access, snippet controls, and the Search generative AI control in Search Console. | Public pages are crawlable and not `noindex`; account-level controls remain unverified. [Google generative AI controls](https://developers.google.com/search/docs/fundamentals/gen-ai-controls) |
| Gemini and other Google non-Search grounding | `Google-Extended` governs specified training and non-Search grounding uses; it is not a separate HTTP crawler and is not a Google Search ranking signal. | Preserve the existing absence of a restriction; do not invent a `Google-Extended` user-agent accessibility test. [Google-Extended documentation](https://developers.google.com/crawling/docs/google-extended) |
| Microsoft Copilot | Bing crawl/index access and applicable AI-use controls. Microsoft has announced independent training/grounding preferences beginning to take effect on 1 February 2027. | Keep existing unrestricted settings. No `noarchive`/`nocache` restriction was found in the sampled pages; do not add new policy directives speculatively. [Microsoft AI preferences](https://www.bing.com/webmasters/help/new-ai-preferences-2t1cc16d) |

Vercel can manage AI crawlers and AI assistants separately outside this repository. Verified-bot handling can also differ from diagnostic user-agent requests. If future access fails, inspect Firewall/Bot Management logs and the relevant verified provider identity/IPs before changing a rule. Do not disable the site's general protections or allow all traffic merely on a user-agent match. [Vercel bot management](https://vercel.com/docs/bot-management), [separate AI crawler and assistant rules](https://vercel.com/changelog/block-ai-crawlers-and-assistants-independently-with-managed-rules)

## Optional llms.txt evaluation

Do **not** add `llms.txt` in this batch. Floraseek's public HTML, sitemap and human-readable navigation already provide the primary discovery surfaces. The [llms.txt proposal](https://llmstxt.org/) offers an optional curated index for agents, especially documentation use cases; it is not a robots permission mechanism or a guarantee of search adoption. Maintaining a duplicate catalogue would introduce additional stale-content risk.

Google explicitly says `llms.txt` does not affect visibility or rankings in Google Search, including its generative AI features. There is no special AI schema requirement. Prioritize useful original content, accessible HTML and normal search fundamentals. If a future integration demonstrably consumes `llms.txt`, generate a concise index from canonical routes and evaluate usage as an experiment. [Google's AI optimization guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)

## Repeatable checks

```sh
node --test tests/crawlerAccess.test.js
node scripts/audit-crawler-access.mjs --json=/tmp/floraseek-crawler-audit.json
```

The script caps responses at 5 MiB, uses 15-second request timeouts, makes at most three concurrent requests and performs no retries or recursive crawl. It reports HTTP status, selected headers, language, canonical/hreflang presence, JSON-LD validity, main text and possible challenges. A nonzero exit status indicates an issue requiring inspection. It flags changes to the audited robots baseline for human review, rather than automatically changing access or training permissions. `--origin=https://...` targets another host; `--preview-origin=https://...vercel.app` adds a preview noindex check. Preview protection may legitimately require authentication; treat such a response as a separate access limitation.

After an approved release, repeat the script and inspect the new recommendation routes as well. Use the all-route local build validator to confirm every profile and localized guide; the live script intentionally samples page types rather than issuing hundreds of botanical profile requests per agent. With authorized account access, inspect verified crawler logs, Search Console's generative AI control and performance reports, Bing indexing/AI reports, and provider-referral analytics. Crawlability and eligible markup alone cannot establish indexing, citations, traffic gains or rankings.
