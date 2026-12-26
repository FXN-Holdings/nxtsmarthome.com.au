import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import ArchiveHeader from '@/components/ArchiveHeader';
import Card11 from '@/components/PostCards/Card11';
import { toTPost } from '@/data/posts';
import JsonLd from '@/components/JsonLd';
import { getAllArticles } from '@/lib/content';
import { AUTHOR_ALIASES, getAllAuthors, getAuthorBySlug, resolveAuthor } from '@/lib/authors';
import { authorEntityId, breadcrumbJsonLd, pageSummary, pageAlternates, pageOpenGraph, pageTitle } from '@/lib/seo';
import { site } from '@/lib/site';

// Listings are built from content/articles/ at build time, like the article pages.
export const revalidate = false;
// true (11 Dec 2026): Next 16 answers 404 for a fallback-false page once /api/revalidate/ marks it stale. Unknown slugs still
// get notFound() below; known ones are prerendered at build and re-rendered after a daily data publish (lib/live-data.ts).
export const dynamicParams = true;

export async function generateStaticParams() {
  return getAllAuthors().map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const author = getAuthorBySlug(slug);
  if (!author) return {};
  // An author page with nothing published under it is an empty page: out of
  // the index (and the sitemap) until there is something to list.
  const count = (await getAllArticles()).filter((a) => resolveAuthor(a.author).slug === author.slug).length;
  const title = pageTitle(`${author.name} — Articles`);
  const description = pageSummary(author.slug, author.bio);
  return {
    title,
    description,
    alternates: pageAlternates(`/authors/${author.slug}/`),
    openGraph: pageOpenGraph(`/authors/${author.slug}/`, title, description),
    ...(count ? {} : { robots: { index: false, follow: true } }),
  };
}

export default async function AuthorPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  // Merged profile (lib/authors.ts AUTHOR_ALIASES); nginx 301s it first.
  if (AUTHOR_ALIASES[slug]) permanentRedirect(`/authors/${AUTHOR_ALIASES[slug]}/`);
  const author = getAuthorBySlug(slug);
  if (!author) notFound();

  // Articles this author is credited on. resolveAuthor() rather than a raw
  // string compare, so the editorial page also collects everything that names
  // nobody — which is the majority, and the honest place for it to land.
  const articles = (await getAllArticles()).filter(
    (a) => resolveAuthor(a.author).slug === author.slug,
  );

  return (
    <div className="page-author">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: author.name, path: `/authors/${author.slug}/` },
        ])}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': author.slug === 'nxt-smart-home-editorial' ? 'Organization' : 'Person',
          // Matches the Article byline's author @id (lib/seo.ts articleJsonLd).
          '@id': authorEntityId(author.slug),
          name: author.name,
          url: `${site.url}/authors/${author.slug}/`,
          ...(author.bio ? { description: author.bio } : {}),
          ...(author.role ? { jobTitle: author.role } : {}),
          // Off-site profiles (LinkedIn etc.) corroborate the byline; on-site links are not sameAs.
          ...(() => {
            const sameAs = (author.links ?? []).map((l) => l.href).filter((h) => /^https?:\/\//.test(h) && !h.startsWith(site.url));
            return sameAs.length ? { sameAs } : {};
          })(),
        }}
      />

      <ArchiveHeader
        eyebrow={author.role}
        title={author.name}
        intro={
          <>
            {author.bio && <p>{author.bio}</p>}
            {author.links?.length ? (
              <p className="mt-2 flex flex-wrap gap-4">
                {author.links.map((l) => (
                  <a key={l.href} href={l.href} className="font-medium text-primary-600 hover:underline dark:text-primary-400">
                    {l.label} →
                  </a>
                ))}
              </p>
            ) : null}
          </>
        }
        meta={`${articles.length} ${articles.length === 1 ? 'article' : 'articles'}`}
        image={author.avatar || undefined}
        initials={author.initials}
        round
      />

      <div className="container pt-10 pb-24 lg:pt-16 lg:pb-28">
        {author.note ? (
          <p className="mb-10 max-w-3xl leading-relaxed text-neutral-600 dark:text-neutral-300">{author.note}</p>
        ) : null}

        {articles.length ? (
          <>
            {/* The cards are H3s: this H2 keeps the outline H1 → H2 → H3. */}
            <h2 className="mb-6 text-2xl font-semibold text-neutral-900 dark:text-white">Articles by {author.name}</h2>
            <div className="grid gap-[15px] sm:grid-cols-2 lg:grid-cols-3">
              {articles.map((article) => (
                <Card11 key={article.slug} post={toTPost(article)} />
              ))}
            </div>
          </>
        ) : (
          <p className="rounded-2xl border border-dashed border-neutral-300 p-8 text-center text-neutral-500 dark:border-neutral-700">
            Nothing published under this byline yet.
          </p>
        )}
      </div>
    </div>
  );
}
