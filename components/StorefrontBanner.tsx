import Link from 'next/link'
import AffiliateLink from '@/components/AffiliateLink'
// Focus ring without the shared FOCUS constant: that one adds rounded-sm (2px), which would override the 8px radius.
const FOCUS_RING = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500'

/** The Amazon AU storefront. Opened through AffiliateLink, so it carries the Associates tag and noskim. */
export const AMAZON_STOREFRONT_URL = 'https://www.amazon.com.au/shop/nxtsmart'

/**
 * Storefront banner for the product catalogue (/products/), placed between the page
 * header and the product browser. One standalone object: a tinted panel with a
 * hairline border, the 8px radius, and a single indigo call to action.
 * Single posts use the animated StorefrontHouse instead.
 *
 * Sizes it ships at (Tailwind breakpoints, container width 1600px at lg):
 *   mobile (<640px)  full width, stacked: about 343 x 232 px at a 375px viewport
 *   tablet (640px+)  full width, row layout: about 720 x 120 px
 *   desktop (1024px+) full width, row layout: about 960 x 136 px, padding 32px
 * The banner is live text, not a flat image, so it reflows and stays readable.
 */
export default function StorefrontBanner() {
  return (
    <aside
      aria-labelledby="storefront-banner-heading"
      className="my-10 flex flex-col gap-5 rounded-lg border border-primary-200 bg-primary-50 p-5 sm:p-6 md:flex-row md:items-center md:justify-between md:gap-8 lg:p-8 dark:border-neutral-800 dark:bg-neutral-900"
    >
      <div className="max-w-[60ch]">
        <h2
          id="storefront-banner-heading"
          className="text-xl font-bold tracking-tight text-neutral-900 sm:text-2xl dark:text-white"
        >
          Shop smart home devices on Amazon AU
        </h2>
        <p className="mt-2 text-neutral-700 dark:text-neutral-300">
          Browse our storefront on Amazon AU. Amazon sets the price and delivery terms for each item.
        </p>
        <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
          We may earn a commission on purchases made through this link, at no extra cost to you.{' '}
          <Link
            href="/affiliate-disclosure/"
            className={`font-medium text-primary-700 underline underline-offset-2 hover:text-primary-800 dark:text-primary-400 ${FOCUS_RING}`}
          >
            How we earn commission
          </Link>
          .
        </p>
      </div>
      <AffiliateLink
        href={AMAZON_STOREFRONT_URL}
        className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-primary-600 px-5 py-3 font-semibold text-white transition-colors hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-400 dark:hover:text-neutral-900 ${FOCUS_RING}`}
      >
        Visit our Amazon AU storefront
        <span aria-hidden="true">→</span>
      </AffiliateLink>
    </aside>
  )
}
