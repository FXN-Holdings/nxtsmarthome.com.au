import type { Metadata } from 'next';
import { Suspense } from 'react';
import SearchClient from '@/components/SearchClient';
import { listingMetadata } from '@/lib/seo';

export const revalidate = false;

export const metadata: Metadata = {
  ...listingMetadata(
    '/search/',
    'Search Smart Home Guides and Reviews',
    'Search NXT Smart Home for Australian smart home guides, product reviews and comparisons by device name, brand, platform or topic.',
  ),
  robots: { index: false, follow: true },
};

export default function SearchPage() {
  return (
    /* Full site width: the results are a three-up card grid, which a 3xl
       column would squeeze into one. The heading moved into SearchClient
       because it names the query, which only the client knows. */
    <div className="container py-14 lg:py-20">
      <Suspense fallback={<p className="text-sm text-slate-500">Loading…</p>}>
        <SearchClient />
      </Suspense>
    </div>
  );
}
