/** Ahrefs analytics and AdSense. Google Analytics is configured once at the start of the public root layout's head. */
import { ADSENSE_CLIENT, ADS_ENABLED } from '@/lib/ads';

const AHREFS_KEY = 'PWhqv6+CSsiInhS/JMQ2SA';

export default function HeadScripts() {
  return (
    <>
      {/* Verification only: no ads without ADS_ENABLED. */}
      {ADSENSE_CLIENT && <meta name="google-adsense-account" content={ADSENSE_CLIENT} />}
      {ADS_ENABLED && (
        <script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
          crossOrigin="anonymous"
        />
      )}
      {/* Ahrefs Web Analytics: cookieless by Ahrefs' account, so not consent-gated. */}
      <script src="https://analytics.ahrefs.com/analytics.js" data-key={AHREFS_KEY} async />
      {/* Affiliate Hub smart links: on a click, sends Amazon and eBay links to the visitor's own country's store with our IDs.
          Sets no cookie and stores nothing in the browser. Settings: affiliates.fxnstudio.com/admin, this website's record. */}
      <script async src="https://go.nxtsmarthome.com.au/s.js" />
    </>
  );
}
