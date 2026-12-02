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

## Weekly prices and offers

`scripts/weekly-prices.sh` refreshes retailer prices in `public/data/products.json` every Sunday at 04:45 UTC
(cronmanager job 78, log `/var/log/nxtsmarthome-weekly-prices.log`). It runs `scripts/refresh-prices-dataforseo.mjs`:
DataForSEO Google Shopping Sellers for Australia, keyed on each product's `googleProductId`, about $0.23 USD a run.
For each matched AU retailer it updates `priceAud`, `availability`, `checkedAt` and appends a point to `history`
(`{ d, p }`, charted by `components/PriceHistory.tsx`). It also adds AU retailers that are not listed yet, and swaps
search links for product links. It merges and never removes: retailers that are not returned keep their old data.
It drops multi-packs, refurbished stock and outlier prices, and holds big price swings (over 2.5x or under 0.4x), plus new
retailers priced outside 0.5x-2x of the seller median, for review. The full report goes to `scratch/price-refresh-<date>.json`, with a backup in `scratch/products.before-<date>.json`.

The refresh does not commit, so review it and then commit and push `public/data/products.json` to deploy. Until that
file is committed, the next run refuses to start. Set `AUTO_DEPLOY=1` on the job to commit and push automatically.
`PLAN=1 ./scripts/weekly-prices.sh` shows the cost without spending anything. Credentials: `DATAFORSEO_LOGIN` /
`DATAFORSEO_PASSWORD` in `.env.local` (git-ignored).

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
