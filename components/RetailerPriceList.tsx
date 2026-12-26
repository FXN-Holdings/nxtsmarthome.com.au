import AffiliateLink from './AffiliateLink';
import type { TopProductRetailer } from '@/lib/products';
import RetailerFavicon from './RetailerFavicon';

/**
 * Compact retailer price list for the product page's right column.
 *
 * Only retailers with a verified price are listed, cheapest first. A stockist
 * we could not price adds a row without adding information here, so those are
 * left to the full "Where to Buy" table further down the page, which still
 * lists every retailer.
 */

export default function RetailerPriceList({
  retailers,
  subId,
  pricesCheckedAt,
}: {
  retailers: TopProductRetailer[];
  subId: string;
  pricesCheckedAt?: string;
}) {
  if (!retailers?.length) return null;

  const ordered = retailers
    .filter((r) => typeof r.priceAud === 'number' && r.priceAud > 0)
    .sort((a, b) => (a.priceAud || 0) - (b.priceAud || 0));

  if (!ordered.length) return null;

  const updated = pricesCheckedAt
    ? new Date(pricesCheckedAt).toLocaleString('en-AU', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      })
    : null;

  return (
    <div>
      <ul className="space-y-1.5">
        {ordered.map((retailer, idx) => (
          <li
            key={`${retailer.name}-${idx}`}
            className="flex items-center gap-2.5 rounded-lg bg-[#f5f6f8] px-2.5 py-2 dark:bg-slate-900/60"
          >
            <RetailerFavicon name={retailer.name} size={28} />

            {/* Name over price: the column is too narrow for both on one line. */}
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs text-[#55555a] dark:text-slate-300">{retailer.name}</span>
              <span className="block text-sm font-bold tabular-nums text-[#1d252c] dark:text-white">
                ${retailer.priceAud!.toLocaleString('en-AU', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
            </span>

            <AffiliateLink
              href={retailer.url}
              subId={subId}
              className="inline-flex min-h-11 shrink-0 items-center rounded-md bg-primary-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-primary-700 dark:bg-primary-600 dark:hover:bg-primary-500"
            >
              View
            </AffiliateLink>
          </li>
        ))}
      </ul>

      {updated ? (
        <p className="mt-2.5 text-[0.6875rem] text-[#8a8a8f] dark:text-slate-400">
          Latest check {updated}. Prices can change. Confirm at checkout.
        </p>
      ) : (
        <p className="mt-2.5 text-[0.6875rem] text-[#8a8a8f] dark:text-slate-400">
          Confirm prices at checkout.
        </p>
      )}
    </div>
  );
}
