import Link from 'next/link'

/**
 * Breadcrumb in its own full-width section, directly under the site header (single posts and products).
 * Render it as the first element of the page, outside the content container.
 * The BreadcrumbList structured data stays with each page.
 */
export default function BreadcrumbBar({ items }: { items: { name: string; href: string }[] }) {
  return (
    <section className="border-b border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-800/40">
      <nav aria-label="Breadcrumb" className="container text-sm text-neutral-600 dark:text-neutral-400">
        <ol className="flex flex-wrap items-center gap-x-2">
          {items.map((item, index) => (
            <li key={item.href} className="flex items-center gap-x-2">
              {index > 0 ? <span aria-hidden="true">/</span> : null}
              <Link
                href={item.href}
                className="inline-flex min-h-11 items-center transition-colors hover:text-primary-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:hover:text-primary-400"
              >
                {item.name}
              </Link>
            </li>
          ))}
        </ol>
      </nav>
    </section>
  )
}
