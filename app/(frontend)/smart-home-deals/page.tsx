import type { Metadata } from 'next';
import PageHeader from '@/components/PageHeader';
import RevealCode from '@/components/RevealCode';
import { allCoupons, couponsCheckedAt, formatEnds, indexDeals, type Coupon } from '@/lib/coupons';
import { pageAlternates, pageTitle } from '@/lib/seo';

export const revalidate = false;

/**
 * Every current Takedeals code and offer for stores and brands the site covers (lib/coupons.ts).
 * Kept out of search results and the sitemap until indexDeals() says there are enough codes (lib/coupons.ts).
 */

export function generateMetadata(): Metadata {
  return {
    title: pageTitle('Smart Home Discount Codes and Deals in Australia'),
    description:
      'Current discount codes and store offers for Australian smart home retailers and brands we cover, refreshed daily and removed when they end.',
    alternates: pageAlternates('/smart-home-deals/'),
    ...(indexDeals() ? {} : { robots: { index: false, follow: true } }),
  };
}

function Row({ c }: { c: Coupon }) {
  const store = c.retailer || c.merchant;
  const ends = formatEnds(c.endsAt);
  return (
    <li className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800/60">
      <p className="font-semibold text-slate-900 dark:text-white">{c.title}</p>
      {c.description && c.description !== c.title ? (
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{c.description}</p>
      ) : null}
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
        {[c.conditions, ends ? `Ends ${ends}` : 'No end date listed'].filter(Boolean).join(' · ')}
      </p>
      <div className="mt-3">
        {c.code ? (
          <RevealCode code={c.code} href={c.trackingUrl} store={store} />
        ) : (
          <a
            href={c.trackingUrl}
            target="_blank"
            rel="sponsored nofollow noopener noreferrer"
            className="inline-flex min-h-9 items-center rounded-md border border-slate-300 px-3 text-xs font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            No code needed: open {store}
          </a>
        )}
      </div>
    </li>
  );
}

export default function SmartHomeDealsPage() {
  const coupons = allCoupons();
  const stores = new Map<string, Coupon[]>();
  for (const c of coupons) {
    const key = c.retailer || c.merchant;
    stores.set(key, [...(stores.get(key) || []), c]);
  }
  // Stores with codes first, then by number of offers.
  const groups = [...stores.entries()].sort(
    (a, b) => b[1].filter((c) => c.code).length - a[1].filter((c) => c.code).length || b[1].length - a[1].length,
  );
  const checked = new Date(couponsCheckedAt()).toLocaleDateString('en-AU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Australia/Sydney',
  });
  const codeCount = coupons.filter((c) => c.code).length;

  return (
    <div className="container py-14 lg:py-20">
      <PageHeader
        eyebrow="Deals"
        title="Smart home discount codes"
        intro={
          <>
            Current codes and offers from Australian stores we link to and smart home brands we cover. They come from
            the Takedeals affiliate network, are checked daily and disappear on their end date. We have not tested each
            code, and the store&apos;s conditions apply. See our{' '}
            <a href="/affiliate-disclosure/" className="underline underline-offset-2">affiliate disclosure</a>.
          </>
        }
        meta={`${codeCount} ${codeCount === 1 ? 'code' : 'codes'} and ${coupons.length - codeCount} other offers · Last checked ${checked}`}
      />

      {groups.length ? (
        <div className="mt-10 space-y-10">
          {groups.map(([store, list]) => (
            <section key={store} aria-labelledby={`deals-${store.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}>
              <h2 id={`deals-${store.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`} className="mb-4 text-xl font-semibold text-slate-900 dark:text-white">
                {store}
              </h2>
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((c) => (
                  <Row key={c.id} c={c} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <p className="mt-10 text-slate-600 dark:text-slate-300">
          There are no current codes for the stores we cover. Check back soon, or compare prices on our{' '}
          <a href="/products/" className="underline underline-offset-2">product pages</a>.
        </p>
      )}
    </div>
  );
}
