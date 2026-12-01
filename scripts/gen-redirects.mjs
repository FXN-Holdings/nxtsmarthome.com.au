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
import { loadMerges } from '../lib/merged-articles.mjs';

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

const MEDIA_URL = process.env.MEDIA_URL || 'https://media.nxtsmarthome.com.au';
const MEDIA_PREFIXES = ['media/uploads', 'uploads', 'covers', 'images', 'heroes'];
const VARIANTS_FILE = path.join(ROOT, 'content', 'product-variant-redirects.txt');

function articleRedirects() {
  const dir = path.join(ROOT, 'content', 'articles');
  const lines = [];

  for (const file of fs.readdirSync(dir).filter((f) => /\.mdx?$/.test(f))) {
    const { data } = matter(fs.readFileSync(path.join(dir, file), 'utf8'));
    if (data.draft || (data._status && data._status !== 'published')) continue;

    const slug = file.replace(/\.mdx?$/, '');
    const category = CATEGORY_SLUG[data.category] ?? data.categories?.[0]?.slug;
    if (!category) continue;

    // Both forms: the site sets trailingSlash, but indexed links exist without.
    lines.push(`/articles/${slug} /${category}/${slug}/ 301`);
    lines.push(`/articles/${slug}/ /${category}/${slug}/ 301`);
  }

  return lines;
}

/** `<old-path> <new-path>` per line; blank lines and # comments ignored. */
function variantRedirects() {
  if (!fs.existsSync(VARIANTS_FILE)) return [];

  return fs
    .readFileSync(VARIANTS_FILE, 'utf8')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))
    .flatMap((line) => {
      const [from, to] = line.split(/\s+/);
      if (!from || !to) return [];
      return [`${from.replace(/\/$/, '')} ${to} 301`, `${from.replace(/\/$/, '')}/ ${to} 301`];
    });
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
  ...MEDIA_PREFIXES.map((prefix) => `/${prefix}/* ${MEDIA_URL}/${prefix}/:splat 301`),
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
