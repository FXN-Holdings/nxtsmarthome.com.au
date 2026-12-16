import RevealCode from './RevealCode';
import { codesForProduct, formatEnds } from '@/lib/coupons';

/**
 * Current discount codes for a product, under its price list or inside a ProductBox. Renders nothing when there is no
 * code — never a placeholder. Source and limits are on /affiliate-disclosure/.
 */
export default function CouponCodes({
  retailers,
  brand,
  compact = false,
  className = '',
}: {
  retailers: { name: string }[];
  brand?: string | null;
  compact?: boolean;
  className?: string;
}) {
  const codes = codesForProduct(retailers.map((r) => r.name), brand, compact ? 1 : 3);
  if (!codes.length) return null;

  return (
    <div className={`${className} ${compact ? 'mt-3' : 'rounded-lg border border-emerald-200 bg-emerald-50/60 p-3 dark:border-emerald-900 dark:bg-emerald-950/30'}`}>
      {!compact && (
        <p className="mb-2 text-xs font-bold uppercase tracking-wide text-emerald-800 dark:text-emerald-300">Discount codes</p>
      )}
      <ul className="space-y-3">
        {codes.map((c) => {
          const store = c.retailer || c.merchant;
          const ends = formatEnds(c.endsAt);
          return (
            <li key={c.id}>
              <p className="text-sm text-slate-800 dark:text-slate-100">
                <strong>{store}:</strong> {c.title}
              </p>
              <p className="mb-1.5 text-[0.6875rem] text-slate-500 dark:text-slate-400">
                {[c.conditions, ends ? `Ends ${ends}` : null].filter(Boolean).join(' · ')}
              </p>
              <RevealCode code={c.code!} href={c.trackingUrl} store={store} />
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-[0.6875rem] text-slate-500 dark:text-slate-400">
        We may earn commission on purchases. Check Takedeals codes at checkout. Store conditions apply.{' '}
        <a href="/smart-home-deals/" className="underline underline-offset-2">All current codes</a>
      </p>
    </div>
  );
}
