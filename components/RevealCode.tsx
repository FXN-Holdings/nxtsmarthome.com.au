'use client';

import { useState } from 'react';

/**
 * The code, always visible (hiding it behind a click would be a dark pattern, and Takedeals' descriptions name it
 * anyway), and "Copy code & open store": copies it and opens the store through the Takedeals tracking link in a new tab.
 */
export default function RevealCode({ code, href, store }: { code: string; href: string; store: string }) {
  const [shown, setShown] = useState(false);
  const [copied, setCopied] = useState(false);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span
        className={`inline-flex min-h-9 select-all items-center rounded-md border border-dashed border-slate-400 bg-white px-3 font-mono text-sm font-bold tracking-wide text-slate-900 dark:border-slate-500 dark:bg-slate-900 dark:text-white`}
        aria-label={`Code ${code}`}
      >
        {code}
      </span>
      <a
        href={href}
        target="_blank"
        rel="sponsored nofollow noopener noskim"
        onClick={() => {
          setShown(true);
          navigator.clipboard?.writeText(code).then(
            () => setCopied(true),
            () => setCopied(false),
          );
        }}
        className="norewrite inline-flex min-h-9 items-center rounded-md bg-primary-600 px-3 text-xs font-semibold text-white transition hover:bg-primary-700"
      >
        {shown ? `Open ${store}` : `Copy code & open ${store}`}
      </a>
      {copied ? <span className="text-xs text-emerald-700 dark:text-emerald-400">Copied</span> : null}
    </div>
  );
}
