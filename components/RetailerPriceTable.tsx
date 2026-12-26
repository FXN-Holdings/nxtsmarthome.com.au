import AffiliateLink from './AffiliateLink';
import type { TopProductRetailer } from '@/lib/products';
import RetailerFavicon from './RetailerFavicon';

interface Props {
  productName: string;
  retailers: TopProductRetailer[];
  subId: string;
  pricesCheckedAt?: string;
}

export default function RetailerPriceTable({
  productName,
  retailers,
  subId,
  pricesCheckedAt,
}: Props) {
  if (!retailers || retailers.length === 0) return null;

  // A price baked into a static build goes stale the moment a retailer runs a
  // sale, so it is always shown with the date it was checked.
  const checked = pricesCheckedAt
    ? new Date(pricesCheckedAt).toLocaleDateString('en-AU', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : null;

  return (
    <div className="not-prose my-6 overflow-hidden rounded-[8px] border border-slate-200 bg-white shadow-xs dark:border-slate-700 dark:bg-slate-800">
      <div className="border-b border-slate-100 bg-slate-50 px-5 py-4 dark:border-slate-700 dark:bg-slate-800/80">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          Where to Buy {productName} in Australia
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          We may earn a commission when you buy through these links. Confirm prices, stock and delivery at checkout.
          {checked ? ` Latest price check ${checked} — confirm on the retailer's site.` : ''}
        </p>
      </div>

      <div className="divide-y divide-slate-100 dark:divide-slate-700/60">
        {retailers.map((retailer, idx) => (
          <div
            key={retailer.name + idx}
            className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 transition hover:bg-slate-50/80 dark:hover:bg-slate-700/40"
          >
            <div className="flex items-center gap-3">
              <RetailerFavicon name={retailer.name} size={36} />
              <span className="font-semibold text-slate-900 dark:text-white">{retailer.name}</span>
            </div>

            <div className="flex items-center gap-4">
              {retailer.priceAud ? (
                <span className="font-bold text-slate-900 dark:text-white">
                  ${retailer.priceAud.toLocaleString('en-AU')} <span className="text-xs font-normal text-slate-500">AUD</span>
                </span>
              ) : (
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Check price
                </span>
              )}

              <AffiliateLink
                href={retailer.url}
                subId={subId}
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary-600 px-4 py-1.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-primary-700"
              >
                <span>Visit store</span>
                <span aria-hidden="true">→</span>
              </AffiliateLink>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
