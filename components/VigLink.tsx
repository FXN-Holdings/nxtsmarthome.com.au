'use client';

// Keep the inline loader in the initial HTML without serializing its source
// a second time in the React Server Components payload.
import { VIGLINK_KEY } from '@/lib/affiliate';

// Register before CookieBanner hydrates and replays a saved choice. Only fetch
// Sovrn after consent, including when a visitor accepts on a later navigation.
export default function VigLink() {
  if (!VIGLINK_KEY) return null;
  const key = JSON.stringify(VIGLINK_KEY).replace(/</g, '\\u003c');
  return (
    <script
      id="nxt-viglink-loader"
      type="text/javascript"
      dangerouslySetInnerHTML={{ __html: `
        window.addEventListener('nxt:affiliate-consent', function (event) {
          var granted = event.detail === 'granted';
          if (document.getElementById('nxt-viglink')) {
            // Reload to remove Sovrn's click handlers on withdrawal.
            if (!granted) window.location.reload();
            return;
          }
          if (!granted) return;

          window.vglnk = { key: ${key} };
          (function (d, t) {
            var s = d.createElement(t);
            s.id = 'nxt-viglink';
            s.type = 'text/javascript';
            s.async = true;
            s.src = '//cdn.viglink.com/api/vglnk.js';
            var r = d.getElementsByTagName(t)[0];
            r.parentNode.insertBefore(s, r);
          })(document, 'script');
        });
      ` }}
    />
  );
}
