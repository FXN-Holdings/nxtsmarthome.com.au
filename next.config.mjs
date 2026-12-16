/**
 * Node server (next start behind nginx on this host; see README). Moved back from Cloudflare Pages + R2 on 9 Dec 2026.
 * public/_redirects and public/_headers (written by scripts/gen-redirects.mjs in prebuild) are read here and applied by Next.
 * Rules that point at the old R2 media host are dropped: the images are served from public/ now.
 */
import { headerRules, redirectRules } from './scripts/lib/pages-compat.mjs';

const root = process.cwd();

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Verification builds set NEXT_DIST_DIR so they never overwrite the default .next.
  distDir: process.env.NEXT_DIST_DIR || (process.env.NODE_ENV === 'development' ? '.next-dev' : '.next'),
  reactStrictMode: true,
  ...(process.env.NETLIFY === 'true' && {
    // Serve images from the CDN without also packing them into the SSR function.
    outputFileTracingExcludes: { '/*': ['./public/**/*', './data/live*/**/*'] },
    outputFileTracingIncludes: {
      '/*': [
        './data/netlify-assets.json', './data/merged-articles.json', './lib/nav-cache.json',
        './data/snapshot/*.json', './content/articles/*.md', './content/authors/*.md',
      ],
    },
  }),
  // No "x-powered-by: Next.js" header (audit L2): it only advertises the stack.
  poweredByHeader: false,
  trailingSlash: true,
  // lib/image.ts reads this: images are served as files from public/, there is no image optimiser.
  env: { NEXT_PUBLIC_IMAGES_UNOPTIMISED: '1' },
  images: { unoptimized: true },
  async redirects() {
    return redirectRules(root, { dropIfDestinationContains: ['media.nxtsmarthome.com.au'] });
  },
  async headers() {
    return headerRules(root);
  },
};

export default nextConfig;
