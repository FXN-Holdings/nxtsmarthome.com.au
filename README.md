# nxtsmarthome.com.au

Independent Australian smart-home reviews and guides. Static Next.js export on Cloudflare Pages:
articles in Git (`content/articles/*.md`), catalogue and settings in `data/snapshot/*.json`,
images in Cloudflare R2. See [CLOUDFLARE.md](CLOUDFLARE.md) for hosting, build, images, forms and
recovery. Content rules for writers are in [CLAUDE.md](CLAUDE.md).

No CMS: the site does not read Strapi or Payload at build or run time, and needs no CMS credentials
(verified 31 Oct 2026 with Strapi unreachable). Old CMS sync scripts are in `scripts/retired-strapi/`.

```bash
npm ci
npm run dev              # http://127.0.0.1:3022 (run `npm run media:pull` first for images)
npm run build:cloudflare # what Pages runs; output in out/
```

Article images get their width and height from `data/image-sizes.json` (the files are in R2, not Git).
After adding an image to an article, with the images pulled locally, run `node scripts/image-sizes.mjs`.

## Products, offers, prices and history: AtroPIM is the source (since 3 Dec 2026)

AtroPIM (`pim.fxnstudio.com`) is the single source of this site's products, offers, prices and price history. The site no
longer has a price script or a price file of its own: `public/data/products.json`, `scripts/weekly-prices.sh` and
`scripts/refresh-prices-dataforseo.mjs` were deleted. Do not recreate them, and do not edit prices by hand.

- **`data/snapshot/*.json` is generated.** `offers.json` and `merchants.json` are written by `sync/bin/export-nxtsmarthome.mjs`
  in the PIM repo; `products.json` is read by that export but never changed by it. Hand edits to `offers.json` or
  `merchants.json` are overwritten by the next run. Change a price, offer or retailer in AtroPIM instead.
- **Daily run:** cronmanager runs `/opt/projects/cronmanager-dashboard/scripts/prices-nxtsmarthome.sh` at 05:00. It calls
  `/opt/projects/pim.fxnstudio.com/sync/bin/prices-nxtsmarthome.sh` (backup, DataForSEO Google Shopping Sellers check into AtroPIM,
  export to `data/snapshot`, new images to R2), stops if any offer moved more than 50% or vanished, otherwise commits
  `data/snapshot` and `data/r2-media.json` and pushes. Cloudflare Pages builds `main`, so the push is the deploy. About $0.25 a run.
  `PLAN=1` on either script shows the cost and spends nothing. DataForSEO credentials are in the PIM repo's `.env.dataforseo`
  (and `.env.local` here, git-ignored); they are never written to files in git.
- **Price history** (`history` on each offer) is the full AtroPIM series, backfilled on 3 Dec 2026 (14,588 rows, 19 Jul to 3 Dec 2026).
  `components/PriceHistory.tsx` charts the lowest price of the last 30 days from it.
- **Images stay in R2** (bucket `nxtsmarthome-com-au-media`, listed in `data/r2-media.json`). The price run uploads a new product's
  image there before anything is built.
- **Known, intended differences from AtroPIM:**
  - AtroPIM's channel holds 394 products against the site's 397. `apple-homepod`, `aqara-hub-m3` and `philips-hue-bridge` were
    deliberately not imported because none has a `googleProductId`, so none can be priced. The export leaves a product AtroPIM
    does not know unchanged. This is permanent; it is not a bug to fix.
  - Reebelo AU's price history is frozen in the site file, not sourced from AtroPIM: it is a refurbished-goods marketplace outside
    the 41-retailer allowlist, and its offers are never refreshed.
  - 47 history rows for 9 retailers with no AtroPIM `Retailer` record were skipped by the backfill and stay absent unless the
    backfill is re-run after those records exist.

## Hosting: Node.js on this server (since 6 Nov 2026)

Moved back from Cloudflare Pages + R2. The site runs as `nxtsmarthome-com-au.service` (`next start` on 127.0.0.1:3013) behind nginx
(`/etc/nginx/sites-available/nxtsmarthome.com.au`), TLS by Let's Encrypt (webroot `/var/www/certbot-webroot`).

- Deploy: `./deploy.sh` (build into `.next-new`, swap, restart, health check, automatic rollback). Branch `self-hosted-node` is production;
  `main` still holds the Pages setup and is no longer live.
- Images: `public/media`, `public/covers`, `public/images`, `public/heroes` (2,842 files, from the R2 bucket `nxtsmarthome-com-au-media`;
  not in git, covered by the nightly backup and the archive). The post-build `r2-media.mjs rewrite` step is not used; the code keeps root-relative paths.
- Redirects/headers: `public/_redirects` / `public/_headers` (written in `prebuild`) applied by `scripts/lib/pages-compat.mjs`; rules aimed at the R2 host are dropped.
- Forms: `/api/contact` and `/api/comment` go through nginx to `nxtsmarthome-contact.service` (127.0.0.1:4320, `contact/server.mjs`, SMTP settings in `.env.local`).
- The Cloudflare Pages version (functions, R2) is archived in `/kspellman/sites/nxtsmarthome.com.au-cloudflare`.

## Product page indexing (6 Nov 2026)
Owner decision: all product pages are indexed and in the sitemap (empty listings under 50 words excepted), overriding the curated-only rule in CLAUDE.md rule 3. The switch is `INDEX_ALL_PRODUCT_PAGES` in `lib/products.ts`; set it to `false` to go back to indexing only curated pages (300+ words, bestFor, 3+ pros, 2+ cons). Pages that fail the curated rule still show the "price listing" label. Retailer logos for schema.org sellers live in `lib/retailer-logos.ts` and `public/images/retailers/`.

## Cloudflare Pages: deploys from Git (since 2 Dec 2026)

Cloudflare Pages project `nxtsmarthome-com-au` builds every push to `main` of `github.com/FXN-Holdings/cloudflare-nxtsmarthome.com.au`: build command `npm run build:cloudflare`, output `out/`, Node version from `.nvmrc` / `.node-version`.
The build ends with a check of the output (pages present, `/` answers, local files referenced by the pages exist). If any step
fails, the build fails and the deployment that is live now stays live, so a bad push cannot take the site down.
Images are not in Git: they are in R2 and the build points image URLs at the media domain. Put new images in R2 first
(`npm run media:upload` where the project has it) and commit the updated `data/r2-media.json`, then push.
Push from this folder with `git push pages main` (the `pages` remote is the repository Cloudflare builds from).

### URLs end in a slash (do not change this)

`trailingSlash: true` in `next.config.mjs` is load-bearing. Every canonical, every `<loc>` in the sitemap, every
target in `public/_redirects` and `articleHref()` in `lib/urls.ts` writes the slashed form, so the export has to
serve it. It was dropped in the move to the Pages static export and restored on 3 Dec 2026; while it was off, all
519 sitemap entries and every page's canonical pointed at a 308 redirect, and the SEO dashboard scored the site
0.0 on technical health. If you ever need to change the URL form, change it in all four places at once.

`scripts/gen-redirects.mjs` also guards against 301s that land on a 404, which is worse than no rule at all:

- article rules map the frontmatter category through the same key-to-slug table the routes use (`categories[0].slug`
  is the retired CMS slug, so `energy` has to become `energy-and-solar`);
- an article that has been merged away (`data/merged-articles.json`) points at its survivor, not at a page that is
  no longer built;
- a product-variant rule whose base product has left the catalogue snapshot is dropped, with a warning naming it.

After changing any of this, rebuild and check the output: every local target in `out/_redirects` should resolve to a
file in `out/`, and every sitemap entry should match its page's own canonical.
