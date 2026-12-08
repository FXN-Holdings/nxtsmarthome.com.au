# Cloudflare static deployment

> **Historical.** Since 9 Dec 2026 the site runs on a local Node server; see `README.md`. Do not follow the steps below.

nxtsmarthome.com.au is a static export on Cloudflare Pages, converted on 28 Oct 2026 from the self-hosted Payload CMS +
PostgreSQL + `next start` app. Same pattern as nxtsmart.homes. No server, database or CMS answers page requests.

| | |
|---|---|
| Articles | Git: `content/articles/*.md` (front matter + Markdown), 110 published; `content/drafts/` holds 1 unpublished draft |
| Products, offers, merchants, categories, authors, navigation, pages, site settings | Git: `data/snapshot/*.json` |
| Images | Cloudflare R2, bucket `nxtsmarthome-com-au-media`, served at `https://media.nxtsmarthome.com.au/<path>` |
| Hosting | Cloudflare Pages project `nxtsmarthome-com-au`, Git-connected to `FXN-Studio/cloudflare-nxtsmarthome.com.au`, branch `main` |
| Local folder | `/kspellman/sites/cloudflare/nxtsmarthome.com.au/static` |
| Old app (archive) | `../legacy-app` (full source incl. `.git`, `.env.local`), `../legacy-server` (nginx/systemd/cron), `../exports` (DB dump, original uploads) |
| Old repo | `FXN-Studio/payload-nxtsmarthome.com.au`: left as it is, the archive of the dynamic app |

## Status when this was written: staged, not live

The private GitHub repo FXN-Studio/cloudflare-nxtsmarthome.com.au was created and pushed on 28 Oct 2026. The R2 bucket nxtsmarthome-com-au-media was created and all 2,750 images uploaded on 28 Oct 2026 (data/r2-media.json lists them). The custom domain media.nxtsmarthome.com.au, Pages and DNS are not done yet. The build was verified locally: 532 pages, and the sitemap is
identical to the live site's (same 350 URLs). To go live, do the steps under "Go-live checklist".

## Build

Pages runs `npm run build:cloudflare` (output `out/`, Node 24 from `.nvmrc`).

`build:cloudflare` = `prebuild` (search index, `public/_redirects` + `_headers`, nav, author profiles) -> `next build` ->
`scripts/r2-media.mjs rewrite` (points image paths at R2, drops those files from `out/`) -> `scripts/verify-static-export.mjs`.
A failed check fails the build and the previous deployment stays live. The verifier fails if any image the HTML uses is in
neither `out/` nor `data/r2-media.json`, so images must be in R2 first (done on 28 Oct 2026).

Public build settings are in `.env.production` (site URL, Geniuslink id). No build-time secrets are needed, and no CMS is
contacted: `prebuild` writes the nav and author profiles from `data/snapshot/` (31 Oct 2026: the last Strapi wiring was removed;
the shared Strapi holds no nxtsmarthome.com.au data). `scripts/pages-build.sh` is a stricter manual wrapper around the same build.

## What changed from the server version

- **Content** is read from files by `lib/cms.ts`, `lib/catalogue.ts` and `lib/site-content.ts`. Their function names and shapes
  are unchanged, so pages and components are the same. Payload, `/admin` and the PostgreSQL database are gone.
- **Redirects**: `scripts/gen-redirects.mjs` writes `public/_redirects` (article moves, merged articles, AdSense clean-up,
  `/categories` -> `/all-topics/`, `/product/:slug`, old `/articles/page/N`, plus R2 splat rules). Currently about 770 rules;
  Pages allows 2,000 static and 100 dynamic. These used to be nginx rules and `next.config` redirects.
- **Removed**: `/ads.txt` (it returned 404 live because AdSense is not configured; add `public/ads.txt` when it is),
  `/articles/page/N` and `/categories/<slug>/page/N` routes (now redirects), nginx/systemd files, the article writer, price sync
  and import scripts (these write to the CMS database; they remain in `../legacy-app`).
- **Prices**: product prices/offers are a snapshot taken on 28 Oct 2026. The daily price refresh (`cron-refresh-prices.sh`,
  `scripts/commerce/prices.ts`) wrote to the database and no longer applies. A replacement should rewrite
  `data/snapshot/offers.json` and trigger a Pages build (deploy hook). See "Open items".
- **Contact and comment forms**: `functions/api/contact.js` and `functions/api/comment.js` (Pages Functions, SMTP via
  `worker-mailer`). They need the secrets below. Without them the forms answer with an error.

## Editing content

- **New or changed article**: edit/add `content/articles/<slug>.md`, commit to `main`. Copy an existing file for the front matter
  (`title`, `slug`, `excerpt`, `postType`, `publishDate`, `categories: [{slug,name}]`, `author: {slug}`, `coverImage`, `faq`,
  `seoTitle`, `seoDescription`, `showFrom` ...). Rules for writers: `CLAUDE.md`.
- **A post with a future `showFrom`** stays hidden until a build runs after that time. Add a nightly build (deploy hook + cron) if
  scheduled publishing is wanted.
- **Products/offers/pages/settings**: edit `data/snapshot/*.json`.
- Removed on purpose: the 10 published posts the live site also holds back (unfinished `[VERIFY]` tags or merged duplicates).
  They are still in `content/articles/`; the editorial guard hides them exactly as before.

## Images (R2)

Source files are on disk but git-ignored: `public/media/uploads/` (1,769 files, originals from the old server),
`public/covers/`, `public/images/`, `public/heroes/`. R2 key = site path without the leading slash, e.g.
`media/uploads/x.jpg`, `covers/y.png`.

```bash
set -a; . /etc/cloudflare-r2.env; set +a     # or `npx wrangler login`
npm run media:upload   # upload files not yet in data/r2-media.json, then COMMIT data/r2-media.json
npm run media:pull     # download the bucket's images into public/ (for `npm run dev` on a new machine)
npm run media:webp     # dry run; `-- --write` converts referenced JPEG/PNG over 100 KB to WebP and rewrites the references
```

The static export has no image optimiser, so images are served exactly as stored. Run `media:webp -- --write` after adding
large JPEG/PNG covers or galleries, then `media:upload` (the build fails until the new WebP files are in R2 or `out/`).

If `public/media/uploads` is missing, restore it from `../exports/media-uploads/` (a full copy of the original uploads).

## Go-live checklist (step 1 is done; the rest is not)

1. Done: repo created and pushed (28 Oct 2026).
2. Bucket created (28 Oct 2026). STILL TO DO: add custom domain `media.nxtsmarthome.com.au`
   (`npx wrangler r2 bucket domain add nxtsmarthome-com-au-media --domain media.nxtsmarthome.com.au --zone-id <zone id>`).
3. Done: images uploaded and `data/r2-media.json` committed (uploaded with rclone; `npm run media:upload` does the same with wrangler for new files).
4. Pages: create project from the repo, branch `main`, build command `npm run build:cloudflare`, output `out`.
5. Pages variables/secrets (Production): `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `CONTACT_TO`, `CONTACT_FROM`
   (optional: `CONTACT_ORIGIN`, KV binding `CONTACT_THROTTLE`). Values are in `../legacy-app/.env.local` (where `CONTACT_TO` and
   `CONTACT_FROM` are called `CONTACT_TO_EMAIL` and `CONTACT_FROM_EMAIL`). The form sends via `mail.fxnstudio.com`; SPF/DKIM
   notes for that are in `../legacy-app/CLOUDFLARE_PAGES.md`.
6. Test on the `*.pages.dev` URL: home, an article, a product, search, a redirect (`/categories/`), the contact form, an image.
7. Cutover: Pages custom domain `nxtsmarthome.com.au` (apex), `www` -> apex redirect rule, then stop `nxtsmarthome-payload`,
   `nxtsmarthome-postgres` and `nxtsmarthome-contact` on the old server.
8. Re-submit the sitemap to Search Console. `npm run indexnow` is not needed.

## Recovery / re-import

`../exports/db-nxtsmarthome-20261028.dump` is a full `pg_dump -Fc` of the CMS database (includes drafts, revisions, users).
To re-export content from it, restore into PostgreSQL and run the Payload app in `../legacy-app` with `DATABASE_URL` set, then
`scripts/export-snapshot.mts` (kept in `../legacy-app/scripts/` as `export-snapshot.mts`; see the header comment). Git is the
editorial source now, so only do this deliberately: it overwrites `content/articles/` and `data/snapshot/`.

## Open items

- Product price refresh (see above).
- Scheduled-post publishing and price freshness both want a nightly Pages deploy hook.
- `.env.local` files in `../legacy-app` hold live API keys (FAL, Gemini, DataForSEO, SMTP, Geniuslink). Keep them out of Git;
  rotate if the old server image is ever shared.
