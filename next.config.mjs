/** Static export for Cloudflare Pages (`next build` → out/).
 *  Redirects: scripts/gen-redirects.mjs → public/_redirects (run in prebuild).
 *  Headers: public/_headers (written by the same script).
 *  Contact/comment forms: functions/api/contact.js + comment.js (Cloudflare Pages Functions). */
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  /*
   * Every canonical, sitemap entry and redirect target on this site is written
   * with a trailing slash, so the export has to serve that form. Dropped by
   * mistake in the move to the Pages static export (7d52a38), which left every
   * page's canonical pointing at a 308 to the slash-less URL and 519 sitemap
   * entries redirecting — restored 3 Dec 2026.
   */
  trailingSlash: true,
  distDir: process.env.NEXT_DIST_DIR || (process.env.NODE_ENV === 'development' ? '.next-dev' : '.next'),
  reactStrictMode: true,
  poweredByHeader: false,
  // lib/image.ts reads this: images are served as files from public/ or R2, there is no image optimiser.
  env: { NEXT_PUBLIC_IMAGES_UNOPTIMISED: '1' },
  images: { unoptimized: true },
};

export default nextConfig;
