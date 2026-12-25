import { NextResponse, type NextRequest } from 'next/server';

// These retired shop listings have current equivalents. Drop PrestaShop filter and sort parameters.
const SHOP_LISTINGS = new Map([
  ['/prices-drop', '/smart-home-deals/'],
  ['/21-smart-plugs-outlets', '/products/category/energy-and-solar/'],
  ['/smart-lighting', '/products/category/lighting/'],
]);

/*
 * 410 Gone for old-site URLs that have no page on the current site (Search
 * Console exports, 10 Dec 2026). Redirect rules in public/_redirects and
 * data/redirects-adsense.json run before this, so any URL that has a 301 keeps
 * it. Only these narrow patterns get 410; everything else passes through.
 *
 *   /prices-drop/…               retired sale subpaths
 *   /<number>-<slug>/            other old PrestaShop category paths
 *   /…<anything>.html           old product and category pages
 *   /home/ and /registration/    old-site paths
 *
 * Keep these narrow: a valid page matching one of them would be shown as gone.
 */
const GONE: RegExp[] = [
  /^\/prices-drop(\/|$)/,
  /^\/\d+-[^/]+\/?$/,
  /\.html\/?$/,
  /^\/home(\/|$)/,
  /^\/registration(\/|$)/,
];

/** Files in public/ that must be served despite matching GONE: affiliate-network verification files. */
const KEEP: RegExp[] = [/^\/commission-factory-[a-f0-9]+\.html$/];

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const listing = SHOP_LISTINGS.get(path.replace(/\/$/, ''));
  if (listing) {
    return NextResponse.redirect(new URL(listing, 'https://nxtsmarthome.com.au'), 301);
  }

  if (!KEEP.some((re) => re.test(path)) && GONE.some((re) => re.test(path))) {
    return new NextResponse('Gone', {
      status: 410,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'X-Robots-Tag': 'noindex' },
    });
  }
  return NextResponse.next();
}

export const config = {
  // Skip Next's own build assets; every page and file request is checked.
  matcher: ['/((?!_next/static|_next/image).*)'],
};
