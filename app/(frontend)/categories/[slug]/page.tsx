import type { Metadata } from 'next';
import { pageSummary, pageAlternates, pageOpenGraph, pageTitle } from '@/lib/seo';
import { notFound } from 'next/navigation';
import CategoryView from '@/components/CategoryView';
import { getAllArticles, getArticlesByCategory } from '@/lib/content';
import { categories, getCategory, isGuideCategory } from '@/lib/site';

// Listings are built from content/articles/ at build time, like the article pages.
export const revalidate = false;
// true (11 Dec 2026): Next 16 answers 404 for a fallback-false page once /api/revalidate/ marks it stale. Unknown slugs still
// get notFound() below; known ones are prerendered at build and re-rendered after a daily data publish (lib/live-data.ts).
export const dynamicParams = true;

export async function generateStaticParams() {
  return categories.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) return {};
  const articles = await getArticlesByCategory(category.key);

  // Not "Reviews": the guides are research-based and the site publishes no
  // reviews (/how-we-test/, PRODUCT.md).
  // Short enough to carry " | NXT Smart Home" within ~60 characters.
  const title = pageTitle(
    isGuideCategory(category.slug)
      ? `Smart Home ${category.name} for Australia`
      : `${category.name} Guides for Australia`,
  );
  const description = pageSummary(category.slug, category.metaDescription ?? category.intro);
  return {
    title,
    description,
    alternates: pageAlternates(`/categories/${category.slug}/`),
    openGraph: pageOpenGraph(`/categories/${category.slug}/`, title, description),
    // A category with nothing published is a thin page: keep it out of the
    // index until its first article lands (it leaves the sitemap too).
    ...(articles.length === 0 ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();

  const articles = await getArticlesByCategory(category.key);
  const all = await getAllArticles();

  return (
    <CategoryView
      category={category}
      articles={articles}
      allArticles={all}
    />
  );
}
