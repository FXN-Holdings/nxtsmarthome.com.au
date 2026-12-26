import type { Metadata } from 'next';
import Link from 'next/link';
import StorefrontBanner, { AMAZON_STOREFRONT_URL } from '@/components/StorefrontBanner';
import { notFound } from 'next/navigation';
import AffiliateLink from '@/components/AffiliateLink';
import ProductAccordion from '@/components/ProductAccordion';
import ProductHighlights from '@/components/ProductHighlights';
import ProductReviews from '@/components/ProductReviews';
import RelatedProducts from '@/components/RelatedProducts';
import RetailerPriceList from '@/components/RetailerPriceList';
import RetailerPriceTable from '@/components/RetailerPriceTable';
import CouponCodes from '@/components/CouponCodes';
import JsonLd from '@/components/JsonLd';
import { bulletsOf } from '@/lib/bullets';
import { AFFILIATE_ENABLED, hasSponsoredLink } from '@/lib/affiliate';
import { getAllProducts, getAllTopProducts, getCuratedProduct, getProductBySlug, getShoppableTopProducts, getTopProductBySlug, hasOffer, isEmptyListing, isIndexableProduct, isIndexedProductPage } from '@/lib/products';
import { editorialParts, ProductResearchNotes, ProductSources } from '@/components/ProductEditorial';
import { breadcrumbJsonLd, metaDescription, pageAlternates, pageTitle, productJsonLd } from '@/lib/seo';
import { retailerReviews, reviewSummary } from '@/lib/review-sources';
import StarRating from '@/components/StarRating';
import { responsiveImg } from '@/lib/image';
import { site } from '@/lib/site';
import { articleHref } from '@/lib/urls';
import { getProductGuides } from '@/lib/product-guides';

/**
 * "Aqara Hub M100" from brand "Aqara" + name "Hub M100", without doubling the
 * brand when the catalogue name already starts with it ("TP-Link Tapo …").
 */
function brandedName(product: { brand?: string | null; name: string }): string {
  const brand = product.brand?.trim();
  if (!brand) return product.name;
  return product.name.toLowerCase().startsWith(brand.toLowerCase()) ? product.name : `${brand} ${product.name}`;
}

// Built at deploy and re-rendered only on demand: /api/revalidate/ after the daily job published data/live (lib/live-data.ts),
// which holds only data the price guard passed, never a data/snapshot change held back for review.
export const revalidate = false;
// true (11 Dec 2026): Next 16 answers 404 for a fallback-false page once /api/revalidate/ marks it stale. Unknown slugs still
// get notFound() below; known ones are prerendered at build and re-rendered after a daily data publish (lib/live-data.ts).
export const dynamicParams = true;

export async function generateStaticParams() {
  const products = (await getAllTopProducts());
  return products.map((product) => ({ slug: product.slug }));
}

// Short names leave room for the price context while keeping model and variant identifiers.
const priceTitles: Record<string, string> = {
  "arlec-9w-92mm-grid-connect-smart-rgb-cct-led-downlight": "Arlec Grid Connect 9W RGB+CCT Downlight 92mm Price AU",
  "arlec-grid-connect-smart-strip-light-with-razer-chroma-rgb": "Arlec Grid Connect Razer Chroma RGB Strip Light Price AU",
  "avantree-harmony-2-multi-room-wireless-speaker-system": "Avantree Harmony 2 Multi-Room Speaker System Price AU",
  "breville-smart-air-viral-protect-night-glow-purifier": "Breville Viral Protect Night Glow Air Purifier Price AU",
  "connect-smarthome-2k-outdoor-camera-with-solar-panel": "Connect SmartHome 2K Solar Outdoor Camera Price AU",
  "kogan-smarterhome-zigbee-temperature-and-humidity-sensor": "Kogan Zigbee Temperature and Humidity Sensor Price AU",
  "philips-pureprotect-mini-900-series-smart-air-purifier": "Philips PureProtect Mini 900 Air Purifier Price AU",
  "powerboard-10in1-surge-protection-smart-usb-c-power-board": "10-in-1 Smart USB-C Surge Protection Power Board Price AU",
  "samsung-music-studio-7-wifi-bluetooth-wireless-speaker": "Samsung Music Studio 7 Wireless Speaker Price AU",
  "samsung-smartthings-station-with-15w-wireless-charger": "Samsung SmartThings Station 15W Charger Price AU",
  "sensibo-air-pro-smart-ac-controller-with-air-quality": "Sensibo Air PRO AC Controller Price in Australia",
  "swann-xtreem4k-eco-wireless-security-camera-with-solar-panel": "Swann Xtreem4K Eco Solar Security Camera Price AU",
  "tp-link-deco-x55-3-pack-ax3000-dual-band-wi-fi-6-mesh-wi-fi": "TP-Link Deco X55 AX3000 Wi-Fi 6 Mesh 3-Pack Price AU",
  "tp-link-tapo-2k-3mp-solar-powered-security-camera-kit": "TP-Link Tapo 2K 3MP Solar Camera Kit Price AU",
  "tp-link-tapo-2k-solar-powered-pan-tilt-security-camera-kit": "TP-Link Tapo 2K Solar Pan/Tilt Camera Kit Price AU",
  "tp-link-tapo-c500-outdoor-pan-tilt-security-wifi-camera": "TP-Link Tapo C500 Outdoor Pan/Tilt Camera Price AU",
  "tuya-smart-wifi-ir-air-conditioner-controller-thermostat": "Tuya Smart WiFi IR Air Conditioner Controller Price AU"
};

const TITLE_SUFFIX = ' Price in Australia';
const TITLE_MAX = 60;
const DANGLING = /\s+(?:with|and|for|the|a|of|in|&)$/i;
// After a word-boundary cut only: a bare number whose unit was cut off ("… Clip Fan 150").
const CUT_NUMBER = /\s+\d[\d.]*$/;

/**
 * A <=60-char title that keeps the whole product name wherever it can (audit:
 * 163 product titles over 60). The suffix shrinks before the name does:
 * " Price in Australia", then " Price AU", then none. Only a name that is
 * over 60 on its own is cut, at its first separator, else at a word boundary.
 */
function productTitle(fullName: string): string {
  const name = fullName.length <= TITLE_MAX ? fullName : cutName(fullName);
  const suffix = [TITLE_SUFFIX, ' Price AU', ''].find((s) => name.length + s.length <= TITLE_MAX);
  return `${name}${suffix}`;
}

function cutName(name: string): string {
  const head = name.split(/\s+[-–—|]\s+|\s*[,([:]/)[0].trim();
  let out = head;
  if (head.length < 10 || head.length > TITLE_MAX) {
    out = name.slice(0, TITLE_MAX + 1).replace(/\s+\S*$/, '').replace(CUT_NUMBER, '');
  }
  while (DANGLING.test(out)) out = out.replace(DANGLING, '');
  return out.replace(/[\s,;:–—|([-]+$/, '');
}

const listFormat = new Intl.ListFormat('en-AU', { style: 'long', type: 'conjunction' });

/**
 * Meta description for a noindex price listing, 120–160 characters where the
 * name allows (audit: 109 listings under 120). Only names the retailers the
 * page actually links to; nothing that reads like a recommendation.
 */
function listingDescription(name: string, retailers: { name: string }[], category?: string): string {
  const lead = `Where to buy ${name} in Australia.`;
  const stores = [...new Set(retailers.map((r) => r.name))];
  const candidates = [
    ...[3, 2, 1].filter((n) => stores.length >= n).map((n) =>
      `${lead} Compare prices at ${listFormat.format(stores.slice(0, n))}${stores.length > n ? ' and other Australian retailers' : ''}.`),
    // Short names with one or two stores fall under 120 otherwise (audit: /products/rf-bridge/, 111).
    ...(category && stores.length
      ? [`${lead} Compare current prices at ${listFormat.format(stores.slice(0, 3))}${stores.length > 3 ? ' and other Australian retailers' : ''}, with a link to each store, in our ${category} listings.`]
      : []),
    `${lead} Compare current prices at Australian retailers, with a link to each store.`,
    `${lead} Compare prices at Australian retailers.`,
  ];
  return candidates.find((c) => c.length >= 120 && c.length <= 160)
    ?? candidates.filter((c) => c.length <= 160).sort((a, b) => b.length - a.length)[0]
    ?? metaDescription(candidates[candidates.length - 1], 160)!;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = (await getTopProductBySlug(slug));
  if (!product) return {};

  const fullName = brandedName(product);
  const indexable = isIndexableProduct(product);
  /*
   * Indexable (curated) pages: bestFor plus the first sentence of the curated
   * verdict. Price listings are noindex, so they keep the plain where-to-buy
   * line rather than one that reads like a recommendation.
   */
  const verdict = (await getAllProducts())
    .find((p) => p.slug === product.slug)
    ?.note?.replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .match(/^.*?[.!?](\s|$)/)?.[0]
    ?.trim();
  const bestFor = (await getCuratedProduct(product.slug))?.bestFor || product.bestFor;
  const snippet = (indexable
    ? metaDescription([bestFor ? `${fullName}: ${bestFor.replace(/\.$/, '')}.` : fullName, verdict].filter(Boolean).join(' '))
    : listingDescription(fullName, product.retailers ?? [], product.categoryName)) ?? fullName;

  const description = indexable && snippet.endsWith('…')
    ? [
        verdict && `${fullName}: ${verdict}`,
        `Considering ${fullName}? Check the key features, who it suits and what to consider before buying for an Australian home.`,
        `Explore ${fullName}, including its key features, intended users and practical considerations for Australian homes.`,
        `Check ${fullName} features and suitability for your Australian smart home before choosing a model.`,
        `See how ${fullName} fits into a smart home in Australia.`,
        `Check the features of ${fullName} and see how this model fits into a smart home in Australia.`,
      ].find(line => line && line.length >= 120 && line.length <= 155) ?? snippet
    : snippet;

  const socialTitle = `${fullName}${TITLE_SUFFIX}`;
  const title = pageTitle(priceTitles[slug] ?? productTitle(fullName));
  const url = `/products/${product.slug}/`;
  // Per-product social card: every product page used to share the site-wide
  // og:title and og-default.png (audit SXO-3). Defining openGraph here replaces
  // the root object, so type and image are set explicitly.
  const image = product.image || site.ogImage;
  return {
    // "Review" dropped from the title: none of these pages is one.
    title,
    description,
    alternates: pageAlternates(url),
    openGraph: {
      type: 'website',
      siteName: site.name,
      locale: site.locale,
      title: socialTitle,
      description,
      url,
      images: [{ url: image, alt: fullName }],
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description,
      images: [image],
    },
    // Price listings stay out of the index but keep passing link equity
    // (lib/products.ts isIndexableProduct).
    ...(isIndexedProductPage(product) ? {} : { robots: { index: false, follow: true } }),
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = (await getTopProductBySlug(slug));
  if (!product) notFound();

  const guides = await getProductGuides(product);

  // Related products: same subcategory first, then the wider category. Variants
  // of this same product ("… Pro", "… Ultra") are excluded — they are near
  // duplicates of the page you are already on, not alternatives to it.
  const baseSlug = (s: string) => s.replace(/-(pro|ultra|gen-\d+)$/, '');
  const thisBase = baseSlug(product.slug);
  // Empty listings are never linked (lib/products.ts isEmptyListing).
  const pool = (await getShoppableTopProducts()).filter((p) => baseSlug(p.slug) !== thisBase);
  const sameSubCategory = product.subCategory
    ? pool.filter((p) => p.subCategory === product.subCategory)
    : [];
  const relatedProducts = [
    ...sameSubCategory,
    ...pool.filter((p) => p.categorySlug === product.categorySlug && !sameSubCategory.includes(p)),
  ].slice(0, 6); // one row of six on desktop

  const isListingOnly = !isIndexableProduct(product);
  // What the client components receive, with reviews already cut down to the
  // named Australian retailers (lib/review-sources.ts). A client component's
  // props are serialised into the page, so filtering inside ProductReviews
  // alone still shipped every AliExpress and Shopee review in the HTML.
  // The curated file's verdict line, when there is one, beats the catalogue's.
  const curated = (await getCuratedProduct(product.slug));
  const forClient = {
    ...product,
    bestFor: curated?.bestFor || product.bestFor,
    reviews: retailerReviews(product).reviews,
  };
  // Curated editorial merged over the catalogue record (lib/products.ts).
  const editorial = curated ? (await getProductBySlug(product.slug)) : undefined;
  // Research notes and their sources, split for the two product tabs.
  const notes = editorial ? await editorialParts(editorial) : null;
  const retailers = product.retailers || [];
  const primaryRetailer = retailers.find((r) => r.primary) || retailers[0];

  /*
   * The headline price is the cheapest verified retailer price, not the seeded
   * `priceAud` — that figure came from the original generator and was never a
   * real RRP. Where no retailer could be priced, no price is shown at all.
   */
  const pricedRetailers = retailers
    .filter((r) => typeof r.priceAud === 'number' && r.priceAud > 0)
    .sort((a, b) => (a.priceAud || 0) - (b.priceAud || 0));
  const cheapest = pricedRetailers[0];
  const summary = reviewSummary(product);
  const ctaRetailer = cheapest || primaryRetailer;

  return (
    /* The page element lives in app/layout.tsx — this is a div, not a second
       <main>, which would be invalid HTML. */
    <div className="bg-[#f0f2f4] dark:bg-slate-900">
      {/* Product and breadcrumb data. This page had neither, so its verified
          retailer pricing was invisible to Google's product results. */}
      <JsonLd data={productJsonLd(product)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Products', path: '/products/' },
          { name: product.categoryName, path: `/products/category/${product.categorySlug}/` },
          { name: brandedName(product), path: `/products/${product.slug}/` },
        ])}
      />
      <div className="container py-8 lg:py-12">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-2 flex flex-wrap items-center gap-x-2 text-xs font-semibold text-[#55555a] dark:text-slate-400">
          <Link href="/" className="inline-flex min-h-11 items-center hover:text-[#0046be] dark:hover:text-blue-400">Home</Link>
          <span aria-hidden="true">/</span>
          <Link href="/products/" className="inline-flex min-h-11 items-center hover:text-[#0046be] dark:hover:text-blue-400">Products</Link>
          <span aria-hidden="true">/</span>
          <Link
            href={`/products/category/${product.categorySlug}/`}
            className="inline-flex min-h-11 items-center hover:text-[#0046be] dark:hover:text-blue-400"
          >
            {product.categoryName}
          </Link>
        </nav>

        {/* Two-column shell: content left, purchase panel right */}
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(300px,26%)]">
          {/* ---------- Left column ---------- */}
          <div className="flex min-w-0 flex-col gap-5">
            {/* Hero card: gallery beside summary */}
            <div className="grid items-start gap-6 rounded-[8px] bg-white p-5 dark:bg-slate-800 sm:p-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(260px,0.85fr)]">
              {/* Gallery. One image per product in this dataset, so the
                  reference's thumbnail rail has nothing to show and is omitted
                  rather than faked with duplicates. */}
              <div className="order-2 flex min-w-0 items-center justify-center rounded-lg bg-white p-4 lg:order-none dark:bg-[#ffffff]">
                <img
                  {...responsiveImg(product.image || '/og-default.png', 640, '(max-width: 768px) 100vw, 480px')}
                  alt={brandedName(product)}
                  /* Intrinsic size + a square box so the summary below does not
                     shift when the image arrives (CLS), and a high fetch
                     priority because this is the page's LCP element. Product
                     shots vary in shape; object-contain letterboxes them. */
                  width={640}
                  height={640}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  className="aspect-square h-auto max-h-[280px] w-full object-contain sm:max-h-[380px]"
                />
              </div>

              {/* Summary. On phones it comes before the image, so the name,
                  price and buy button are on the first screen (audit: the H1
                  sat at y=627px and the price near the page bottom). */}
              <div className="order-1 min-w-0 lg:order-none">
                {/* Brand + model in the H1: "Hub M100" alone said nothing about
                    whose hub it is. Size is 1.3rem (user request, 17 Oct 2026) via
                    .product-title in globals.css, which overrides the global h1 rule. */}
                {/* The product type, above the title (user request, 17 Oct 2026; it was only a row
                    in Additional Info). Falls back to the category when a product has no type. */}
                {product.subCategory || product.categoryName ? (
                  <p className="mb-1 text-xs font-semibold tracking-wide text-[#55555a] uppercase dark:text-slate-400">
                    {product.subCategory || product.categoryName}
                  </p>
                ) : null}
                <h1 className="product-title mb-1.5 font-bold leading-tight text-[#1d252c] dark:text-white">
                  {brandedName(product)}
                </h1>
                {/* Stars only when the reviews block below shows a score, labelled as retailer
                    customers' so they are not read as a rating from this site (rule 5). */}
                {summary.reviewCount > 0 ? (
                  <div className="mb-2.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <StarRating rating={summary.rating} count={summary.reviewCount} />
                    <span className="text-[12px] text-neutral-600 dark:text-neutral-400">Australian retailer customer rating</span>
                  </div>
                ) : (
                  <div className="mb-1" />
                )}

                {/* Price and primary CTA for phones; from lg the purchase panel
                    on the right shows them beside the gallery. */}
                {ctaRetailer ? (
                  <div className="mb-4 rounded-[8px] border border-[#e0e0e0] p-4 lg:hidden dark:border-slate-700">
                    {cheapest ? (
                      <p className="text-[1.5rem] font-bold leading-none text-[#1d252c] dark:text-white">
                        ${cheapest.priceAud!.toLocaleString('en-AU', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                        <span className="ms-2 text-[0.8125rem] font-normal text-[#55555a] dark:text-slate-400">
                          lowest, at {cheapest.name}
                        </span>
                      </p>
                    ) : null}
                    {AFFILIATE_ENABLED && (
                      <p className="mt-2 text-[0.75rem] leading-relaxed text-[#55555a] dark:text-slate-400">
                        We may earn a commission from links on this page, at no extra cost to you.
                      </p>
                    )}
                    <AffiliateLink
                      href={ctaRetailer.url}
                      subId={`detail-cta-mobile-${product.slug}`}
                      className="mt-3 flex min-h-11 w-full items-center justify-center rounded-sm bg-[#ffe000] px-4 py-3 text-center text-sm font-bold text-[#040c13] transition hover:bg-[#fff200]"
                    >
                      {cheapest ? `Buy at ${ctaRetailer.name}` : `Check price at ${ctaRetailer.name}`}
                    </AffiliateLink>
                    {/* Phones: codes here, by the buy button (the panel's copy further down is lg-only). */}
                    <CouponCodes retailers={retailers} brand={product.brand} className="mt-4" />
                  </div>
                ) : null}

                <div className="mb-4 flex flex-wrap gap-x-5 gap-y-2 text-[0.8125rem] text-[#55555a] dark:text-slate-400">
                  {/* No star score here: next to the product name it reads as
                      our verdict. Retailer customer scores are in the reviews
                      block, labelled as theirs. */}
                  {isListingOnly ? (
                    <span className="rounded-sm border border-[#c5cbd5] px-2 py-0.5 text-[#1d252c] dark:border-slate-600 dark:text-slate-200">
                      <span className="font-semibold">Price listing — not a review.</span>{' '}
                      <Link
                        href={`/categories/${product.categorySlug}/`}
                        className="text-[#0046be] underline underline-offset-2 hover:no-underline dark:text-blue-400"
                      >
                        See our guides for recommendations.
                      </Link>
                    </span>
                  ) : null}
                  {/* The "Type:" line was here; the type now sits above the title (user request, 17 Oct 2026). */}
                </div>

                {/*
                  This block is pinned to 14px, heading included. The body copy
                  was already there via text-sm; the heading was 1.05rem, so it
                  is the part that actually moves. Set in px rather than text-sm
                  so it holds if the rem scale is ever changed — the request was
                  a size, not a step on the scale.
                */}
                {product.shortDescription || product.description || product.bestFor ? (
                  <div className="border-t border-[#e0e0e0] pt-4 text-[14px] dark:border-slate-700">
                    <h2 className="mb-2.5 text-[14px] font-bold text-[#1d252c] dark:text-white">
                      About this product
                    </h2>
                    {/*
                      The blurb written in the CMS comes first. It is the one
                      someone edited for this product; the manufacturer's copy
                      and the editorial verdict are fallbacks for anything not
                      rewritten yet.

                      Bulleted copy is rendered as a real list. It arrives as
                      lines beginning with "•", and a paragraph would print those
                      characters as text and run the bullets together mid-sentence.

                      The short description is shown in full (no line-clamp): at 55-75
                      words it was being cut off at five lines.
                    */}
                    {product.shortDescription && bulletsOf(product.shortDescription).length > 1 ? (
                      <ul className="space-y-1.5 leading-relaxed text-[#55555a] dark:text-slate-300">
                        {bulletsOf(product.shortDescription).map((line) => (
                          <li key={line} className="flex gap-2">
                            <span
                              aria-hidden="true"
                              className="mt-[0.4rem] h-1.5 w-1.5 shrink-0 rounded-full bg-[#55555a] dark:bg-slate-400"
                            />
                            <span>{line}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="leading-relaxed text-[#55555a] dark:text-slate-300">
                        {product.shortDescription || product.description || product.bestFor}
                      </p>
                    )}
                  </div>
                ) : null}
              </div>
            </div>

            {/* Highlights sit above the Description panels */}
            <ProductHighlights product={forClient} />

            {/* Description / Specifications / Additional Info */}
            {/* Curated research notes and their sources are tabs in here (user request, 17 Oct 2026). */}
            <ProductAccordion
              product={forClient}
              researchNotes={editorial && notes?.hasNotes ? <ProductResearchNotes product={editorial} html={notes.notesHtml} /> : null}
              sources={notes?.sourcesHtml ? <ProductSources html={notes.sourcesHtml} /> : null}
              paidLinks={hasSponsoredLink(`${notes?.notesHtml ?? ''}${notes?.sourcesHtml ?? ''}`)}
            />

            {/* Reviews sit directly beneath the Additional Info panel */}
            <ProductReviews product={forClient} />
          </div>

          {/* ---------- Right column: purchase panel ---------- */}
          <aside className="lg:sticky lg:top-20">
            <div className="rounded-[8px] border border-[#e0e0e0] bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
              {/* With no retailer there are no prices or affiliate links, so no price note and no disclosure. */}
              {!retailers.length ? (
                <p className="text-sm text-[#55555a] dark:text-slate-300">
                  No Australian retailer we track lists this product at the moment.
                </p>
              ) : (
              <>
              {cheapest ? (
                <>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#55555a] dark:text-slate-400">
                    Lowest price
                  </p>
                  <div className="mt-1 text-[1.875rem] font-bold leading-none text-[#1d252c] dark:text-white">
                    ${cheapest.priceAud!.toLocaleString('en-AU', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </div>
                  <p className="mt-1.5 text-[0.8125rem] text-[#55555a] dark:text-slate-400">
                    at {cheapest.name}
                    {pricedRetailers.length > 1
                      ? ` · ${pricedRetailers.length} retailers compared`
                      : ''}
                  </p>
                </>
              ) : (
                <p className="text-sm text-[#55555a] dark:text-slate-300">
                  We could not verify a current Australian price for this product. Check the
                  retailers below.
                </p>
              )}

              {/* Disclosure before the offers, not after the buy button. */}
              {AFFILIATE_ENABLED && (
                <p className="mt-4 text-[0.75rem] leading-relaxed text-[#55555a] dark:text-slate-400">
                  We may earn a commission from links on this page, at no extra cost to you.
                </p>
              )}

              <div className="my-5">
                <RetailerPriceList
                  retailers={retailers}
                  subId={`buybox-${product.slug}`}
                  pricesCheckedAt={product.pricesCheckedAt}
                />
              </div>

              <CouponCodes retailers={retailers} brand={product.brand} className="mb-5 hidden lg:block" />

              {ctaRetailer ? (
                <AffiliateLink
                  href={ctaRetailer.url}
                  subId={`detail-cta-${product.slug}`}
                  className="flex min-h-11 w-full items-center justify-center rounded-sm bg-[#ffe000] px-4 py-3.5 text-center text-sm font-bold text-[#040c13] transition hover:bg-[#fff200]"
                >
                  {cheapest ? `Buy at ${ctaRetailer.name}` : `Check price at ${ctaRetailer.name}`}
                </AffiliateLink>
              ) : null}
              </>
              )}
            </div>
          </aside>
        </div>


        {/* Retailer Price Comparison Table */}
        <RetailerPriceTable
          productName={brandedName(product)}
          retailers={product.retailers}
          subId={`detail-table-${product.slug}`}
          pricesCheckedAt={product.pricesCheckedAt}
        />

        {hasOffer(product) && !isEmptyListing(product) &&
          !retailers.some((retailer) => retailer.url.includes(AMAZON_STOREFRONT_URL)) && (
            <StorefrontBanner />
          )}

        {guides.length > 0 && (
          <section aria-labelledby="product-guides" className="my-10">
            <h2 id="product-guides" className="mb-3 text-2xl font-semibold">Related guides</h2>
            <ul className="space-y-2">
              {guides.map((guide) => (
                <li key={guide.slug}>
                  <Link href={articleHref(guide)} className="text-[#0046be] underline underline-offset-2 hover:no-underline dark:text-blue-400">
                    {guide.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Related products — six per row on desktop */}
        <RelatedProducts products={relatedProducts} />
      </div>
    </div>
  );
}
