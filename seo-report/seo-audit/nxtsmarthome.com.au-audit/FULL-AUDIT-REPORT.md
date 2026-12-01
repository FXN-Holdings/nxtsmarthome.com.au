# SEO Audit: nxtsmarthome.com.au
Date: 2026-10-30 · Business type: **Affiliate content publisher / product-review site** (Australia, en-AU; Next.js on Cloudflare). No local-service, e-commerce checkout, or multi-locale signals.

## Executive summary
**SEO Health Score: 83 / 100** (Performance category is provisional, see Limitations).

| Category | Weight | Score |
|---|---|---|
| Technical SEO | 22% | 88 |
| Content Quality | 23% | 88 |
| On-Page SEO | 20% | 82 |
| Schema / Structured Data | 10% | 85 |
| Performance (CWV) | 10% | 80 (unmeasured, provisional) |
| AI Search Readiness | 10% | 72 |
| Images | 5% | 70 |

Scope: all 350 URLs in sitemap.xml were fetched (350/350 returned 200). Breakdown: 110 articles, 220 product pages, 9 product-category pages, 11 other (home, hubs, legal, author).

### Top issues
1. **Meta descriptions truncated mid-sentence** — 216/350 end in "…" (e.g. homepage: "…robot vacuums and hubs…"). Weak snippets; Google will often rewrite them.
2. **Overlong titles** — 78/220 product pages and 9 articles exceed 60 characters (e.g. "Garage & Entryway Automation: Arrival & Departure Routines", 66).
3. **15 of 220 Product pages have no Offer/AggregateOffer** in JSON-LD (e.g. ring-alarm-5-piece-security-kit-2nd-gen, arlo-pro-5-2k-wireless-security-camera, google-nest-audio-smart-speaker), so no price rich-result eligibility.
4. **Image alt text** — about 1,276 of 3,076 `<img>` on article pages and 27/41 on the homepage have `alt=""`. Many are probably decorative thumbnails, but this needs a manual check. Some product alts are truncated, e.g. `alt="TV 4K (128GB Wi-Fi + Ethernet Thread)"` for Apple TV 4K.
5. **Security headers incomplete** — no HSTS and no CSP (X-Frame-Options, nosniff, Referrer-Policy and Permissions-Policy are present).

### Quick wins
1. Rewrite the meta-description generator to cut at a sentence boundary under ~155 chars, with no ellipsis.
2. Trim product/article title templates to ≤60 chars (drop "Price in Australia" or the brand suffix when long).
3. Enable HSTS in Cloudflare (SSL/TLS → Edge Certificates).
4. Add Offer data (or an explicit out-of-stock availability) to the 15 offer-less products.
5. Fix the product-name truncation in image alt text and give meaningful alts to content images.

## What works
- 350/350 sitemap URLs return 200, with self-referencing canonicals on every page, exactly one H1 per page, no noindex, no duplicate titles or descriptions.
- Clean redirects: http→https 301, www→apex 301, and a real 404 status for unknown URLs. Trailing-slash redirects are 308.
- Content depth is strong: articles average ~2,700 words (min 391) and product pages ~1,870 (min 1,066). No thin pages besides /contact/ (276 words, expected).
- Rich schema: Organization (legal name, ABN, sameAs), WebSite, BreadcrumbList on all pages; Article + Person author on all 100 articles, FAQPage on 100 articles; Product + Brand on all 220 product pages.
- Affiliate links correctly use `rel="sponsored nofollow noopener noreferrer"` (23/23 on the sample product page). There are dedicated /affiliate-disclosure/, /how-we-test/, /about/ and /authors/ pages. Good E-E-A-T and trust scaffolding.
- Server response is fast: average 74–130 ms fetch time across page types, explicit image width/height set, LCP image preloaded with `fetchPriority=high`, below-fold images lazy-loaded, fonts preloaded.
- Valid sitemap (350 URLs, lastmod present), RSS feed at /feed.xml, 115 KB og-default image, Bing verification present.

## Technical SEO (88)
- **Crawlability:** robots.txt allows all and disallows /admin/, /api/, /search/, /preview/, /design-preview/, /cdn-cgi/; the sitemap is declared. Note `Allow: /api/media/file/` is needed because the homepage references some images at `/api/media/file/…` (covered).
- **Mixed image hosts:** most images are on `media.nxtsmarthome.com.au`, but some homepage images are served from `/api/media/file/…`. Consider consolidating on the CDN host.
- **Security headers:** missing HSTS and CSP (Medium/Low).
- **Duplicate verification/tracking:** homepage carries five affiliate-network verification metas plus GA4 and Ahrefs analytics, all async. This is harmless for SEO, but it adds third-party requests.
- **Homepage meta:** twitter:title ("NXT Smart Home — Australian Smart Home Guides and Buying Advice") differs from og:title/title; it is not harmful, but align them if you want consistency.
- No hreflang is present, which is correct for a single en-AU site.

## Content quality (88)
- Articles use clear H2 structure with table of contents, a Sources section, regional specifics (AS/NZS standards, NBN, renters/strata, "when to call an electrician"), and FAQ blocks. This is strong helpful-content and E-E-A-T evidence.
- **Freshness:** the sampled article has `dateModified` identical to `datePublished` (2026-09-25) although the cover image is dated 2026-10-18. Make sure real updates change `dateModified`, and show "Last reviewed" on-page.
- **Single author:** every article is attributed to one Person (Kritin Curtis). Strengthen author page credentials (hands-on testing evidence, qualifications, sameAs profiles).
- Homepage is ~1,090 words with a single H1, and that is adequate.
- Not assessed: duplication between 220 programmatically-structured product pages (templates look uniform, ~1,870 words each). Spot-check for boilerplate overlap and make sure each carries unique testing/usage insight, since affiliate templates are a common scaled-content risk.

## On-page SEO (82)
- Titles: no missing or duplicate; 87 over 60 chars (see above).
- Descriptions: none missing or duplicate, none >160, but 216 end with "…" (truncated), and the product descriptions are lead-ins ("Ring Floodlight Cam Plus Wired: Homeowners invested in the Amazon Alexa ecosystem who want hardwired outdoor floodlighting and motion recording covering…") rather than written snippets.
- Internal linking: breadcrumbs, category hubs, /all-topics/ and /sitemap/ pages exist. A link-graph analysis was not run.

## Schema (85)
- Valid JSON-LD blocks with a consistent @graph/@id strategy.
- **Gaps:** 15 products lack Offer; no `aggregateRating`/`review` (correct to omit unless real review data exists); Article lacks `publisher` logo detail beyond the Organization reference (fine); FAQPage is present, but note Google restricts FAQ rich results to authoritative government/health sites, so it has little SERP value and mostly helps AI parsing. Don't expect rich results from it.
- `Organization` uses `postOfficeBoxNumber` (PO Box 500 West Perth) — fine for a publisher.

## Performance (provisional 80)
No lab or field Core Web Vitals could be captured: the PageSpeed Insights API returned 429 (daily quota exhausted) and no CrUX/GSC credentials are configured. Proxies only: TTFB/fetch time 58–130 ms, preloaded hero image with dimensions, lazy loading, font preloads, no console errors in the render. **Run Lighthouse/PSI with an API key to confirm LCP/INP/CLS before relying on this score.** The dark-mode inline script avoids a flash of the wrong theme, which is good for CLS.

## Images (70)
- Empty alt on many images (see above). Product images have alts on product pages (0 missing across 3,132 images), so the gap is in articles, category pages and the homepage.
- Formats: product/category art is WebP; article covers are JPG. Convert covers to WebP/AVIF.
- Cover images carry explicit width/height and use lazy loading.

## AI search readiness (72)
- robots.txt deliberately blocks training crawlers (GPTBot, ClaudeBot, anthropic-ai, Google-Extended, CCBot, Applebot-Extended, Bytespider, Amazonbot, meta-externalagent and others) and sets `Content-Signal: search=yes, ai-train=no, use=reference`. Search-oriented bots (Googlebot, Bingbot, OAI-SearchBot, PerplexityBot) are not blocked, so AI search citations remain possible. Google-Extended blocking does not affect Google AI Overviews.
- Be aware that `Amazonbot` and `Applebot-Extended` blocks, and no `ai-input` signal, are policy choices: confirm these match the intent, since they reduce visibility in Alexa/Apple Intelligence answers.
- `/llms.txt` returns 404. It is optional and ignored by Google Search, so low priority.
- Strong citability: question-style H2s, FAQ blocks, concise answers, Sources section, Australian specificity.
- Not evaluated: brand mentions/entity presence across the web (no Wikipedia/Reddit/YouTube check), and Markdown/WebMCP agent discovery.

## Limitations
- Specialist subagents (visual, SXO, backlinks, cluster, local/maps, Google, Matomo, drift, e-commerce) were **not run**: no Google/Matomo/Moz credentials, no drift baseline, and the site isn't local or a store. Analysis was done inline with HTTP fetches and regex parsing of HTML; no screenshots or mobile rendering were captured.
- Backlink profile and keyword rankings were not assessed.
- Google update correlation was not applicable (no traffic data provided).
