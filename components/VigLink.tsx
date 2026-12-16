'use client';

import { useEffect } from 'react';
import { VIGLINK_KEY } from '@/lib/affiliate';

// Load one link converter only after an affirmative choice. A fresh document
// clears installed third-party click listeners when a visitor withdraws consent.
export default function VigLink() {
  useEffect(() => {
    if (!VIGLINK_KEY) return;
    const update = (event: Event) => {
      const granted = (event as CustomEvent).detail === 'granted';
      if (document.getElementById('nxt-viglink')) {
        if (!granted) window.location.reload();
        return;
      }
      if (!granted) return;
      Object.assign(window, { vglnk: { key: VIGLINK_KEY } });
      const script = document.createElement('script');
      script.id = 'nxt-viglink';
      script.src = 'https://cdn.viglink.com/api/vglnk.js';
      script.async = true;
      document.head.appendChild(script);
    };
    window.addEventListener('nxt:affiliate-consent', update);
    return () => window.removeEventListener('nxt:affiliate-consent', update);
  }, []);
  return null;
}
