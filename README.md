# nxtsmarthome.com.au

Independent Australian smart-home reviews, comparisons, buying guides and setup guides.
Production: https://nxtsmarthome.com.au. Content rules for writers are in [CLAUDE.md](CLAUDE.md);
audience and voice in [PRODUCT.md](PRODUCT.md); visual design in [DESIGN.md](DESIGN.md).

## Stack (10 Dec 2026)

| Part | What |
|---|---|
| Framework | Next.js 16.3 (App Router, built with `next build --webpack`), React 19.2, TypeScript 5.7 |
| Styling | Tailwind CSS 4 + `@tailwindcss/typography` |
| Content | Markdown with front matter (`gray-matter`), rendered by unified / remark-gfm / rehype |
| Images | Cloudflare R2 at `media.nxtsmarthome.com.au`. Branding and small interface icons live in Git. |
| Runtime | Node 24 (`.nvmrc`), `next start` as `nxtsmarthome-com-au.service` on 127.0.0.1:3014 behind nginx, on `devserver` (94.23.205.188) |
| Product data | AtroPIM (`pim.fxnstudio.com`), exported into `data/snapshot/*.json` (see below) |
| CMS | None. Git is the editorial source; Strapi and Payload are retired (`scripts/retired-strapi/`) |

The site needs no CMS credentials (verified 31 Oct 2026 with Strapi unreachable).

## Setup

```bash
nvm use                  # Node 24
npm ci
cp /path/to/.env.local . # git-ignored: SMTP, AdSense, DataForSEO, analytics settings (never commit it)
npm run dev              # http://127.0.0.1:3022
npm run typecheck
./deploy.sh              # build, swap, restart, health check, automatic rollback
```

- `npm run dev` rewrites two tracked files: it appends a Next.js agent-rules block to `CLAUDE.md` and adds
  `.next-dev` paths to `tsconfig.json`, and it creates `.next-dev/`. Revert those
  (`git checkout CLAUDE.md tsconfig.json`) before committing: `./deploy.sh` refuses a dirty tree.
- `prebuild` writes the search index, `public/_redirects` + `public/_headers`, navigation and authors.
- Article images get their width and height from `data/image-sizes.json`. After adding an image to an article, run
  `node scripts/image-sizes.mjs`.

## Cloudflare R2 media

The public bucket `nxtsmarthome-com-au-media` serves images at `https://media.nxtsmarthome.com.au`.
Keep site-relative paths in Markdown and the catalogue. The app maps them to the media domain.
The site logo, favicon, interface icons and default social card stay with the site.

1. On the upload host, install the separate upload tool once with `npm ci --prefix scripts/r2`.
   Use an authenticated Wrangler session (`scripts/r2/node_modules/.bin/wrangler login` if needed).
2. Save public images under `public/media/uploads`, `public/covers`, `public/heroes` or the existing
   image subfolders in `public/images`. Keep private files out of these directories.
3. Run `npm run media:upload` before publishing. The command uploads new and changed files,
   checks their object hashes, and updates `data/r2-media.json`. It never deletes remote files.
   For immediately visible replacements use new filenames. Existing URLs can be cached for a day.
4. Commit the manifest with the content. Use `npm run media:pull` to restore missing local originals.
   Builds read cover and hero versions from the manifest and work without those originals.

## Netlify

Import `FXN-Holdings/nxtsmarthome.com.au` from GitHub with production branch `main` and the repository root as the base.
`netlify.toml` selects Node 24, `npm run build` and `.next`. Keep the automatic Next.js adapter enabled.
The contact and comment routes, price history and middleware need the server runtime.

- Set `NEXT_PUBLIC_ADSENSE_CLIENT` for builds so verification and `/ads.txt` work.
- Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `CONTACT_FROM_EMAIL` and `CONTACT_TO_EMAIL` for production functions
  in Netlify. Keep mailbox credentials out of Git and untrusted preview builds. Leave other server secrets on the original host.
- Netlify builds need no R2 credentials. Commit the media manifest with the corresponding content changes.
- Netlify builds read the committed `data/snapshot/` files. Push approved price changes to the production branch with
  automatic builds enabled. Local changes to `data/live/` and calls to the original server's revalidation route cannot update Netlify.
- Test the Netlify hostname before moving DNS. Check images, search, price history, redirects, `/ads.txt` and email delivery.
  Configure both the apex domain and `www` in Netlify, with the apex as primary. Keep the current server available during cutover.

## Layout

| Path | What |
|---|---|
| `app/(frontend)/` | Routes: `[category]/[slug]` (articles), `products/`, categories, authors, search, legal pages, sitemap, feed, `llms.txt`, `ads.txt` |
| `components/` | UI: `ArticleBody`, `ProductBox`, `CompareTable`, `RetailerPriceList` / `RetailerPriceTable`, `CookieBanner` ... |
| `lib/` | `content.ts` (articles), `products.ts` (catalogue), `editorial-guard.mjs`, `retailer-logos.ts`, `seo.ts`, `affiliate.ts` |
| `content/articles/*.md` | 111 published articles, one file each |
| `content/products/*.md` | 224 curated product files (verdict, pros, cons) layered over the catalogue |
| `data/snapshot/*.json` | Catalogue (397 products), offers, merchants, price history, retailer marks: generated from Directus (git) |
| `data/live/` | The copy of the published files the running site reads (git-ignored; `scripts/publish-live-data.sh`, `lib/live-data.ts`) |
| `public/` | Local media originals, branding and interface assets |
| `scripts/` | Build helpers (`gen-redirects`, `image-sizes`, `link-products`, `new-article`), audits, cover generation |
| `deploy.sh` | Deploy to the self-hosted Node server |

## Writing articles

Each article is `content/articles/<slug>.md`. Copy an existing one to start. Front matter holds `title`, `slug`, `excerpt`,
`postType` (`informative`, `how-to-guide`, `buying-guide`, `product-comparison`, `product-review`, `product-roundup`), `publishDate`, `dateModified`, `categories`, `author`,
`coverImage`, `faq`, `seoTitle`, `seoDescription`, and:

- `keyTakeaways`: the short-answer box at the top. Every article has one (all 111, added 10 Dec 2026).
- `compare`: the side-by-side table (see "Comparison tables" below); 12 articles use it.

In the body:

- `::product:<slug>::` on its own line renders a `ProductBox` (photo, what it suits, buy buttons). Every article needs at
  least two, for products it genuinely discusses (CLAUDE.md rule 8). `node scripts/link-products.mjs <slug>` previews
  placements; `--write` applies them.
- `::compare::` places the comparison table. Product names in boxes and tables link to their catalogue pages when available.
- Product pages show up to three related guides. Product markers, comparison entries and links in published article prose supply model-specific matches. Device-type matches in `lib/product-guides.ts` supply buying or setup guidance.
- Diagrams and images: `<figure class="not-prose my-8">` with an `<img>` from `/media/uploads/` and a `<figcaption>`.

`lib/editorial-guard.mjs` refuses to render a post containing `[VERIFY]`, TODO, TBD or placeholder text (it 404s), so
resolve every flag before publishing. No star ratings or "tested" claims (CLAUDE.md rule 5).

## Beginner setup guides (since 10 Dec 2026)

A series of easy, no-electrician setup guides (`postType: how-to-guide`), each built around catalogue products.
First one: `how-to-connect-soundbar-to-tv`. The series is filed under Setup Guides (`categories[0].slug: setup-guides`), so each guide shows in the home page's "Latest setup guides" row (`components/home/HomeLanding.tsx`) as well as the category page; the "Latest buying guides" row shows Buying Guides only. The plan and the topic shortlist are in Notion (Getting Things Done →
Projects → "nxtsmarthome.com.au" → "Beginner setup guides"; the project page mirrors this README).

- Drafts are written in the article engine (`/opt/projects/article-engine/drafts/nxtsmarthome.com.au/<slug>/`, git-ignored
  and not backed up), checked against its style rules, then copied into `content/articles/` on approval. Article
  generation never starts without an explicit go-ahead.
- Format: short answer, "Difficulty · Time · Tools" line, comparison table, numbered steps, a "not working?" list, FAQs,
  and linked manufacturer sources.
- Images: SVG diagrams (sources kept in the draft's `images/` folder, published to `public/media/uploads/`); product photos
  only from real sources (manufacturer media kits or AtroPIM); setup images only as clearly labelled illustrations or our
  own photos, never realistic AI photos implying hands-on testing. No 240V wiring diagrams: those steps say "licensed electrician".

## Quarterly review of buying guides (since 10 Dec 2026)

Product availability and prices go stale fast, so the 29 articles that recommend products to buy (`postType` `buying-guide`, `product-comparison`, `product-roundup`) are re-checked every 90 days.

- `node scripts/review-guides.mjs` lists every guide with its last review date and what is due, then flags, for each due guide: products missing from the catalogue, inactive in AtroPIM, with no active offer, no current price, every offer out of stock, or a price check older than 14 days; every dollar figure in the body, key takeaways, compare table and FAQs; years older than the current one in titles and headings; and `[VERIFY]`. `--all` shows flags for every guide, `<slug>` for one, `--json` for scripts. It only reads.
- Work through the checklist at the top of the script, fix the article, then `node scripts/review-guides.mjs --mark <slug>`. That sets `lastReviewed` (the review date, used for the schedule) and `dateModified` (shown to readers as "Updated ..." by `SingleMeta` and sent as schema.org `dateModified`), editing only those two front-matter lines. Never mark a guide that was not actually checked: a bare date bump makes a stale article look fresh.
- Old `dateModified` values came from CMS edits, not reviews, so the schedule ignores them and only trusts `lastReviewed`.
- Progress is tracked as a task on the Notion project page (Projects, nxtsmarthome.com.au).

## Offers, prices and history: Directus is the source (since 11 Dec 2026)

Directus (`directus.fxnstudio.com`, channel `nxtsmarthome.com.au`) is the source of this site's offers, prices and price history
since 11 Dec 2026. AtroPIM held them from 3 Dec 2026; its copy is frozen, and every AtroPIM script for this site refuses to run
(`ALLOW_ATROPIM_NXTSMARTHOME=1` overrides that for an emergency). **Since 11 Dec 2026 (stage 2) products are edited in Directus
too:** `products.json`, `offers.json` and `merchants.json` are written from Directus by every daily run, so a hand edit to any of
them here is overwritten. Edit the product (name, description, best for, pros, cons, editorial, specs, ...) in Directus
(`products`, channel nxtsmarthome.com.au; fields in `directus.fxnstudio.com/README.md`). The site no
longer has a price script or a price file of its own: `public/data/products.json`, `scripts/weekly-prices.sh` and
`scripts/refresh-prices-dataforseo.mjs` were deleted. Do not recreate them, and do not edit prices by hand.

- **`data/snapshot/*.json` is generated.** `products.json`, `offers.json` and `merchants.json` are written from Directus by
  `sync/bin/export-nxtsmarthome.mjs` in the PIM repo (product reviews too: rows of Directus `reviews`). Hand edits to them are
  overwritten by the next run. Change a product, review, price, offer or retailer in Directus instead.
- **Daily run:** cronmanager runs `/opt/projects/cronmanager-dashboard/scripts/prices-nxtsmarthome.sh` at 05:00 UTC (13:00 Perth).
  It calls `/opt/projects/pim.fxnstudio.com/sync/bin/prices-nxtsmarthome-directus.sh` (Directus backup, DataForSEO Google Shopping
  Sellers check into Directus, `export-nxtsmarthome.mjs --from-directus` to `data/snapshot`), stops if any offer moved more than 50% or vanished, otherwise commits
  `data/snapshot`, publishes it live and pushes. About $0.25 a run. Cronmanager job #86.
- **Live data, no deploy (11 Dec 2026):** the running site reads products, offers, stores, price history and coupons from
  `data/live/` (`lib/live-data.ts`, re-read when a file changes). The daily job copies the committed snapshot there with
  `scripts/publish-live-data.sh --revalidate`, which also calls `POST /api/revalidate/` (secret `REVALIDATE_SECRET` in
  `.env.local`): the pages re-render with the new prices on their next visit. Only data that passed the price guard and was
  committed is published. `./deploy.sh` publishes `data/live` before each build too (and puts the old copy back on a rollback).
  Still needs a deploy: code, articles, the sitemap's product list, redirects. The product, category and article routes allow
  re-rendering (`dynamicParams = true`); unknown slugs still 404.
  `PLAN=1` on either script shows the cost and spends nothing. DataForSEO credentials are in the PIM repo's `.env.dataforseo`
  (and `.env.local` here, git-ignored); they are never written to files in git.
- **Price history** (`history` on each offer) is the full series, backfilled into AtroPIM on 3 Dec 2026 (14,588 rows, 19 Jul to 3 Dec 2026)
  and copied to Directus `price_history` on 11 Dec 2026 (17,699 rows).
  `components/PriceHistory.tsx` charts the lowest price of the last 30 days through
  `/api/price-history/`, which reads `data/live/price-history.json` at runtime (written by the same export; it replaced Cloudflare D1).
- **Known, intended differences from the Directus channel** (copied from AtroPIM on 11 Dec 2026, so the same as before):
  - The channel holds 394 products against the site's 397. `apple-homepod`, `aqara-hub-m3` and `philips-hue-bridge` were
    deliberately not imported because none has a `googleProductId`, so none can be priced. The export leaves a product AtroPIM
    does not know unchanged. This is permanent; it is not a bug to fix.
  - Reebelo AU's price history is frozen in the site file, not sourced from AtroPIM: it is a refurbished-goods marketplace outside
    the 41-retailer allowlist, and its offers are never refreshed.
  - 47 history rows for 9 retailers with no AtroPIM `Retailer` record were skipped by the backfill and stay absent unless the
    backfill is re-run after those records exist.

## Discount codes from Takedeals (since 10 Dec 2026)

- **Source:** the Takedeals publisher API (`https://app.takedeals.com/public_api/v1`, docs at `/public_api/docs/swagger/` once
  signed in). Credentials in `.env.local`: `TAKEDEALS_TOKEN` (API connection page) and `TAKEDEALS_NXTSMARTHOME` (Source ID,
  My Sources). It is not the Takeads API, and the Affiliate Hub's coupon cache is not used (it was last refreshed 2 Dec 2026).
- **Sync:** `node scripts/sync-takedeals-coupons.mjs` (`--dry` prints a summary only) writes `data/snapshot/coupons.json`
  (generated, never hand-edited). It keeps only AU-active merchants that are a retailer in `merchants.json` or the brand of a
  catalogue product, and only coupons for Australia (`AU`, or `WW` from an Australian store). Expired codes are dropped even
  when Takedeals still flags them active, and again at render (`lib/coupons.ts`). At most 3 no-code offers per store.
- **Daily:** the 05:00 price job (cronmanager `scripts/prices-nxtsmarthome.sh`) runs the sync after the AtroPIM export, so
  new codes are committed and deployed with the prices. A failed sync is a warning and keeps the previous file.
- **Where codes show:** `components/CouponCodes.tsx` under the price list on product pages (up to 3, one per store) and in
  each inline `ProductBox` (1), with `components/RevealCode.tsx` ("Copy code & open store"; the code is always visible). No code, no box.
  `/smart-home-deals/` lists every current code and offer; it is `noindex` and out of the sitemap until it holds 15 codes
  (`indexDeals()` in `lib/coupons.ts`). Takedeals is named on `/affiliate-disclosure/`.

## Retailer logos from AtroPIM (10 Dec 2026)

`lib/retailer-logos.ts` keeps its hand-picked marks first; retailers without one fall back to
`data/snapshot/retailer-marks.json` (generated, never hand-edited): an AtroPIM wordmark, else the
retailer's square site icon, shown beside its name (`retailerIconSrc`) in the price box, the
"Where to Buy" table and product cards. Files are in `public/images/retailers/pim/` (sync to R2).
Refresh: in the PIM repo, `node sync/bin/export-nxtsmarthome-logos.mjs` (dry run) then `--write`,
then `./deploy.sh`. Retailers with nothing in AtroPIM keep the name tile.

## Comparison tables (`::compare::`, 10 Dec 2026)

An article can carry a side-by-side table: a `compare:` block in its front matter (`title`, `products` as catalogue
slugs, `rows` of `label` + one `values` entry per product) and a `::compare::` line in the body where the table goes.
`components/CompareTable.tsx` takes the photo, name, "Suits" line and buy button from the catalogue; every row cell
comes from the front matter, so write only what the article itself says. Raw catalogue specs are not used: they are
merchant data with US units and contradictions. No ratings or winner column (CLAUDE.md rule 5). The editorial guard
checks the table text for `[VERIFY]` too. Example: `content/articles/echo-show-vs-nest-hub.md`.

## Hosting: Node.js on `devserver`, 94.23.205.188 (since 9 Dec 2026; moved servers 17 Dec 2026)

`nxtsmarthome-com-au.service` (`next start` on 127.0.0.1:3014) behind nginx (`/etc/nginx/sites-available/nxtsmarthome.com.au`).
DNS is unproxied A records for `@` and `www` to **94.23.205.188**; TLS by Let's Encrypt (webroot `/var/www/certbot-webroot`,
certificate issued 8 Dec 2026, renews there).

- **Moved from 51.161.208.188 to 94.23.205.188 on 17 Dec 2026.** The vhost, certificate and unit had been staged on the new
  server on 8 Dec and the A records pointed at it, but no copy of the site was ever put there, so the domain answered **502**
  (33 logged) until the tree was synced, `npm ci` run and `./deploy.sh` completed on the new server. Nothing had to be
  installed: Node 24.18.1, nginx 1.28.3, git and the `claude-seo` plugin were already present at matching versions.
  On the old server the service, the vhost and the `nxtsmarthome-seo-monitor` timer are now disabled, and
  `/opt/sites/nxtsmarthome.com.au` is left on disk there as a cold copy. Images, `.env.local` and `data/` were copied
  across with the tree; `node_modules` and the build directories were not (they are rebuilt).
- Monthly SEO checks: `nxtsmarthome-seo-monitor.timer` (tenth of the month, 05:30 UTC) runs `/usr/local/libexec/nxtsmarthome-seo-monitor`
  and writes to `/var/lib/nxtsmarthome-seo-monitor/<date>`. It moved with the site on 17 Dec 2026 and is enabled on the new server only.
- Deploy: `./deploy.sh` from branch `main`. A `git push` alone does not deploy to the Node server (prices and product data publish daily without one).
- Images are served directly by Cloudflare R2. The old paths redirect to the matching bucket keys.
- Redirects/headers: `public/_redirects` / `public/_headers` (written in `prebuild`) applied by `scripts/lib/pages-compat.mjs`.
- Gone pages (10 Dec 2026): `middleware.ts` returns **410** for old-site URL patterns with no page (`/prices-drop…`, numbered PrestaShop category paths, `*.html`, `/home/`, `/registration/`), so Search Console drops them. Redirects still run first. Keep the patterns narrow and check them against the sitemap before adding one.
- Forms: `app/api/contact`, `app/api/comment` and `lib/mail-form.ts`, SMTP settings in `.env.local`. The site authenticates to Google Workspace at `smtp.gmail.com:587` using STARTTLS, `SMTP_USER` and `SMTP_PASS` (app password). `CONTACT_FROM_EMAIL` is the sending mailbox or an authorised alias and `CONTACT_TO_EMAIL` receives submissions. The reader's email is used for Reply-To. The standalone handler in `contact/` is obsolete.
- The old Cloudflare Pages project and D1 database are unused. Pages builds of `main` now fail; that is harmless.

## Google AdSense verification (10 Dec 2026)
- `NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-…` in `.env.local` (git-ignored) is baked in at build time. It adds the `google-adsense-account` meta tag (`components/HeadScripts.tsx`) and serves `/ads.txt` (`app/(frontend)/ads.txt/route.ts`, 404 when unset). Change it, then `./deploy.sh`.
- Ads are **not** shown. `NEXT_PUBLIC_ADSENSE_SHOW_ADS=1` (see `lib/ads.ts`) is set only after approval.

## Product page indexing (6 Nov 2026; reversed 10 Dec 2026)
Since 10 Dec 2026 only curated product pages are indexed and in the sitemap: 216 pages with a file in `content/products/`, bestFor, 3+ pros, 2+ cons and 300+ words of our own text. The other 163 product pages are `noindex, follow`, out of the sitemap, and labelled as price listings, until each gets a verdict (AdSense thin-content review). The switch is `INDEX_ALL_PRODUCT_PAGES` in `lib/products.ts` (currently `false`); set it to `true` to index every product page again (empty listings under 50 words are excepted either way). The 6 Nov 2026 decision had overridden the curated-only rule in CLAUDE.md rule 3. Pages that fail the curated rule still show the "price listing" label. Retailer logos for schema.org sellers live in `lib/retailer-logos.ts` and `public/images/retailers/`.

## URLs end in a slash (do not change this)

`trailingSlash: true` in `next.config.mjs` is load-bearing. Every canonical, every `<loc>` in the sitemap, every
target in `public/_redirects` and `articleHref()` in `lib/urls.ts` writes the slashed form, so the server has to
serve it. It was dropped in the move to the Pages static export and restored on 3 Dec 2026; while it was off, all
519 sitemap entries and every page's canonical pointed at a 308 redirect, and the SEO dashboard scored the site
0.0 on technical health. If you ever need to change the URL form, change it in all four places at once.

`scripts/gen-redirects.mjs` also guards against 301s that land on a 404, which is worse than no rule at all:

- article rules map the frontmatter category through the same key-to-slug table the routes use (`categories[0].slug`
  is the retired CMS slug, so `energy` has to become `energy-and-solar`);
- an article that has been merged away (`data/merged-articles.json`) points at its survivor, not at a page that is
  no longer built;
- a product-variant rule whose base product has left the catalogue snapshot is dropped, with a warning naming it.

After changing any of this, rebuild and check that every target in `public/_redirects` answers 200 and every sitemap entry should match its page's own canonical.

## Amazon and eBay affiliate links (10 Dec 2026)
- `lib/affiliate.ts` embeds the configured EPN campaign on eBay Australia and US links, using the destination marketplace’s rotation ID. Product buttons and the homepage eBay banner also include a placement ID for EPN reporting. Amazon Associates tagging is limited to amazon.com.au.
- The Amazon smart-home banner and the eBay banner on the home page now go through `affiliateUrl()`. Before this they had no tag.
- Non-AU Amazon/eBay listings were removed from product files (`ring-indoor-cam-2nd-gen`, `go-smart-bridge-home-automation-hub`, `sonoff-zigbee-3-0-usb-dongle`).
- The disclosure page (CMS snapshot `data/snapshot/pages.json`) still needs Amazon's Associates statement; see Notion tasks.

## Cookie consent and Google Analytics (10 Dec 2026)

- Google Consent Mode defaults to `denied` for analytics and ad storage, set in the inline script in `app/(frontend)/layout.tsx` before `gtag.js` loads. GA no longer collects before a visitor chooses.
- `components/CookieBanner.tsx` sends the visitor's Accept or Decline as a consent update, and re-applies a saved choice on every page load (stored under `nxt.consent.v2`).
- Where Google's certified CMP reports GDPR applies (EEA, UK, Switzerland), the banner stands aside and Google's message is in charge.

## SEO fixes from the 10 Dec 2026 audit

- **openGraph on every CMS and listing page.** Next replaces the root layout's openGraph object wholesale, so pages without their own inherited the homepage's og:url and og:title. `pageOpenGraph()` in `lib/seo.ts` now sets them, used by `pageMetadata()` (`components/CmsPage.tsx`: About, Contact, legal pages), the category, product-category and author pages.
- **Titles:** About and Contact `seoTitle` in `data/snapshot/pages.json` are more descriptive.
- **Alt text:** homepage hero device photos (`components/home/HeroDevices.tsx`) and product photos in `ProductCatalogue.tsx` and `ProductPick.tsx` use the catalogue product name. Decorative icons keep `alt=""`.
- **Content-Security-Policy-Report-Only** added to `scripts/gen-redirects.mjs`, which writes `public/_headers`. It only reports, and does not block. The allow-list covers Google Tag Manager, AdSense, Ahrefs, and VigLink/Sovrn. Enforcing it needs a review of the reports first.
