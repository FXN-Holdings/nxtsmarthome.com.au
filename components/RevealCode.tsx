'use client';

import { useState } from 'react';

/**
 * "Show code & open store": reveals the code, copies it, and opens the store through the Takedeals tracking link in a
 * new tab. The code is also in the page's HTML (screen readers and search engines see it); the button only saves a
 * copy-paste.
 */
export default function RevealCode({ code, href, store }: { code: string; href: string; store: string }) {
  const [shown, setShown] = useState(false);
  const [copied, setCopied] = useState(false);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span
        className={`inline-flex min-h-9 items-center rounded-md border border-dashed border-slate-400 bg-white px-3 font-mono text-sm font-bold tracking-wide text-slate-900 dark:border-slate-500 dark:bg-slate-900 dark:text-white ${
          shown ? '' : 'select-none blur-[3px]'
        }`}
        aria-label={`Code ${code}`}
      >
        {code}
      </span>
      <a
        href={href}
        target="_blank"
        rel="sponsored nofollow noopener noreferrer"
        onClick={() => {
          setShown(true);
          navigator.clipboard?.writeText(code).then(
            () => setCopied(true),
            () => setCopied(false),
          );
        }}
        className="inline-flex min-h-9 items-center rounded-md bg-primary-600 px-3 text-xs font-semibold text-white transition hover:bg-primary-700"
      >
        {shown ? `Open ${store}` : `Show code & open ${store}`}
      </a>
      {copied ? <span className="text-xs text-emerald-700 dark:text-emerald-400">Copied</span> : null}
    </div>
  );
}
