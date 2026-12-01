#!/usr/bin/env node
/**
 * Weekly refresh of retailer prices and offers in public/data/products.json, from DataForSEO (Merchant API, Google
 * Shopping Sellers, Australia). Ported from bestlooking.skin's script of the same name. scripts/weekly-prices.sh wraps
 * this for cronmanager. The site is a static export, so prices only reach visitors after a commit and push
 * (Cloudflare Pages rebuilds).
 *
 * Each product is priced by its own `googleProductId` (229 of 252 have one): the endpoint returns the sellers of
 * exactly that product, so there is no title matching and no "starter kit priced as a single bulb" risk (see
 * fetch-retailer-prices.mjs for that problem with keyword search). About $0.001 a product on the Standard queue.
 *
 *   node scripts/refresh-prices-dataforseo.mjs                       PLAN only: no network, no cost
 *   node scripts/refresh-prices-dataforseo.mjs --limit=3 --run       small test, about $0.003
 *   node scripts/refresh-prices-dataforseo.mjs --run --add-offers    every product; also add retailers not listed yet
 *   node scripts/refresh-prices-dataforseo.mjs --run --dry-write     everything except writing products.json
 *   node scripts/refresh-prices-dataforseo.mjs --run --priority      faster queue, twice the price
 *
 * Options: --max-cost=USD (default 1; refuses to post above it), --category=<categorySlug>, --limit=N.
 * Nothing is spent without --run.
 *
 * What it writes, per retailer entry it can match (by name) or add:
 *   priceAud, availability: 'in_stock', checkedAt, and one point in `history` ({ d: Sydney day, p }), which
 *   components/PriceHistory.tsx charts. A same-day re-run replaces that day's point; history keeps 104 points.
 * Per product: priceAud (lowest priced retailer) and pricesCheckedAt, only when at least one price was accepted.
 *
 * Merge, never replace: retailers the endpoint did not return are left as they were, so coverage never goes
 * backwards. An existing deep link is never changed; a search-page link (no deepLink) is upgraded to the real
 * product URL. With --add-offers a retailer not yet on the product is appended as a secondary (primary: false).
 *
 * Quality rules (the same as fetch-retailer-prices.mjs, and CLAUDE.md rule 4): an allowlist of Australian retailers
 * and AU brand stores, matched by domain; parallel importers, dropshippers and second-hand resellers are not on it.
 * Used, refurbished and damaged listings, multi-packs (unless the product itself is one) and trade-account
 * storefronts are dropped; a price more than 2.5x or under 0.35x the median of four or
 * more is dropped; one price per retailer (the cheapest). A change to an existing price of more than 2.5x or under
 * 0.4x is held for review, not written; so is a new retailer outside 0.5x-2x of the seller median. Every run writes a report to scratch/price-refresh-<date>.json and a backup
 * of products.json to scratch/products.before-<date>.json.
 *
 * Env (.env.local, git-ignored): DATAFORSEO_LOGIN, DATAFORSEO_PASSWORD.
 */

import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const PRODUCTS = join(ROOT, 'public', 'data', 'products.json');
const SCRATCH = join(ROOT, 'scratch');

const EP = 'https://api.dataforseo.com/v3/merchant/google/sellers';
const LOCATION_CODE = 2036; // Australia: prices in AUD
const LANGUAGE_CODE = 'en';
const BATCH = 100; // tasks per task_post request (API limit)
const CONCURRENCY = 8;
const POLL_MS = 10_000;
const POLL_MAX_MIN = 50;
const MIN_PRICE = 5;
const HOLD_RATIO = [0.4, 2.5];
const ADD_BAND = [0.5, 2]; // a new retailer must sit within this band of the product's seller median (3+ sellers)
const HISTORY_MAX = 104;
const ITEM_PRICE = { standard: 0.001, priority: 0.002 };

const args = process.argv.slice(2);
const flag = (name, d = null) => {
  const hit = args.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : d;
};
const RUN = args.includes('--run');
const PRIORITY = args.includes('--priority');
const ADD_OFFERS = args.includes('--add-offers');
const DRY_WRITE = args.includes('--dry-write');
const MAX_COST = Number(flag('max-cost', 1));
const LIMIT = flag('limit') ? Number(flag('limit')) : null;
const CATEGORY = flag('category');

const envFile = join(ROOT, '.env.local');
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && m[2] && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^"(.*)"$/, '$1');
  }
}

/* ---- retailers: only these domains are accepted. Names match the ones already in products.json. -------- */

const RETAILERS = [
  { name: 'Amazon AU', domains: ['amazon.com.au'] },
  { name: 'eBay AU', domains: ['ebay.com.au'] },
  { name: 'JB Hi-Fi', domains: ['jbhifi.com.au'] },
  { name: 'The Good Guys', domains: ['thegoodguys.com.au'] },
  { name: 'Harvey Norman', domains: ['harveynorman.com.au'] },
  { name: 'Officeworks', domains: ['officeworks.com.au'] },
  { name: 'Bunnings', domains: ['bunnings.com.au'] },
  { name: 'Bing Lee', domains: ['binglee.com.au'] },
  { name: 'Kogan AU', domains: ['kogan.com'] },
  { name: 'Scorptec', domains: ['scorptec.com.au'] },
  { name: 'Mwave', domains: ['mwave.com.au'] },
  { name: 'Woolworths', domains: ['woolworths.com.au'] },
  { name: 'BIG W', domains: ['bigw.com.au'] },
  { name: 'Kmart', domains: ['kmart.com.au'] },
  { name: 'Target AU', domains: ['target.com.au'] },
  { name: 'Costco AU', domains: ['costco.com.au'] },
  { name: 'Dick Smith', domains: ['dicksmith.com.au'] },
  { name: 'Videopro', domains: ['videopro.com.au'] },
  { name: 'Jaycar', domains: ['jaycar.com.au'] },
  { name: 'Beacon Lighting', domains: ['beaconlighting.com.au'] },
  { name: 'Domayne', domains: ['domayne.com.au'] },
  { name: 'Joyce Mayne', domains: ['joycemayne.com.au'] },
  { name: 'Appliances Online', domains: ['appliancesonline.com.au'] },
  { name: 'Mobileciti', domains: ['mobileciti.com.au'] },
  { name: 'Oz Smart Things', domains: ['ozsmartthings.com.au'] },
  { name: 'EB Games AU', domains: ['ebgames.com.au'] },
  { name: 'Telstra', domains: ['telstra.com.au'] },
  { name: 'Umart', domains: ['umart.com.au'] },
  { name: 'Centre Com', domains: ['centrecom.com.au'] },
  { name: 'PLE Computers', domains: ['ple.com.au'] },
  { name: 'Wireless 1', domains: ['wireless1.com.au'] },
  // AU brand stores. Global domains are accepted only with an Australian path or subdomain (see auOnly).
  { name: 'Apple AU', domains: ['apple.com'], auOnly: true },
  { name: 'Sonos AU', domains: ['sonos.com'], auOnly: true },
  { name: 'Ring AU', domains: ['ring.com'], auOnly: true },
  { name: 'eufy AU', domains: ['eufy.com'], auOnly: true },
  { name: 'Aqara AU', domains: ['aqara.com', 'aqara.com.au'], auOnly: true },
  { name: 'LIFX AU', domains: ['lifx.com', 'lifx.com.au'], auOnly: true },
  { name: 'Nanoleaf AU', domains: ['nanoleaf.me'], auOnly: true },
  { name: 'Reolink AU', domains: ['reolink.com'], auOnly: true },
  { name: 'Dreame AU', domains: ['dreametech.com', 'dreame.com.au'], auOnly: true },
  { name: 'Anker AU', domains: ['anker.com', 'ankersolix.com', 'anker.com.au'], auOnly: true },
];
const BY_DOMAIN = new Map();
for (const r of RETAILERS) for (const d of r.domains) BY_DOMAIN.set(d, r);

/** Registrable domain: "www.jbhifi.com.au" -> "jbhifi.com.au", "au.eufy.com" -> "eufy.com". */
function baseDomain(host) {
  const parts = String(host || '').toLowerCase().replace(/^www\./, '').split('.').filter(Boolean);
  const n = /^(com|net|org|edu|gov)\.au$/.test(parts.slice(-2).join('.')) ? 3 : 2;
  return parts.slice(-n).join('.');
}
/** A global brand store only counts when the listing is its Australian store. */
function isAuStore(url, host) {
  if (/\.au$/.test(host)) return true;
  if (/^au\./.test(host)) return true;
  try {
    return /^\/(en-)?au(\/|$)/i.test(new URL(url).pathname);
  } catch {
    return false;
  }
}

const CONDITION_BAD = /refurb|renewed|restored|pre-?owned|\bused\b|open box|for parts|grade [abc]\b|second.?hand/i;
/** Multi-packs share a Google product id with the single unit; a 2-pack price beside a single camera is wrong. */
const MULTI_PACK = /\b([2-9]|\d{2,}|two|three|four|twin|double|triple)[\s-]*(pack|pk|piece|pcs)\b|\bpack[\s-]*of[\s-]*([2-9]|\d{2,})\b|\bx\s?[2-9]\b|\b[2-9]\s?x\b|\bbundle\b|\bcombo\b/i;
const DAMAGED = /\b(missing|cracked|damaged|broken|faulty|salvage|as-?is|parts only|demo unit|ex-?display)\b/i;

const norm = (s) =>
  String(s || '')
    .toLowerCase()
    .replace(/\s+au$/, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
const round2 = (n) => Math.round(n * 100) / 100;
const sydneyDay = (d) => d.toLocaleDateString('en-CA', { timeZone: 'Australia/Sydney' });

/* ---- plan ----------------------------------------------------------------------------------------------- */

const products = JSON.parse(readFileSync(PRODUCTS, 'utf8'));
let todo = products.filter((p) => p.googleProductId);
const noId = products.length - todo.length;
if (CATEGORY) todo = todo.filter((p) => p.categorySlug === CATEGORY);
if (LIMIT) todo = todo.slice(0, LIMIT);
const unit = PRIORITY ? ITEM_PRICE.priority : ITEM_PRICE.standard;
const estimate = todo.length * unit;

console.log(`Plan: ${todo.length} products with a Google product id (${noId} have none and are skipped), ${PRIORITY ? 'Priority' : 'Standard'} queue, Australia`);
console.log(`Estimated cost: $${estimate.toFixed(3)} USD  (${todo.length} x $${unit})   cap: $${MAX_COST.toFixed(2)}   add new retailers: ${ADD_OFFERS ? 'yes' : 'no'}`);
if (!RUN) {
  console.log('\nPlan only. Nothing was sent and nothing was spent. Add --run to post the queries.');
  process.exit(0);
}
if (estimate > MAX_COST) {
  console.error(`Refusing: the estimate $${estimate.toFixed(2)} is above --max-cost $${MAX_COST.toFixed(2)}.`);
  process.exit(1);
}
const { DATAFORSEO_LOGIN: LOGIN, DATAFORSEO_PASSWORD: PASSWORD } = process.env;
if (!LOGIN || !PASSWORD) {
  console.error('DATAFORSEO_LOGIN / DATAFORSEO_PASSWORD are not set in .env.local.');
  process.exit(1);
}
const authHeader = () => {
  const pw = PASSWORD.trim();
  if (/^[A-Za-z0-9+/=]+$/.test(pw) && pw.length > 16) {
    try {
      const [l, ...rest] = Buffer.from(pw, 'base64').toString('utf8').split(':');
      if (rest.length && l.includes('@')) return `Basic ${pw}`; // already base64 "login:password"
    } catch {
      /* not base64 */
    }
  }
  return `Basic ${Buffer.from(`${LOGIN}:${pw}`).toString('base64')}`;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---- seller filtering ----------------------------------------------------------------------------------- */

function usableSellers(result, productName) {
  const kept = [];
  for (const s of result?.items ?? []) {
    const price = typeof s.base_price === 'number' ? s.base_price : typeof s.price === 'number' ? s.price : null;
    if (price === null || price < MIN_PRICE) continue;
    if (s.currency && s.currency !== 'AUD') continue;
    const text = `${s.title ?? ''} ${s.seller_name ?? ''}`;
    if (CONDITION_BAD.test(String(s.product_condition ?? '')) || CONDITION_BAD.test(text) || DAMAGED.test(text)) continue;
    const url = String(s.url ?? '');
    if (!/^https?:\/\//i.test(url)) continue;
    const listing = `${s.title ?? ''} ${decodeURIComponent(url.split('?')[0]).replace(/[-_/]+/g, ' ')}`;
    if (MULTI_PACK.test(listing) && !MULTI_PACK.test(productName)) continue;
    let host = String(s.domain ?? '');
    try {
      host = host || new URL(url).hostname;
    } catch {
      continue;
    }
    host = host.toLowerCase().replace(/^www\./, '');
    if (/^trade\./.test(host)) continue; // trade-account storefronts (Bunnings Trade) are not public prices
    const retailer = BY_DOMAIN.get(baseDomain(host));
    if (!retailer) continue; // outside the allowlist
    if (retailer.auOnly && !isAuStore(url, host)) continue;
    kept.push({ name: retailer.name, price, url });
  }
  let out = kept;
  if (out.length >= 4) {
    const sorted = out.map((o) => o.price).sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)];
    if (median) out = out.filter((o) => o.price <= median * 2.5 && o.price >= median * 0.35);
  }
  const best = new Map();
  for (const o of out.sort((a, b) => a.price - b.price)) if (!best.has(o.name)) best.set(o.name, o);
  const sellers = [...best.values()];
  const sorted = sellers.map((o) => o.price).sort((a, b) => a - b);
  sellers.median = sorted.length >= 3 ? sorted[Math.floor(sorted.length / 2)] : null;
  return sellers;
}

/* ---- post, collect -------------------------------------------------------------------------------------- */

const byTag = new Map(); // slug -> { id } | { error } | { result }
let cost = 0;
for (let i = 0; i < todo.length; i += BATCH) {
  const batch = todo.slice(i, i + BATCH);
  let res = null;
  for (let attempt = 1; attempt <= 4 && !res; attempt++) {
    try {
      const r = await fetch(`${EP}/task_post`, {
        method: 'POST',
        headers: { Authorization: authHeader(), 'Content-Type': 'application/json' },
        body: JSON.stringify(
          batch.map((p) => ({ product_id: String(p.googleProductId), location_code: LOCATION_CODE, language_code: LANGUAGE_CODE, tag: p.slug, priority: PRIORITY ? 2 : 1 })),
        ),
        signal: AbortSignal.timeout(180_000),
      });
      if (r.ok) res = r;
      else console.log(`   task_post HTTP ${r.status}, retry ${attempt}/4`);
    } catch (e) {
      console.log(`   task_post ${e.name ?? e.message}, retry ${attempt}/4`);
    }
    if (!res) await sleep(5000 * attempt);
  }
  if (!res) throw new Error('task_post failed after 4 attempts');
  const json = await res.json();
  if (json.status_code !== 20000) throw new Error(`task_post failed: ${json.status_code} ${json.status_message}`);
  for (const t of json.tasks ?? []) {
    byTag.set(t.data?.tag ?? null, t.status_code === 20100 && t.id ? { id: t.id } : { error: `${t.status_code}: ${t.status_message}` });
    cost += Number(t.cost) || 0;
  }
  console.log(`Posted ${Math.min(i + BATCH, todo.length)}/${todo.length}; cost so far $${cost.toFixed(4)}`);
}

const deadline = Date.now() + POLL_MAX_MIN * 60_000;
const pending = [...byTag.entries()].filter(([, v]) => v.id);
let next = 0;
let collected = 0;
await Promise.all(
  Array.from({ length: Math.min(CONCURRENCY, pending.length) }, async () => {
    while (next < pending.length) {
      const [tag, v] = pending[next++];
      for (;;) {
        try {
          const r = await fetch(`${EP}/task_get/advanced/${v.id}`, { headers: { Authorization: authHeader() }, signal: AbortSignal.timeout(90_000) });
          const text = await r.text();
          if (r.ok && text.trim().startsWith('{')) {
            const t = JSON.parse(text).tasks?.[0];
            if (t?.status_code === 20000) {
              byTag.set(tag, { result: t.result?.[0] ?? null });
              break;
            }
            if (t && t.status_code !== 40602 && t.status_code !== 40601) {
              byTag.set(tag, { error: `${t.status_code}: ${t.status_message}` });
              break;
            }
          }
        } catch {
          /* transient: retry until the deadline */
        }
        if (Date.now() > deadline) {
          byTag.set(tag, { error: 'timed out' });
          break;
        }
        await sleep(POLL_MS);
      }
      if (++collected % 20 === 0 || collected === pending.length) console.log(`Collected ${collected}/${pending.length}`);
    }
  }),
);

/* ---- apply: merge, never replace ------------------------------------------------------------------------ */

const nowDate = new Date();
const now = nowDate.toISOString();
const today = sydneyDay(nowDate);

function addHistory(r, price) {
  const h = (r.history ??= []);
  const i = h.findIndex((x) => x.d === today);
  if (i >= 0) h[i] = { d: today, p: price };
  else h.push({ d: today, p: price });
  h.sort((a, b) => a.d.localeCompare(b.d));
  if (h.length > HISTORY_MAX) h.splice(0, h.length - HISTORY_MAX);
}

const stats = { refreshed: 0, unchanged: 0, held: 0, added: 0, linksUpgraded: 0, noData: 0, errors: 0 };
const report = [];
const raw = {};
for (const product of products) {
  const got = byTag.get(product.slug);
  if (!got) continue;
  if (got.error) {
    stats.errors++;
    report.push({ slug: product.slug, error: got.error });
    continue;
  }
  raw[product.slug] = (got.result?.items ?? []).map(({ seller_name, domain, title, base_price, price, currency, product_condition, url }) => ({ seller_name, domain, title, base_price, price, currency, product_condition, url }));
  if (got.result?.items?.[0] && !raw._itemKeys) raw._itemKeys = Object.keys(got.result.items[0]);
  const sellers = usableSellers(got.result, product.name);
  if (!sellers.length) {
    stats.noData++;
    report.push({ slug: product.slug, noUsableSellers: (got.result?.items ?? []).length });
    continue;
  }
  const entry = { slug: product.slug, refreshed: [], held: [], added: [] };
  product.retailers ??= [];
  let accepted = 0;
  for (const s of sellers) {
    const price = round2(s.price);
    const existing = product.retailers.find((r) => norm(r.name) === norm(s.name));
    if (existing) {
      const ratio = existing.priceAud ? price / existing.priceAud : 1;
      if (ratio < HOLD_RATIO[0] || ratio > HOLD_RATIO[1]) {
        stats.held++;
        entry.held.push(`${s.name}: $${existing.priceAud} -> $${price}`);
        continue;
      }
      if (existing.priceAud === price) stats.unchanged++;
      else stats.refreshed++;
      entry.refreshed.push(`${s.name}: $${existing.priceAud ?? '-'} -> $${price}`);
      existing.priceAud = price;
      if (!existing.deepLink || !/^https?:\/\//i.test(String(existing.url ?? ''))) {
        existing.url = s.url;
        existing.deepLink = true;
        stats.linksUpgraded++;
      }
      existing.availability = 'in_stock';
      existing.checkedAt = now;
      addHistory(existing, price);
      accepted++;
    } else if (ADD_OFFERS && sellers.median && (price < sellers.median * ADD_BAND[0] || price > sellers.median * ADD_BAND[1])) {
      stats.held++;
      entry.held.push(`${s.name} (new): $${price}, seller median $${sellers.median}`);
    } else if (ADD_OFFERS) {
      const r = { name: s.name, url: s.url, primary: false, deepLink: true, priceAud: price, availability: 'in_stock', checkedAt: now };
      addHistory(r, price);
      product.retailers.push(r);
      stats.added++;
      entry.added.push(`${s.name}: $${price}`);
      accepted++;
    }
  }
  if (accepted) {
    const priced = product.retailers.filter((r) => typeof r.priceAud === 'number' && r.availability !== 'out_of_stock');
    if (priced.length) product.priceAud = Math.min(...priced.map((r) => r.priceAud));
    product.currency ??= 'AUD';
    product.pricesCheckedAt = now;
  }
  report.push(entry);
}

console.log(`\nPrices refreshed: ${stats.refreshed}, unchanged: ${stats.unchanged}, retailers added: ${stats.added}, held for review: ${stats.held}, search links upgraded to product links: ${stats.linksUpgraded}`);
console.log(`Products with no usable seller data: ${stats.noData}, errors: ${stats.errors}`);
console.log(`DataForSEO cost reported: $${cost.toFixed(4)}`);
mkdirSync(SCRATCH, { recursive: true });
writeFileSync(join(SCRATCH, `price-refresh-${today}.json`), `${JSON.stringify({ at: now, cost, stats, report, raw }, null, 2)}\n`);

if (DRY_WRITE) {
  console.log(`--dry-write: products.json was not written. Report: scratch/price-refresh-${today}.json`);
} else {
  copyFileSync(PRODUCTS, join(SCRATCH, `products.before-${today}.json`));
  const tmp = `${PRODUCTS}.tmp`;
  writeFileSync(tmp, `${JSON.stringify(products, null, 2)}\n`);
  renameSync(tmp, PRODUCTS);
  console.log('Wrote public/data/products.json. Review with git diff, then commit and push to deploy.');
}
