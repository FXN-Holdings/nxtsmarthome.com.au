#!/usr/bin/env node
/**
 * Quarterly review of buying guides, comparisons and roundups.
 *
 * Product availability goes stale fast in this niche, so every article that
 * recommends products to buy is re-checked every REVIEW_DAYS days. This script
 * lists what is due and flags what has gone stale; a person reads the flags,
 * fixes the article, and then marks it reviewed.
 *
 *   node scripts/review-guides.mjs                  # due list + flags for due guides
 *   node scripts/review-guides.mjs --all            # flags for every guide
 *   node scripts/review-guides.mjs <slug>           # flags for one guide
 *   node scripts/review-guides.mjs --json           # machine-readable
 *   node scripts/review-guides.mjs --mark <slug> [--date YYYY-MM-DD]
 *
 * --mark sets `lastReviewed` (the date the checklist was done) and
 * `dateModified` (what readers see as "Updated …" and what schema.org gets).
 * Only mark a guide after the checklist below has been done by hand; a date
 * bump without a review is exactly the "fresh-looking stale article" problem
 * this exists to prevent.
 *
 * Review checklist (per guide):
 *   1. Every flagged product: replace, remove, or confirm it is still sold in AU.
 *   2. Every dollar figure in the text: still right, or reword as a range /
 *      "check the current price" (prices are shown live in the buy buttons).
 *   3. Picks still the right picks? New models launched since the last review?
 *   4. Years in titles and headings current.
 *   5. No [VERIFY] left (the editorial guard 404s the page otherwise).
 *
 * Read-only except for --mark, which edits only those two front-matter lines.
 */
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ARTICLES = path.join(ROOT, 'content/articles');
const CURATED = path.join(ROOT, 'content/products');
const REVIEW_DAYS = 90;
const TYPES = new Set(['buying-guide', 'product-comparison', 'product-roundup']);
/** An offer's price is "stale" if its last check is older than this. */
const OFFER_STALE_DAYS = 14;

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const opt = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};

const today = new Date();
const isoDay = (d) => d.toISOString().slice(0, 10);
const daysSince = (s) => (s ? Math.floor((today - new Date(s)) / 86400000) : Infinity);

function loadGuides() {
  return fs
    .readdirSync(ARTICLES)
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const file = path.join(ARTICLES, f);
      const raw = fs.readFileSync(file, 'utf8');
      const { data, content } = matter(raw);
      return { file, raw, data, body: content, slug: data.slug || f.replace(/\.md$/, '') };
    })
    .filter((g) => TYPES.has(g.data.postType));
}

function loadCatalogue() {
  const products = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/snapshot/products.json'), 'utf8'));
  const offers = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/snapshot/offers.json'), 'utf8'));
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const offersByProduct = new Map();
  for (const o of offers) {
    if (!offersByProduct.has(o.product)) offersByProduct.set(o.product, []);
    offersByProduct.get(o.product).push(o);
  }
  const curated = new Set(
    fs.existsSync(CURATED) ? fs.readdirSync(CURATED).filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3)) : [],
  );
  return { bySlug, offersByProduct, curated };
}

function productSlugs(g) {
  const slugs = new Set();
  for (const m of g.body.matchAll(/::product:([a-z0-9-]+)::/g)) slugs.add(m[1]);
  for (const s of g.data.compare?.products ?? []) slugs.add(typeof s === 'string' ? s : s?.slug);
  slugs.delete(undefined);
  return [...slugs];
}

function checkProduct(slug, cat) {
  const p = cat.bySlug.get(slug);
  if (!p) return cat.curated.has(slug) ? [] : [`${slug}: not in the catalogue (box will not render)`];
  const issues = [];
  if (p.active === false) issues.push(`${slug}: inactive in AtroPIM`);
  const offers = (cat.offersByProduct.get(p.id) ?? []).filter((o) => o.active !== false);
  if (!offers.length) return [...issues, `${slug}: no active retailer offer (no buy button)`];
  const priced = offers.filter((o) => typeof o.priceAud === 'number');
  const inStock = offers.filter((o) => (o.sourceData?.availability ?? 'in_stock') === 'in_stock');
  if (!priced.length) issues.push(`${slug}: ${offers.length} offer(s), none with a current price`);
  if (!inStock.length) issues.push(`${slug}: every offer reports out of stock / backordered`);
  const checked = offers.map((o) => o.sourceData?.checkedAt).filter(Boolean).sort().at(-1);
  if (priced.length && daysSince(checked) > OFFER_STALE_DAYS)
    issues.push(`${slug}: newest price check ${checked ? checked.slice(0, 10) : 'never'}`);
  return issues;
}

function textFlags(g) {
  const flags = [];
  const year = today.getFullYear();
  const oldYear = new RegExp(`\\b(20[12]\\d)\\b`, 'g');
  for (const field of ['title', 'seoTitle', 'seoDescription', 'excerpt']) {
    const v = String(g.data[field] ?? '');
    for (const m of v.matchAll(oldYear)) if (Number(m[1]) < year) flags.push(`${field} says ${m[1]}`);
  }
  const lines = g.body.split('\n');
  lines.forEach((line, i) => {
    if (/^#{1,4}\s/.test(line)) for (const m of line.matchAll(oldYear)) if (Number(m[1]) < year) flags.push(`heading L${i + 1} says ${m[1]}: ${line.trim().slice(0, 70)}`);
  });
  const prices = [];
  const scan = (text, where) => {
    for (const m of text.matchAll(/(?:A?\$|AUD\s?)\d[\d,]*(?:\.\d\d)?/g)) prices.push(`${where}: ${m[0]}`);
  };
  lines.forEach((line, i) => scan(line, `L${i + 1}`));
  scan(String(g.data.keyTakeaways ?? ''), 'keyTakeaways');
  for (const row of g.data.compare?.rows ?? []) scan((row.values ?? []).join(' | '), `compare "${row.label}"`);
  (g.data.faq ?? []).forEach((f, i) => scan(`${f.q ?? f.question ?? ''} ${f.a ?? f.answer ?? ''}`, `faq ${i + 1}`));
  if (/\[VERIFY\]/.test(g.raw)) flags.push('contains [VERIFY]');
  return { flags, prices };
}

function review(g, cat) {
  const last = g.data.lastReviewed ? String(g.data.lastReviewed).slice(0, 10) : undefined;
  const age = daysSince(last);
  const slugs = productSlugs(g);
  const productIssues = slugs.flatMap((s) => checkProduct(s, cat));
  const { flags, prices } = textFlags(g);
  return {
    slug: g.slug,
    type: g.data.postType,
    title: g.data.title,
    lastReviewed: last ?? null,
    dueInDays: last ? REVIEW_DAYS - age : 0,
    due: age >= REVIEW_DAYS,
    products: slugs.length,
    productIssues,
    textFlags: flags,
    prices,
  };
}

/** Edit only the two date lines, so the rest of the file stays byte-identical. */
function mark(slug, date) {
  const g = loadGuides().find((x) => x.slug === slug);
  if (!g) throw new Error(`No buying guide / comparison / roundup with slug "${slug}"`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`--date must be YYYY-MM-DD, got "${date}"`);
  const end = g.raw.indexOf('\n---', 4);
  let fm = g.raw.slice(0, end);
  const rest = g.raw.slice(end);
  const stamp = `'${date}T00:00:00.000Z'`;
  const set = (key, value) => {
    const re = new RegExp(`^${key}:.*$`, 'm');
    if (re.test(fm)) fm = fm.replace(re, `${key}: ${value}`);
    else fm = fm.replace(/^postType:.*$/m, (l) => `${l}\n${key}: ${value}`);
  };
  set('dateModified', stamp);
  set('lastReviewed', `'${date}'`);
  fs.writeFileSync(g.file, fm + rest);
  console.log(`${slug}: lastReviewed ${date}, dateModified ${stamp}`);
}

if (flag('--mark')) {
  mark(opt('--mark'), opt('--date') ?? isoDay(today));
  process.exit(0);
}

const cat = loadCatalogue();
const only = args.find((a) => !a.startsWith('--'));
const results = loadGuides()
  .map((g) => review(g, cat))
  .filter((r) => !only || r.slug === only)
  .sort((a, b) => a.dueInDays - b.dueInDays || a.slug.localeCompare(b.slug));

if (only && !results.length) {
  console.error(`No buying guide / comparison / roundup with slug "${only}"`);
  process.exit(1);
}
if (flag('--json')) {
  console.log(JSON.stringify(results, null, 2));
  process.exit(0);
}

const due = results.filter((r) => r.due);
console.log(`${results.length} guides, ${due.length} due for review (every ${REVIEW_DAYS} days)\n`);
for (const r of results) {
  const when = r.lastReviewed ? `reviewed ${r.lastReviewed}` : 'never reviewed';
  const status = r.due ? 'DUE' : `in ${r.dueInDays}d`;
  const n = r.productIssues.length + r.textFlags.length;
  console.log(`${status.padEnd(7)} ${r.slug.padEnd(52)} ${when.padEnd(20)} ${r.products} products, ${n} flag(s), ${r.prices.length} price mention(s)`);
}
const detail = only || flag('--all') ? results : due;
for (const r of detail) {
  if (!r.productIssues.length && !r.textFlags.length && !r.prices.length) continue;
  console.log(`\n## ${r.slug} (${r.type})`);
  for (const i of r.productIssues) console.log(`  product  ${i}`);
  for (const f of r.textFlags) console.log(`  text     ${f}`);
  for (const p of r.prices) console.log(`  price    ${p}`);
}
if (due.length) console.log(`\nAfter the checklist (see the top of this script): node scripts/review-guides.mjs --mark <slug>`);
