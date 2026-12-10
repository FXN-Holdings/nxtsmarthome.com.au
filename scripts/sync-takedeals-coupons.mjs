#!/usr/bin/env node
/**
 * Takedeals coupons -> data/snapshot/coupons.json (generated; never hand-edit).
 *
 *   node scripts/sync-takedeals-coupons.mjs           fetch, filter, write
 *   node scripts/sync-takedeals-coupons.mjs --dry     fetch, filter, print a summary, write nothing
 *
 * Reads TAKEDEALS_TOKEN (API token, "API connection" page) and TAKEDEALS_NXTSMARTHOME (Source ID, "My Sources")
 * from .env.local or the environment. Never prints either.
 *
 * What is kept, and why (CLAUDE.md rules 3, 5 and 7: honest, AU-only, no invented codes):
 *  - Only Takedeals merchants that are active for Australia AND are either a retailer in data/snapshot/merchants.json
 *    (matched by domain) or the brand of a product in the catalogue (Australian store domain, or the brand's own
 *    domain when the coupon names AU explicitly).
 *  - Only coupons that apply in Australia: the coupon's countries include AU, or are "WW" and the store is Australian
 *    (.au domain or au. subdomain). A "worldwide" code from a global store is usually not valid here, so it is dropped.
 *  - Takedeals' is_active flag is not trusted on its own: it still marks expired codes active. Anything past its
 *    end_time, or not yet started, is dropped here, and again at render time (lib/coupons.ts).
 *  - English text only, no euro/pound amounts, no codes ending in US/UK/CA.
 * The site's display decides what is shown; this file only holds what could be shown.
 *
 * On any API failure the old file is kept and the script exits 1, so the daily price run carries on with yesterday's
 * codes (still filtered by date at render).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'data/snapshot/coupons.json');
const API = 'https://app.takedeals.com/public_api/v1';
const DRY = process.argv.includes('--dry');

function env(name) {
  if (process.env[name]) return process.env[name].trim();
  const file = path.join(ROOT, '.env.local');
  if (!fs.existsSync(file)) return '';
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && m[1] === name) return m[2].replace(/^['"]|['"]$/g, '').trim();
  }
  return '';
}

const TOKEN = env('TAKEDEALS_TOKEN');
const SOURCE = env('TAKEDEALS_NXTSMARTHOME');
if (!TOKEN || !SOURCE) {
  console.error('TAKEDEALS_TOKEN and TAKEDEALS_NXTSMARTHOME must be set in .env.local; nothing written.');
  process.exit(1);
}

async function getAll(endpoint, params) {
  const out = [];
  let url = `${API}/${endpoint}?${new URLSearchParams({ ...params, source_id: SOURCE, limit: '500' })}`;
  for (let page = 0; url && page < 200; page++) {
    const res = await fetch(url, { headers: { Authorization: TOKEN, Accept: 'application/json' } });
    if (!res.ok) throw new Error(`${endpoint}: HTTP ${res.status}`);
    const j = await res.json();
    out.push(...(j.results || []));
    url = j.next || null;
  }
  return out;
}

const host = (u) => {
  if (!u) return '';
  try {
    return new URL(u.includes('//') ? u : `https://${u}`).hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return '';
  }
};
const isAuStore = (h) => /\.au$/.test(h) || /^au\./.test(h);
const sameSite = (a, b) => a && b && (a === b || a.endsWith(`.${b}`) || b.endsWith(`.${a}`));
const slug = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
// Merchant records that share a retailer's or brand's domain but are a different business line.
const p_name = (n) => String(n || '').replace(/\bCPC\b/g, '');
const BRAND_SUFFIX = ['store', 'shop', 'power', 'au', 'hue', 'home'];
const DENY_MERCHANT = /music|referral|circle|reporting/i;

const siteMerchants = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/snapshot/merchants.json'), 'utf8'))
  .filter((m) => m.active !== false && m.website)
  .map((m) => ({ name: m.name, host: host(m.website) }));
const products = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/snapshot/products.json'), 'utf8'));
const brands = [...new Set((Array.isArray(products) ? products : products.docs || []).map((p) => p.brand).filter(Boolean))]
  .map((b) => ({ name: b, key: slug(b) }))
  .filter((b) => b.key.length >= 3);

try {
  const merchants = (await getAll('merchants', { country: 'AU' })).filter(
    (m) => m.status === 'active' && (m.countries || []).includes('AU') && !DENY_MERCHANT.test(m.name),
  );

  // Takedeals merchant -> what it means on this site.
  const picked = [];
  for (const m of merchants) {
    const hosts = [m.domain, ...(m.extra_domains || [])].map(host).filter(Boolean);
    const retailer = siteMerchants.find((s) => hosts.some((h) => sameSite(h, s.host)));
    // The brand's own store: label is the brand, optionally with a store-ish suffix (bluettipower, roborockstore).
    const label = slug((hosts[0] || '').replace(/^(au|www|store|shop)\./, '').split('.')[0]);
    const brand = brands.find((b) => label === b.key || BRAND_SUFFIX.some((x) => label === b.key + x));
    if (!retailer && !brand) continue;
    // A merchant record for another country's store (e.g. "Sensibo US CPC") is not an Australian offer,
    // even when Takedeals lists AU among its countries.
    if (/\b(US|UK|EU|GB|CA|NZ)\b/.test(p_name(m.name)) && !hosts.some(isAuStore)) continue;
    picked.push({ m, hosts, au: hosts.some(isAuStore), retailer: retailer?.name || null, brand: brand?.name || null });
  }

  const now = Date.now();
  const coupons = [];
  const dropped = {};
  const drop = (why) => (dropped[why] = (dropped[why] || 0) + 1);
  for (const p of picked) {
    const list = await getAll('coupons', { is_active: 'true', merchant_id: p.m.uuid });
    for (const c of list) {
      const countries = c.countries || [];
      if (!(countries.includes('AU') || (countries.includes('WW') && p.au))) { drop('not for Australia'); continue; }
      if (c.end_time && Date.parse(c.end_time) <= now) { drop('expired'); continue; }
      if (c.start_time && Date.parse(c.start_time) > now) { drop('not started'); continue; }
      const en = c.translations?.en || {};
      if (c.original_language && c.original_language !== 'en' && !en.description && !en.user_value) { drop('not English'); continue; }
      const title = (en.user_value || c.name || '').trim().replace(/!+$/, '');
      const text = `${title} ${en.description || ''} ${c.special_conditions || ''}`;
      if (!title || /[€£]/.test(text)) { drop('foreign currency or no title'); continue; }
      const code = (c.promocode || '').trim();
      if (code && /(US|UK|CA)$/.test(code)) { drop('code for another country'); continue; }
      if (!c.tracking_url) { drop('no tracking link'); continue; }
      coupons.push({
        id: c.uuid,
        merchant: p.m.name.replace(/\s+(AU|ANZ AU|US)$/i, '').trim(),
        merchantDomain: p.hosts[0],
        retailer: p.retailer,
        brand: p.brand,
        title,
        description: (en.description || '').trim() || null,
        conditions: /^no (special )?conditions/i.test((c.special_conditions || '').trim()) ? null : (c.special_conditions || '').trim() || null,
        code: code || null,
        verified: !!c.is_verified,
        startsAt: c.start_time || null,
        endsAt: c.end_time || null,
        trackingUrl: c.tracking_url,
        updatedAt: c.updated_at || null,
      });
    }
  }
  // Codes first, then soonest-ending, so the most useful line shows when space is short.
  coupons.sort((a, b) => (b.code ? 1 : 0) - (a.code ? 1 : 0) || (Date.parse(a.endsAt || '2100') - Date.parse(b.endsAt || '2100')));

  // Feeds repeat the same no-code sale many times over; keep every code but at most 3 offers without one per store.
  const seen = {};
  const kept = coupons.filter((c) => c.code || (seen[c.merchantDomain] = (seen[c.merchantDomain] || 0) + 1) <= 3);
  coupons.length = 0;
  coupons.push(...kept);
  const out = { generatedAt: new Date().toISOString(), source: 'takedeals', coupons };
  const withCode = coupons.filter((c) => c.code).length;
  console.log(`Takedeals: ${merchants.length} AU merchants, ${picked.length} relevant, ${coupons.length} offers kept (${withCode} with a code).`);
  for (const p of picked) {
    const n = coupons.filter((c) => c.merchantDomain === p.hosts[0]);
    console.log(`  ${p.m.name} (${p.hosts[0]}) -> ${p.retailer ? `retailer ${p.retailer}` : `brand ${p.brand}`}: ${n.length} kept, ${n.filter((c) => c.code).length} codes`);
  }
  console.log('  dropped:', JSON.stringify(dropped));
  if (DRY) process.exit(0);
  const tmp = `${OUT}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, `${JSON.stringify(out, null, 2)}\n`);
  fs.renameSync(tmp, OUT);
  console.log(`Wrote ${path.relative(ROOT, OUT)}.`);
} catch (err) {
  console.error(`Takedeals sync failed (${err.message}); ${fs.existsSync(OUT) ? 'kept the previous coupons.json' : 'no coupons.json written'}.`);
  process.exit(1);
}
