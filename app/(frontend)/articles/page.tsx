import type { Metadata } from 'next';
import ArticlesList from '@/components/ArticlesList';
import { getAllArticles } from '@/lib/content';
import { listingMetadata } from '@/lib/seo';

/* Built from content/articles/ at build time, like /articles/page/N/. */
export const revalidate = false;

export const metadata: Metadata = {
  ...listingMetadata(
    '/articles/',
    'All Smart Home Guides for Australian Homes',
    'Every smart home buying guide, setup guide, comparison and explainer on NXT Smart Home. Search a title or filter by topic and type.',
  ),
};

export default async function ArticlesIndex() {
  const articles = await getAllArticles();
  return <ArticlesList articles={articles} />;
}
