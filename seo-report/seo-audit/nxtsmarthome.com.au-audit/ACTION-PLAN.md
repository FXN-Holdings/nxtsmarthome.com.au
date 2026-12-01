# Action Plan: nxtsmarthome.com.au (score 83/100)

## Critical
None found. All 350 sitemap URLs are indexable and return 200.

## High (within 1 week)
1. **Get real CWV data**: run PSI with an API key (or connect Search Console/CrUX) for home, one article, one product page, one category; fix anything over LCP 2.5 s / INP 200 ms / CLS 0.1.
2. **Fix truncated meta descriptions** (216 pages end in "…"): generate sentence-complete ≤155-char descriptions, starting with the product pages (lead-in text is pasted verbatim) and the homepage.
3. **Shorten titles >60 chars** (78 products, 9 articles, 1 category); keep the primary keyword at the front.

## Medium (within 1 month)
4. Add `Offer` (price/availability, AUD) to the 15 products that lack it: ring-alarm-5-piece-security-kit-2nd-gen, eufy-eufycam-3-s380-4k-solar-security-camera, arlo-pro-5-2k-wireless-security-camera, yale-assure-lock-sl-key-free-deadbolt, nanoleaf-essentials-matter-led-lightstrip-2m, nanoleaf-essentials-matter-smart-bulb-e27, switchbot-smart-plug-mini-au, netatmo-smart-weather-station, google-nest-audio-smart-speaker, dyson-purifier-hot-cool-formaldehyde-hp09, switchbot-hub-2-matter-ir-ac-controller, aqara-hub-m3-matter-zigbee-coordinator, roborock-qrevo-master-robot-vacuum, anko-pro-home-soundbar, google-nest-smart-thermostat.
5. Image alt text: audit the ~1,276 empty alts on articles; keep `alt=""` only for genuinely decorative images, give meaningful alts to cover/gallery/product images; fix the product-name truncation bug ("TV 4K (128GB…)" for Apple TV 4K).
6. Enable **HSTS** (Cloudflare Edge Certificates) and add a report-only CSP.
7. Make `dateModified` reflect real edits and surface a visible "Last reviewed" date; verify the sampled article's dateModified = datePublished.
8. Spot-check product pages for template overlap; add unique hands-on testing detail (the /how-we-test/ promise).
9. Decide AI-crawler policy on purpose (Amazonbot, Applebot-Extended, Google-Extended blocks; consider adding `ai-input` to the Content-Signal line).

## Low (backlog)
10. Serve article covers as WebP/AVIF; consolidate `/api/media/file/` images onto the media CDN host.
11. Align twitter:title with title/og:title on the homepage.
12. Optional `/llms.txt`.
13. Strip tracking params (`srsltid`, `ab_version`) from stored retailer URLs.
14. Build out author credentials/sameAs on /authors/kritin-curtis/; add a second subject-matter reviewer if available.

## Ongoing
- Re-run this audit monthly; establish a drift baseline (`drift baseline`) so regressions are caught.
- Verify the site in Search Console and Bing Webmaster Tools, and monitor index coverage for the 220 product pages.
