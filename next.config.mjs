/** @type {import('next').NextConfig} */
// Static export for Cloudflare Pages: `next build` writes the site to out/. Redirects and headers are not
// Next features here — scripts/gen-redirects.mjs writes public/_redirects and public/_headers, which Pages reads.
const nextConfig = {
  // No "x-powered-by: Next.js" header (audit L2): it only advertises the stack.
  poweredByHeader: false,
  output: 'export',
  trailingSlash: true,
  // lib/image.ts reads this: a static export has no image optimiser.
  env: { NEXT_PUBLIC_IMAGES_UNOPTIMISED: '1' },
  images: { unoptimized: true },
};

export default nextConfig;
