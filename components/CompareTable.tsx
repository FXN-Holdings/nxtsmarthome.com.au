import AffiliateLink from './AffiliateLink';
import type { Product } from '@/lib/products';
import type { ArticleCompare } from '@/lib/content';
import { responsiveImg } from '@/lib/image';

interface Props {
  compare: ArticleCompare;
  /** The compared products, already loaded; matched to `compare.products` by slug. */
  products: Product[];
  /** Article slug, the affiliate subID. */
  subId: string;
}

function productLabel(product: Product) {
  return product.brand && !product.name.toLowerCase().startsWith(product.brand.toLowerCase())
    ? `${product.brand} ${product.name}`
    : product.name;
}

/**
 * Side-by-side table for comparisons and buying guides, placed by a
 * `::compare::` marker in the article body.
 *
 * The header (photo, name, who it suits) and the buy buttons come from the
 * catalogue; every row comes from the article's front matter, so the cells say
 * only what the article itself says. No ratings, scores or "winner" column:
 * the site does not test hands-on (CLAUDE.md rule 5).
 *
 * On narrow screens the table scrolls sideways with the row labels pinned, so
 * a reader can still see which row they are on.
 */
export default function CompareTable({ compare, products, subId }: Props) {
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const cols = compare.products.map((slug) => bySlug.get(slug));
  // A product that has left the catalogue drops its column rather than leaving a hole.
  const keep = cols.map((p, i) => (p ? i : -1)).filter((i) => i >= 0);
  if (keep.length < 2) return null;
  const shown = keep.map((i) => cols[i]!);

  const label =
    'sticky left-0 z-10 w-36 min-w-[9rem] bg-slate-50 px-4 py-3 text-left align-top text-sm font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200';
  const cell = 'min-w-[12rem] px-4 py-3 align-top text-[14px] leading-[1.6] text-slate-700 dark:text-slate-300';

  return (
    <figure className="not-prose my-8 overflow-hidden rounded-[8px] border border-slate-200 bg-white shadow-xs dark:border-slate-700 dark:bg-slate-800/60">
      <figcaption className="border-b border-slate-100 bg-slate-50 px-5 py-3 text-base font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white">
        {compare.title ?? 'At a glance'}
      </figcaption>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-700">
              <th scope="col" className={label}>
                <span className="sr-only">Feature</span>
              </th>
              {shown.map((p) => (
                <th key={p.slug} scope="col" className={`${cell} text-left font-normal`}>
                  {p.image && (
                    <img
                      {...responsiveImg(p.image, 96, '64px')}
                      alt={p.name}
                      width={64}
                      height={64}
                      loading="lazy"
                      className="mb-2 h-16 w-16 rounded-[8px] bg-white object-contain p-1 ring-1 ring-slate-200 dark:ring-slate-700"
                    />
                  )}
                  <span className="block text-base font-bold leading-6 text-slate-900 dark:text-white">
                    {p.detailHref ? (
                      <a href={p.detailHref} className="underline decoration-1 underline-offset-4">{productLabel(p)}</a>
                    ) : productLabel(p)}
                  </span>
                  {p.bestFor && <span className="mt-1 block text-[13px] text-slate-600 dark:text-slate-400">Suits: {p.bestFor}</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {compare.rows.map((row) => (
              <tr key={row.label} className="border-b border-slate-100 last:border-0 dark:border-slate-700">
                <th scope="row" className={label}>
                  {row.label}
                </th>
                {keep.map((i) => (
                  <td key={i} className={cell}>
                    {row.values[i] || '—'}
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <th scope="row" className={label}>
                Where to buy <span className="block text-xs font-normal">We may earn commission on purchases.</span>
              </th>
              {shown.map((p) => {
                const r = p.retailers?.find((x) => x.primary) ?? p.retailers?.[0];
                return (
                  <td key={p.slug} className={cell}>
                    {r ? (
                      <AffiliateLink
                        href={r.url}
                        subId={subId}
                        className="inline-flex items-center rounded-lg bg-brand-600 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-brand-700"
                      >
                        Check price at {r.name}
                      </AffiliateLink>
                    ) : (
                      '—'
                    )}
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      </div>
    </figure>
  );
}
