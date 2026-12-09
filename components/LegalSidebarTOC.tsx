'use client';

import { useEffect, useState } from 'react';

interface HeadingItem {
  id: string;
  text: string;
  level: number;
}

function HeadingLinks({ headings, activeId }: { headings: HeadingItem[]; activeId: string }) {
  return headings.map((item) => (
    <li key={item.id}>
      <a
        href={`#${item.id}`}
        aria-current={activeId === item.id ? 'location' : undefined}
        className={`block border-s-2 py-1.5 ps-3 text-sm leading-snug focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 ${
          item.level === 3 ? 'ms-3 text-[13px]' : 'font-medium'
        } ${
          activeId === item.id
            ? 'border-primary-600 text-primary-700 dark:border-primary-400 dark:text-primary-300'
            : 'border-transparent text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
        }`}
      >
        {item.text}
      </a>
    </li>
  ));
}

export default function LegalSidebarTOC({ contentId }: { contentId: string }) {
  const [headings, setHeadings] = useState<HeadingItem[]>([]);
  const [activeId, setActiveId] = useState<string>('');

  useEffect(() => {
    const container = document.getElementById(contentId);
    if (!container) return;

    const headingElements = Array.from(container.querySelectorAll('h2, h3'));
    const usedIds = new Set<string>();

    const items: HeadingItem[] = headingElements.map((el, index) => {
      const baseId =
        el.textContent
          ?.toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '') || `section-${index + 1}`;
      let id = el.id || baseId;
      let suffix = 2;
      while (usedIds.has(id)) {
        id = `${baseId}-${suffix}`;
        suffix += 1;
      }
      usedIds.add(id);
      if (!el.id || el.id !== id) el.id = id;
      return {
        id,
        text: el.textContent?.trim() || '',
        level: el.tagName === 'H2' ? 2 : 3,
      };
    });

    setHeadings(items);
    if (!headingElements.length || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: '-80px 0px -60% 0px' }
    );

    headingElements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [contentId]);

  if (headings.length === 0) return null;

  return (
    <>
      <details className="group border-y border-neutral-200 py-3 dark:border-neutral-700 lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-1 font-semibold text-neutral-800 marker:hidden focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-600 dark:text-neutral-100">
          On this page
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="size-4 shrink-0 transition-transform motion-reduce:transition-none group-open:rotate-180">
            <path fillRule="evenodd" d="M5.22 7.47a.75.75 0 0 1 1.06 0L10 11.19l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 8.53a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" />
          </svg>
        </summary>
        <nav aria-label="Legal document sections" className="pt-3">
          <ul className="space-y-1 border-s-2 border-neutral-200 dark:border-neutral-700">
            <HeadingLinks headings={headings} activeId={activeId} />
          </ul>
        </nav>
      </details>

      <aside className="sticky top-24 hidden max-h-[calc(100vh-7rem)] self-start overflow-y-auto py-2 pe-4 lg:block">
        <h2 className="mb-4 text-sm font-semibold text-neutral-800 dark:text-neutral-100">On this page</h2>
        <nav aria-label="Legal document sections">
          <ul className="space-y-1 border-s-2 border-neutral-200 dark:border-neutral-700">
            <HeadingLinks headings={headings} activeId={activeId} />
          </ul>
        </nav>
      </aside>
    </>
  );
}
