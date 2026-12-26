import { site } from './site';
import { DEFAULT_AUTHOR_SLUG, resolveAuthor } from './authors';
import type { Article } from './content';
import type { TopProduct } from './products';
import { articleHref } from './urls';
import { retailerLogoSrc } from './retailer-logos';

const abs = (pathname: string) => new URL(pathname, site.url).toString();

/** Organisation + site-level JSON-LD. Rendered once in the root layout. */
export function organisationJsonLd() {
  const sameAs = Object.values(site.social).filter(Boolean);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': ORGANISATION_ID,
        name: site.organisation.name,
        url: site.url,
        email: site.organisation.email,
        legalName: site.organisation.operator,
        taxID: `ABN ${site.organisation.abn}`,
        address: {
          '@type': 'PostalAddress',
          postOfficeBoxNumber: site.organisation.mailingAddress.poBox.replace(/^PO Box\s*/i, ''),
          addressLocality: site.organisation.mailingAddress.locality,
          addressRegion: site.organisation.mailingAddress.region,
          postalCode: site.organisation.mailingAddress.postcode,
          addressCountry: site.organisation.mailingAddress.country,
        },
        // Entity signals the audit found missing (GEO-3 / #24).
        logo: { '@type': 'ImageObject', url: `${site.url}/icon-512.png`, width: 512, height: 512 },
        description: site.metaDescription,
        areaServed: { '@type': 'Country', name: 'Australia' },
        ...(sameAs.length ? { sameAs } : {}),
      },
      {
        '@type': 'WebSite',
        '@id': WEBSITE_ID,
        url: site.url,
        name: site.name,
        description: site.description,
        inLanguage: site.language,
        publisher: { '@id': `${site.url}/#organisation` },
        /*
          No SearchAction: it advertised /search/, which robots.txt disallows
          (and which is noindex), and Google retired the sitelinks search box
          in Nov 2024, so it had no benefit to offset the contradiction.
        */
      },
    ],
  };
}

/** @id of the site-wide WebSite node, for isPartOf references. */
export const WEBSITE_ID = `${site.url}/#website`;
/** @id of the site-wide Organization node. */
export const ORGANISATION_ID = `${site.url}/#organisation`;

/**
 * @id for an author entity, shared by the Article byline and the author page so
 * both describe one node. The editorial team is an Organization, everyone
 * else a Person.
 */
export function authorEntityId(slug: string): string {
  return `${site.url}/authors/${slug}/#${slug === DEFAULT_AUTHOR_SLUG ? 'organisation' : 'person'}`;
}

/**
 * Brand suffix the root layout's title template appends (" | NXT Smart Home").
 * Kept in step with app/(frontend)/layout.tsx.
 */
const TITLE_SUFFIX_LENGTH = ` | ${site.name}`.length;
const TITLE_MAX = 60;
const escapeRe = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const BRAND_TAIL = new RegExp(`\\s*[|·•—–-]\\s*${escapeRe(site.name)}(?:\\s+AU)?\\s*$`, 'i');

/**
 * A page <title> with the brand exactly once, or not at all when it would not fit.
 *
 * - A trailing " | NXT Smart Home" (or " — NXT Smart Home AU") already in the
 *   source text — common in CMS seoTitle fields — is stripped, so the template
 *   cannot double it.
 * - A title that still names the brand ("Contact NXT Smart Home") is returned
 *   as an absolute title, so the template does not add it again.
 * - A title that would pass ~60 characters with the suffix is returned
 *   absolute, without the brand: the meaningful part is what survives
 *   truncation in a results page.
 * - Otherwise the plain string, and the root template adds " | NXT Smart Home".
 *
 * The CMS text itself is never rewritten beyond removing the duplicate brand.
 */
export function pageTitle(text: string): string | { absolute: string } {
  let title = text.replace(/\s+/g, ' ').trim();
  while (BRAND_TAIL.test(title)) title = title.replace(BRAND_TAIL, '').trim();
  if (!title) return { absolute: site.name };
  if (title.toLowerCase().includes(site.name.toLowerCase())) return { absolute: title };
  if (title.length + TITLE_SUFFIX_LENGTH > TITLE_MAX) return { absolute: title };
  return title;
}

/** The text of a pageTitle() result, for og:title / twitter:title. */
export function titleText(title: string | { absolute: string }): string {
  return typeof title === 'string' ? title : title.absolute;
}

/**
 * openGraph for a page. Next replaces the root layout's openGraph object
 * wholesale, so a page that sets none inherits the homepage's og:url and
 * og:title. Every page that sets its own metadata must set this too.
 */
export function pageOpenGraph(path: string, title: string | { absolute: string }, description?: string) {
  return {
    type: 'website' as const,
    siteName: site.name,
    locale: site.locale,
    url: abs(path),
    images: [site.ogImage],
    title: titleText(title),
    ...(description ? { description } : {}),
  };
}

/**
 * `alternates` for a page: its canonical plus the RSS feed. A page's
 * `alternates` replaces the root layout's wholesale, so without repeating the
 * feed here the <link rel="alternate" type="application/rss+xml"> only
 * appeared on pages that set no canonical at all.
 */
export function pageAlternates(canonical: string) {
  return {
    canonical,
    types: { 'application/rss+xml': [{ url: '/feed.xml', title: `${site.name} — latest guides` }] },
  };
}

/** Shared metadata for directory and utility pages with a fixed title. */
export function listingMetadata(path: string, heading: string, description: string) {
  const title = pageTitle(heading);
  return {
    title,
    description,
    alternates: pageAlternates(path),
    openGraph: pageOpenGraph(path, title, description),
    twitter: { card: 'summary_large_image' as const, title: titleText(title), description, images: [site.ogImage] },
  };
}

export interface Crumb {
  name: string;
  path: string;
}

export function breadcrumbJsonLd(crumbs: Crumb[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: abs(crumb.path),
    })),
  };
}

export function articleJsonLd(article: Article) {
  const url = abs(articleHref(article));
  /*
    Always an Article. A Review with a reviewRating asserts a hands-on verdict,
    and nothing here records that a device was genuinely tested, so a `review`
    type alone must not produce one (CLAUDE.md rule 5, /how-we-test/).
  */
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${url}#article`,
    headline: article.title,
    name: article.title,
    description: article.description,
    url,
    inLanguage: site.language,
    datePublished: article.date,
    dateModified: article.updated ?? article.date,
    /*
      The byline as structured data. A named contributor is a Person with their
      own profile URL; the editorial team is an Organization. Typing an editorial
      byline as a Person would assert that an individual wrote it.
    */
    author: (() => {
      const a = resolveAuthor(article.author);
      const isTeam = a.slug === DEFAULT_AUTHOR_SLUG;
      return {
        '@type': isTeam ? 'Organization' : 'Person',
        // Same @id as the entity on the author's own page, so the byline and
        // the profile resolve to one node.
        '@id': authorEntityId(a.slug),
        name: a.name,
        url: `${site.url}/authors/${a.slug}/`,
      };
    })(),
    publisher: { '@id': `${site.url}/#organisation` },
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    ...(article.image ? { image: abs(article.image) } : {}),
    ...(article.tags?.length ? { keywords: article.tags.join(', ') } : {}),
  };
}

export function faqJsonLd(faq: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };
}

/** Roundups and buying guides get an ItemList so Google can show the ranked set. */
export function itemListJsonLd(article: Article) {
  if (!article.products?.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: article.title,
    itemListElement: article.products.map((product, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Product',
        name: product.name,
        ...(product.brand ? { brand: { '@type': 'Brand', name: product.brand } } : {}),
        ...(product.image ? { image: abs(product.image) } : {}),
      },
    })),
  };
}

/**
 * Page-level schema for the CMS information pages (about, contact, how-we-test,
 * affiliate disclosure, privacy, cookies, terms): AboutPage / ContactPage /
 * WebPage, tied to the site and organisation by @id, with its breadcrumb.
 * Nothing here asserts anything the page does not show.
 */
export function infoPageJsonLd({ slug, name, description }: { slug: string; name: string; description?: string }) {
  const url = abs(`/${slug}/`);
  const type = slug === 'about' ? 'AboutPage' : slug === 'contact' ? 'ContactPage' : 'WebPage';
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': type,
        '@id': `${url}#webpage`,
        url,
        name,
        ...(description ? { description } : {}),
        inLanguage: site.language,
        isPartOf: { '@id': WEBSITE_ID },
        ...(type === 'WebPage' ? {} : { about: { '@id': ORGANISATION_ID } }),
        breadcrumb: { '@id': `${url}#breadcrumb` },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: abs('/') },
          { '@type': 'ListItem', position: 2, name, item: url },
        ],
      },
    ],
  };
}

/** Serialise for a <script type="application/ld+json"> tag, escaping the XSS vector. */
export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export { abs };

/**
 * Trim text for a meta description at a sentence or word boundary. A hard
 * `slice(0, 160)` cut category and author descriptions mid-word ("…alarm sy").
 * Prefers the last full sentence that fits; otherwise the last whole word plus
 * an ellipsis.
 */
export function metaDescription(text: string | undefined, max = 155): string | undefined {
  if (!text) return text;
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max + 1);
  const sentenceEnd = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('? '), cut.lastIndexOf('! '));
  if (sentenceEnd >= 80) return cut.slice(0, sentenceEnd + 1);
  const space = cut.lastIndexOf(' ', max - 1);
  return `${cut.slice(0, space > 0 ? space : max - 1).replace(/[\s,;:–—-]+$/, '')}…`;
}

/** The products actually listed on a catalogue page. */
export function productListJsonLd(products: ReadonlyArray<{ name: string; slug: string }>) {
  if (!products.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    numberOfItems: products.length,
    itemListElement: products.map((product, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: product.name,
      url: `${site.url}/products/${product.slug}/`,
    })),
  };
}

/**
 * Product structured data.
 *
 * Product pages carried only the Organization graph, so 199 pages with verified
 * retailer pricing were invisible to Google's product results — nothing in
 * Search Console's Merchant listings or Product snippets reports.
 *
 * Everything here is measured. Prices come from the verified retailer offers,
 * not the seeded `priceAud`, which the catalogue's own notes describe as never
 * having been a real RRP.
 *
 * No aggregateRating and no Review, even where the page shows a retailer review
 * aggregate. Those reviews are syndicated from other sites, and Google's review
 * snippet policy requires ratings to come from the site's own users — marking
 * them up risks a structured-data manual action. The visible, labelled reviews
 * block (lib/review-sources.ts) is unaffected.
 */
export function productJsonLd(product: TopProduct) {
  // Offers only for a priced, verified product page (deepLink), never a
  // retailer search page.
  const priced = (product.retailers ?? []).filter(
    (r) => typeof r.priceAud === 'number' && r.priceAud > 0 && r.deepLink === true && !/[?&](?:q|k|query)=|\/search\b/i.test(r.url),
  );
  const prices = priced.map((r) => r.priceAud as number).sort((a, b) => a - b);

  /*
   * No verified offer, no Product markup. Google requires offers, review or
   * aggregateRating on a Product; the only data these pages have is retailer
   * search links, and inventing an offer or rating is not an option (audit:
   * 15 products flagged "missing required properties"). Adding a verified
   * deep-link price to data/snapshot/offers.json brings the markup back.
   */
  if (!prices.length) return null;

  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    url: `${site.url}/products/${product.slug}/`,
    ...(product.image ? { image: abs(product.image) } : {}),
    ...(product.shortDescription || product.description
      ? { description: (product.shortDescription || product.description || '').slice(0, 5000) }
      : {}),
    ...(product.brand ? { brand: { '@type': 'Brand', name: product.brand } } : {}),
    ...(product.categoryName ? { category: product.categoryName } : {}),
  };

  /*
   * The range covers every verified price. Individual Offers are listed only
   * where the last price check recorded a stock state, so each one carries a
   * real availability; the rest are counted in the range but not itemised
   * rather than given a guessed availability (audit #6).
   */
  const itemised = priced.filter((r) => r.availability && AVAILABILITY[r.availability]);
  data.offers = {
    '@type': 'AggregateOffer',
    priceCurrency: 'AUD',
    lowPrice: prices[0],
    highPrice: prices[prices.length - 1],
    offerCount: prices.length,
    ...(itemised.length
      ? {
          offers: itemised.map((r) => ({
            '@type': 'Offer',
            priceCurrency: 'AUD',
            price: r.priceAud,
            url: r.url,
            availability: AVAILABILITY[r.availability as string],
            seller: sellerJsonLd(r),
          })),
        }
      : {}),
  };

  return data;
}

const AVAILABILITY: Record<string, string> = {
  in_stock: 'https://schema.org/InStock',
  out_of_stock: 'https://schema.org/OutOfStock',
  backordered: 'https://schema.org/BackOrder',
};

/** The retailer as an Organization: its site (the offer URL's origin) and, where on file, its logo. */
function sellerJsonLd(retailer: TopProduct['retailers'][number]) {
  let url: string | undefined;
  try {
    url = new URL(retailer.url).origin;
  } catch {
    url = undefined;
  }
  const logo = retailerLogoSrc(retailer.name);
  return {
    '@type': 'Organization',
    name: retailer.name,
    ...(url ? { url } : {}),
    ...(logo ? { logo: abs(logo) } : {}),
  };
}

// Keep complete CMS descriptions. Use a short editorial version when the snippet would cut a sentence.
const summaries: Record<string,string> = {
  'entertainment-and-audio': 'Explore smart speakers, multi-room audio and streaming devices for Australian homes. Check which services and voice assistants work together.',
  'smart-door-locks': 'Compare smart locks for Australian doors, from retrofit deadbolts and keypads to guest PIN codes, remote access and Apple Home Key.',
  'lighting': 'Compare smart bulbs and switches for Australian homes. Check B22 and E27 fittings, dimmer compatibility and when to consult an electrician.',
  "home": "Find buying guides and setup help for Australian smart homes, covering lighting, security cameras, energy, climate control, robot vacuums and hubs.",
  "about": "Meet the people behind NXT Smart Home and find out how we research our guides, cover Australian retailers and fund our independent work.",
  "how-we-test": "See how NXT Smart Home researches products, which sources inform our guides and how we distinguish hands-on testing from buying advice.",
  "kritin-curtis": "Explore smart home guides by Kritin Curtis on Australian home networks, security cameras and practical installations that suit renters.",
  "future-proof-smart-home-devices-australia": "Compare support dates, Matter compatibility, subscription costs and local installation requirements before buying a smart device in Australia.",
  "ndis-smart-home-technology-funding": "Explore how NDIS funding rules relate to smart home devices, including accessibility features, support categories and plan management.",
  "buying-guides": "Compare smart home hardware for Australian homes. Learn to read spec sheets, check compatibility and weigh up ongoing subscription costs.",
  "robot-vacuums": "Compare robot vacuums and mops by navigation, mapping and pet hair pickup. See when a self-emptying dock is worth the extra cost.",
  "security-and-cameras": "Explore security options for Australian homes, from video doorbells and outdoor cameras to motion sensors and connected door alarms.",
  "setup-guides": "Follow step-by-step guides to connect smart devices to Wi-Fi, build your first automations and troubleshoot recurring connection problems.",
  "how-to-install-battery-ring-doorbell": "Plan a battery Ring doorbell installation, from charging and app setup to checking Wi-Fi, choosing a height and mounting on brick or timber.",
  "wiring-video-doorbell-australian-chime-transformer": "Learn what Australian households should ask an electrician about chimes, transformer ratings and compatibility with wired Ring or Nest doorbells.",
  "how-to-connect-soundbar-to-tv": "Find the right TV port for your soundbar, check HDMI-CEC settings for Samsung, LG, Sony and Google TV, and troubleshoot missing audio."
};
export function pageSummary(slug: string, text?: string) {
  const snippet = metaDescription(text);
  return snippet?.endsWith('…') ? summaries[slug] ?? snippet : snippet;
}
