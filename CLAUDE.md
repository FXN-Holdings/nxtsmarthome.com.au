# nxtsmarthome.com.au — brand context and content rules

Read this before writing or editing any content, product file or copy on this site.

## Brand

Independent Australian smart-home blog: reviews, comparisons, buying guides, setup
tutorials, troubleshooting.

- **Market:** Australia, nationwide — homeowners and renters, all states and territories.
- **Authority:** new/small (~14 articles). Target lower-competition AU long-tail first.
- **Goals:** (1) organic traffic → affiliate revenue via AU retailers; (2) become a
  trusted AU smart-home authority.
- **Affiliate retailers:** Amazon AU, eBay AU, JB Hi-Fi, The Good Guys, Officeworks,
  Bunnings, Harvey Norman. (Configured in `scripts/retailers.mjs`.)
- **Audience:** beginners, upgraders, renters (removable/non-permanent devices),
  families (cameras/doorbells/locks), product-comparers, users of Apple Home /
  Google Home / Alexa / SmartThings / Home Assistant, and people troubleshooting
  Wi-Fi, compatibility and setup.
- **Differentiators:** deep AU localisation — retailers, pricing, electrical law,
  tenancy/renter rules, plugs and voltage, climate — plus an honest hands-on tone.
- **Competitors:** nestpath.com.au, smarthome.com.au, smartspaceinstallations.com/blog,
  techradar.com/au, choice.com.au.

## Hard rules

These apply to every output — articles, product files, meta descriptions, UI copy.

1. **Never promise or imply rankings.**
2. **No keyword stuffing.** Use the primary term naturally; support with synonyms
   and related entities.
3. **People-first, genuinely helpful content only.** A product entry with no verdict
   is thin affiliate content and must not be published — `scripts/link-products.mjs`
   enforces this by refusing to link any product with no `bestFor` or `pros`.
4. **Australian English throughout.** AUD pricing, AU retailers, AU standards and
   voltage. "Optimise", "colour", "centre", "analyse".
5. **Be honest about hands-on testing.** Never fabricate test results. Do not write a
   star `rating:` unless the device has genuinely been tested — an unearned rating
   implies testing that did not happen. Leave the field out otherwise.
6. **Flag legal and safety claims for human fact-check — in drafts only.** Electrical
   work, privacy and surveillance, tenancy. While drafting, tag any such claim
   `[VERIFY]`. A post must have **zero `[VERIFY]` tags before it is published**: the
   site refuses to render a tagged post (it 404s and drops out of every listing, via
   `lib/editorial-guard.mjs`). Resolve each tag before publishing: confirm the claim
   against the official source, or remove it, or rewrite it to point readers to that
   source (e.g. "check your state's electrical safety regulator"). Never state law as
   settled.
7. **Mark unverifiable figures in drafts** — search volume, price, spec — with
   `[VERIFY]`, and resolve them the same way before publishing: a confirmed figure
   with its source, no figure, or a pointer to where readers can check it. The same
   guard blocks TODO, TBD, "lorem ipsum" and template placeholder text.
8. **Every article must feature real products from the catalogue.** Any new or
   rewritten article carries at least two `::product:<slug>::` markers, drawn
   from products that actually appear under `/products/` — the catalogue in
   `data/snapshot/products.json` (generated from AtroPIM, never hand-edited), or a curated file in `content/products/`. Each
   renders a `ProductBox` inline: photograph, name, what it suits, and buy
   buttons.

   The rules that constrain this:

   - **Only products the article genuinely discusses.** A marker dropped into a
     section that never mentions the product is an ad, not content, and rule 3
     already forbids it.
   - **Only products with a verdict.** `bestFor` or `pros` must be populated;
     `scripts/link-products.mjs` refuses the rest.
   - **Match the category.** An energy article links energy products.
   - **No ratings inline.** `lib/products.ts` deliberately drops the catalogue
     `rating` when building an inline box, because a star rating inside an
     article reads as "we tested this" — see rule 5.

   `node scripts/link-products.mjs <slug>` previews placements and `--write`
   applies them; markers can also be written by hand where the automatic
   placement lands badly.

## Where the rules bite in this codebase

- `content/products/*.md` — `rating`, `pros`, `cons`, `bestFor` are editorial claims.
  Only write what can be stood behind. Prices are deliberately absent; buy buttons
  say "Check price at X" (see `lib/products.ts` for why).
- `/how-we-test` promises a testing methodology. Anything presented as tested must be
  consistent with that page, or the page becomes a liability.
- `content/articles/*.md` — one file per published article, exported from the retired
  Payload CMS. Front matter holds every CMS field (`title`, `slug`, `excerpt`, `postType`,
  `publishDate`, `categories: [{slug, name}]`, `author: {slug}`, `coverImage: {url, ...}`,
  `faq`, `seoTitle`, `seoDescription`, `showFrom` ...); the Markdown body is the article.
  Copy an existing file to start a new one. Images are `/media/uploads/<file>` in `public/`.
  `lib/content.ts` maps these to the site's article shape. Git is the editorial source now;
  there is no CMS or admin.
- `data/snapshot/*.json` — products, offers, merchants, categories, authors, navigation, pages
  and site settings, exported from the CMS. Edit the JSON (or re-export) to change them.

<!-- ops-notes 2026-12-02 -->
## Hosting, backups and docs (updated 9 Dec 2026)
- What: nxtsmarthome.com.au (Australian smart-home reviews). Production: https://nxtsmarthome.com.au. Folder: `/opt/sites/nxtsmarthome.com.au`.
- Hosting: Next.js server on `devserver` (94.23.205.188; moved there 17 Dec 2026), `nxtsmarthome-com-au.service` on 127.0.0.1:3014 behind nginx. Git repo `FXN-Holdings/cloudflare-nxtsmarthome.com.au`, branch `main`.
- Deploy: `./deploy.sh` (a push alone publishes nothing). Dev: `npm run dev` on 127.0.0.1:3022. Details in `README.md`.
- Content and data: articles in `content/articles/*.md`, catalogue and settings in `data/snapshot/*.json`; images in `public/` (git-ignored).
- No CMS: nothing reads Strapi or Payload. Edit the files above directly. Old sync scripts: `scripts/retired-strapi/`.
- Contact/comment forms: `app/api/contact`, `app/api/comment`, `lib/mail-form.ts` (SMTP settings in `.env.local`; delivery status in `README.md`).
- HSTS: `Strict-Transport-Security: max-age=31536000` set in `scripts/gen-redirects.mjs` (approved 31 Oct 2026).
- Keep automatic AI article posting off; never start article generation without explicit go-ahead.
- Web design default: content max width 1366px (`max-width:1366px; margin-inline:auto`, org policy). This project's `DESIGN.md` / `CLAUDE.md` overrides it where they say otherwise.

## Docs and tasks (standing rule)
- Keep `README.md` up to date whenever a meaningful change is made (new feature, changed deploy/hosting, new/removed script, new dependency, changed data flow). Skip tiny edits (typos, copy tweaks, small fixes).
- Add outstanding work to the Notion Tasks database (link it to this project's Notion page).
- Never write secrets (tokens, passwords, API keys, `.env` values) into this file, the README or Notion.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
