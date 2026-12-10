import { ADSENSE_CLIENT } from '@/lib/ads'

// /ads.txt: the Google AdSense authorised-sellers line for this publisher.
// Served only when NEXT_PUBLIC_ADSENSE_CLIENT is set; otherwise 404.
// The certification-authority ID is Google's standard one for every AdSense publisher.
// force-static: required for `output: 'export'` (no ISR in a static build).
export const dynamic = 'force-static'

export async function GET() {
  if (!ADSENSE_CLIENT) return new Response('Not found', { status: 404 })
  const publisher = ADSENSE_CLIENT.replace(/^ca-/, '')
  return new Response(`google.com, ${publisher}, DIRECT, f08c47fec0942fa0\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
