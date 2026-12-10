import { NextResponse, type NextRequest } from 'next/server';

/*
 * 410 Gone for old-site URLs that have no page on the current site (Search
 * Console exports, 10 Dec 2026). Redirect rules in public/_redirects and
 * data/redirects-adsense.json run before this, so any URL that has a 301 keeps
 * it. Only these narrow patterns get 410; everything else passes through.
 *
 *   /prices-drop…                old filter pages (?q=…)
 *   /<number>-<slug>/            old PrestaShop category paths, e.g. /21-smart-plugs-outlets/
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

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (GONE.some((re) => re.test(path))) {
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
