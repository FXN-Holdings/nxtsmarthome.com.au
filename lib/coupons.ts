/**
 * Discount codes and store offers from Takedeals.
 *
 * data/snapshot/coupons.json is generated daily by scripts/sync-takedeals-coupons.mjs (never hand-edit): AU-only,
 * matched to a retailer in merchants.json or a brand in the catalogue. Dates are checked again here, because a page
 * built yesterday must not show a code that ended overnight. Nothing here invents a code or a discount: an empty
 * list renders nothing.
 */
import bundled from '@/data/snapshot/coupons.json';
import { readDataJson } from './live-data';

export interface Coupon {
  id: string;
  merchant: string;
  merchantDomain: string;
  /** Site retailer name (merchants.json) when the store is one we link to. */
  retailer: string | null;
  /** Catalogue brand when the store is the brand's own shop. */
  brand: string | null;
  title: string;
  description: string | null;
  conditions: string | null;
  code: string | null;
  verified: boolean;
  startsAt: string | null;
  endsAt: string | null;
  trackingUrl: string;
  updatedAt: string | null;
}

type CouponFile = { generatedAt: string; coupons: Coupon[] };
// Read at runtime (data/live/coupons.json, published daily without a deploy); the build's copy is the fallback.
const couponFile = (): CouponFile => readDataJson<CouponFile>('coupons.json', bundled as CouponFile);

export const couponsCheckedAt = (): string => couponFile().generatedAt;

function current(now = Date.now()): Coupon[] {
  return (couponFile().coupons || []).filter(
    (c) => !/amazon|ebay|walmart/i.test(c.merchantDomain + ' ' + c.merchant) && (!c.endsAt || Date.parse(c.endsAt) > now) && (!c.startsAt || Date.parse(c.startsAt) <= now),
  );
}

export function allCoupons(): Coupon[] {
  return current();
}

/**
 * /smart-home-deals/ stays noindex and out of the sitemap until it holds this many codes: a deals page with a handful
 * of entries is thin affiliate content (CLAUDE.md rule 3). Change deliberately.
 */
const MIN_CODES_TO_INDEX = 15;
export const indexDeals = (): boolean => current().filter((c) => c.code).length >= MIN_CODES_TO_INDEX;

const norm = (s: string | null | undefined) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '');

/**
 * Codes for a product: those at retailers in its "where to buy" list, then those at the brand's own store.
 * Codes only — a no-code "sale" line next to a price adds noise, so those stay on /smart-home-deals/.
 */
export function codesForProduct(retailerNames: string[], brand?: string | null, limit = 3): Coupon[] {
  const names = new Set(retailerNames.map(norm));
  const b = norm(brand);
  const list = current().filter((c) => c.code && ((c.retailer && names.has(norm(c.retailer))) || (b && norm(c.brand) === b)));
  // One code per store: BIG W lists six "$X off your next order" codes, which says the same thing six times.
  const perStore = new Map<string, Coupon>();
  for (const c of list) if (!perStore.has(c.merchantDomain)) perStore.set(c.merchantDomain, c);
  return [...perStore.values()].slice(0, limit);
}

export function formatEnds(iso: string | null): string | null {
  if (!iso) return null;
  return new Date(iso).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Australia/Sydney' });
}
