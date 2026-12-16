/**
 * Writes public/_redirects and public/_headers for a static host
 * (Cloudflare Pages, Workers static assets, Netlify — all read the same files),
 * plus public/_redirects.map, the same rules as an nginx map for the self-hosted
 * origin. The vhost includes that file straight out of the web root, so the
 * rules still travel with the repository rather than living in /etc/nginx.
 *
 *   node scripts/gen-redirects.mjs
 *
 * This replaces the nginx snippets the site used to rely on. A static export
 * cannot redirect by itself, so when the site moved off nginx every one of
 * these 301s stopped existing and the old URLs began answering 404 — which is
 * exactly what happened, and why these now live in the repository instead of
 * in /etc/nginx/snippets where a host change could not carry them.
 *
 * Five sources:
 *
 *   1. Article moves — derived from content/articles, the same way
 *      gen-article-redirects.mjs derives the nginx version. Regenerating after
 *      adding an article or changing its category keeps them in step.
 *   2. Product-variant consolidations — a static list, since the variants no
 *      longer exist anywhere to be derived from.
 *   3. Merged near-duplicate articles — data/merged-articles.json.
 *   4. Merged author profiles — AUTHOR_ALIASES, mirroring lib/authors.ts.
 *   5. data/redirects-adsense.json — removed or merged URLs from the AdSense
 *      clean-up; next.config.mjs serves the same file as redirects().
 *
 * Run it as part of prebuild so the files can never drift from the content.
 */
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { loadMerges, mergedSlugTargets } from '../lib/merged-articles.mjs';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');

// Frontmatter uses the category key; the URL uses its slug. Same mapping as
// lib/site.ts — see gen-article-redirects.mjs.
const CATEGORY_SLUG = {
  security: 'security-and-cameras',
  lighting: 'lighting',
  energy: 'energy-and-solar',
  entertainment: 'entertainment-and-audio',
  climate: 'climate-and-comfort',
  'hubs-and-platforms': 'hubs-and-platforms',
  'robot-vacuums': 'robot-vacuums',
  'setup-guides': 'setup-guides',
  'buying-guides': 'buying-guides',
};

/*
 * Frontmatter carries no `category` key — only `categories[0].slug`, which is
 * the retired CMS slug ('energy', 'security'). The route builds the URL from
 * lib/site.ts, where those are 'energy-and-solar' and 'security-and-cameras',
 * so the raw slug had to be mapped here too. Taking it as-is pointed 74 of
 * these rules at URLs that have never existed, each one a 301 to a 404
 * (fixed 3 Dec 2026).
 */
const CATEGORY_URL_SLUGS = new Set(Object.values(CATEGORY_SLUG));

function categoryUrlSlug(raw) {
  if (!raw) return undefined;
  return CATEGORY_SLUG[raw] ?? (CATEGORY_URL_SLUGS.has(raw) ? raw : undefined);
}

const MEDIA_URL = process.env.MEDIA_URL || 'https://media.nxtsmarthome.com.au';
const MEDIA_PREFIXES = ['media/uploads', 'uploads', 'covers', 'images', 'heroes'];
const VARIANTS_FILE = path.join(ROOT, 'content', 'product-variant-redirects.txt');

function articleRedirects() {
  const dir = path.join(ROOT, 'content', 'articles');
  const merged = mergedSlugTargets(ROOT);
  const lines = [];

  for (const file of fs.readdirSync(dir).filter((f) => /\.mdx?$/.test(f))) {
    const { data } = matter(fs.readFileSync(path.join(dir, file), 'utf8'));
    if (data.draft || (data._status && data._status !== 'published')) continue;

    const slug = file.replace(/\.mdx?$/, '');

    /*
     * A merged article keeps its file but no longer has a page of its own, and
     * these rules are emitted before the merge rules, so the first match won
     * and sent /articles/<slug> to a page that is not built. Point it straight
     * at the survivor instead (fixed 3 Dec 2026).
     */
    const target = merged.get(slug) ?? (() => {
      const category = categoryUrlSlug(data.category ?? data.categories?.[0]?.slug);
      return category ? `/${category}/${slug}/` : undefined;
    })();
    if (!target) continue;

    // Both forms: the site sets trailingSlash, but indexed links exist without.
    lines.push(`/articles/${slug} ${target} 301`);
    lines.push(`/articles/${slug}/ ${target} 301`);

    /*
     * The category-key form (/security/<slug>/), used by in-body links and the
     * article engine. The article route used to 308 it to the slug form, but
     * since dynamicParams = false (9 Dec 2026) only the slug paths are built and
     * the key form answered 404 (fixed 10 Dec 2026).
     */
    const key = data.category ?? data.categories?.[0]?.slug;
    if (key && CATEGORY_SLUG[key] && CATEGORY_SLUG[key] !== key) {
      lines.push(`/${key}/${slug} ${target} 301`);
      lines.push(`/${key}/${slug}/ ${target} 301`);
    }
  }

  return lines;
}

/*
 * Product slugs with a page of their own: the active records in the catalogue
 * snapshot, which is what lib/catalogue.ts builds /products/<slug>/ from.
 * Used to drop variant rules whose base product is gone — the same guard
 * prune-fabricated-products.mjs applies with its keptSlugs check.
 */
function cataloguedProductSlugs() {
  const file = path.join(ROOT, 'data', 'snapshot', 'products.json');
  if (!fs.existsSync(file)) return undefined;
  const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
  const docs = Array.isArray(raw) ? raw : (raw.docs ?? []);
  return new Set(docs.filter((d) => d?.active === true && d?.slug).map((d) => d.slug));
}

/** `<old-path> <new-path>` per line; blank lines and # comments ignored. */
function variantRedirects() {
  if (!fs.existsSync(VARIANTS_FILE)) return [];

  const live = cataloguedProductSlugs();
  const dropped = [];

  const lines = fs
    .readFileSync(VARIANTS_FILE, 'utf8')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))
    .flatMap((line) => {
      const [from, to] = line.split(/\s+/);
      if (!from || !to) return [];

      /*
       * The base product in this static list may itself have been pruned
       * (scripts/prune-fabricated-products.mjs) or deactivated since, leaving
       * a 301 to a 404 — worse than letting the old variant URL 404 outright.
       * 22 rules were in that state on 3 Dec 2026.
       */
      const base = to.replace(/^\/products\//, '').replace(/\/+$/, '');
      if (live && to.startsWith('/products/') && !live.has(base)) {
        dropped.push(`${from} -> ${to}`);
        return [];
      }

      return [`${from.replace(/\/$/, '')} ${to} 301`, `${from.replace(/\/$/, '')}/ ${to} 301`];
    });

  if (dropped.length) {
    console.warn(`gen-redirects: dropped ${dropped.length} variant rule(s) whose base product is not in the catalogue:`);
    for (const d of dropped.slice(0, 10)) console.warn(`  ${d}`);
  }

  return lines;
}

/**
 * Near-duplicate articles merged into a survivor (data/merged-articles.json).
 * The article route also 301s these, for requests that bypass nginx.
 */
function mergeRedirects() {
  return loadMerges(ROOT).flatMap(({ from, to }) => {
    const bare = from.replace(/\/$/, '');
    return [`${bare} ${to} 301`, `${bare}/ ${to} 301`];
  });
}

// Same map as AUTHOR_ALIASES in lib/authors.ts (the author route redirects too).
const AUTHOR_ALIASES = { 'k-curtis': 'kritin-curtis' };

function authorRedirects() {
  return Object.entries(AUTHOR_ALIASES).flatMap(([from, to]) => [
    `/authors/${from} /authors/${to}/ 301`,
    `/authors/${from}/ /authors/${to}/ 301`,
  ]);
}

/** data/redirects-adsense.json: [{ from, to, reason }], full paths. */
function adsenseRedirects() {
  const file = path.join(ROOT, 'data', 'redirects-adsense.json');
  if (!fs.existsSync(file)) return [];
  return JSON.parse(fs.readFileSync(file, 'utf8')).flatMap(({ from, to }) => {
    const bare = from.replace(/\/$/, '');
    return [`${bare} ${to} 301`, `${bare}/ ${to} 301`];
  });
}

const articles = articleRedirects();
const variants = variantRedirects();
// A merge can be listed in both data/merged-articles.json and
// data/redirects-adsense.json (AdSense Task 7 records merges in the latter).
// Keep the first rule per source path: nginx rejects a map with a duplicate key.
const seenFrom = new Set();
const merges = [...mergeRedirects(), ...authorRedirects(), ...adsenseRedirects()].filter((rule) => {
  const from = rule.split(/\s+/)[0];
  if (seenFrom.has(from)) return false;
  seenFrom.add(from);
  return true;
});

const redirects = [
  '# Generated by scripts/gen-redirects.mjs — do not edit by hand.',
  '#',
  '# Cloudflare Pages allows 2,000 static rules; Netlify has no practical limit.',
  '# Order matters: the first match wins.',
  '',
  '# Articles moved from /articles/<slug>/ to /<category>/<slug>/.',
  ...articles,
  '',
  '# Product variants consolidated onto a single canonical product.',
  ...variants,
  '',
  '# Merged articles and author profiles, and removed URLs (data/redirects-adsense.json).',
  ...merges,
  '',
  '# Routes that used to be Next.js redirects (next.config.mjs), now that the site is a static export.',
  '# The topics index moved from /categories/ (6 Oct 2026); /categories/<slug>/ is unchanged.',
  '/categories /all-topics/ 301',
  '/categories/ /all-topics/ 301',
  '/product/:slug /products/:slug/ 301',
  '/product/:slug/ /products/:slug/ 301',
  '/articles/page/:n /articles/ 301',
  '/articles/page/:n/ /articles/ 301',
  '/categories/:slug/page/:n /categories/:slug/ 301',
  '/categories/:slug/page/:n/ /categories/:slug/ 301',
  '',
  '# Images are in Cloudflare R2 (scripts/r2-media.mjs). The build rewrites HTML to point there; these forward the',
  '# paths that stay in the React flight data, and any old link. Keep in step with PREFIXES in r2-media.mjs.',
  ...(process.env.NETLIFY === 'true' ? [] : MEDIA_PREFIXES).map((prefix) => `/${prefix}/* ${MEDIA_URL}/${prefix}/:splat 301`),
  '',
].join('\n');

// Replaces the add_header lines the nginx vhost used to set. Without these the
// site loses its security headers entirely on a static host.
const headers = `# Generated by scripts/gen-redirects.mjs — do not edit by hand.

/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Strict-Transport-Security: max-age=31536000
  Content-Security-Policy: object-src 'none'; base-uri 'self'; frame-ancestors 'self'
  Content-Security-Policy-Report-Only: default-src 'self'; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://pagead2.googlesyndication.com https://analytics.ahrefs.com https://*.viglink.com https://*.sovrn.com https://s.skimresources.com https://commerce-js.sovrn.co; style-src 'self' 'unsafe-inline' https://commerce-js.sovrn.co; img-src 'self' data: blob: https:; font-src 'self' data:; connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://analytics.ahrefs.com https://pagead2.googlesyndication.com https://*.viglink.com https://*.sovrn.com https://r.skimresources.com https://t.skimresources.com; frame-src https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://*.viglink.com; object-src 'none'; base-uri 'self'; form-action 'self'

# Build assets carry a content hash in the filename, so they can be cached
# forever — a changed file gets a different name.
/_next/static/*
  Cache-Control: public, max-age=31536000, immutable

/covers/*
  Cache-Control: public, max-age=2592000

/sitemap.xml
  Cache-Control: public, max-age=3600

/search-index.json
  Cache-Control: public, max-age=3600
`;

fs.mkdirSync(PUBLIC_DIR, { recursive: true });
fs.writeFileSync(path.join(PUBLIC_DIR, '_redirects'), redirects);
fs.writeFileSync(path.join(PUBLIC_DIR, '_headers'), headers);

const total = articles.length + variants.length + merges.length;
console.log(`wrote public/_redirects — ${total} rules (${articles.length} article, ${variants.length} variant, ${merges.length} merged)`);
console.log('wrote public/_headers');

if (total > 2000) {
  console.warn(`warning: ${total} rules exceeds Cloudflare Pages' 2,000 static-rule limit.`);
}
