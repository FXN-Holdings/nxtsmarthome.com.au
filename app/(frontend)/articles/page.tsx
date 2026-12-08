import type { Metadata } from 'next';
import ArticlesList from '@/components/ArticlesList';
import { getAllArticles } from '@/lib/content';
import { pageAlternates, pageTitle } from '@/lib/seo';

/* Built from content/articles/ at build time, like /articles/page/N/. */
export const revalidate = false;

export const metadata: Metadata = {
  title: pageTitle('All Smart Home Guides for Australian Homes'),
  description:
    'Every smart home buying guide, setup guide, comparison and explainer on NXT Smart Home. Search a title or filter by topic and type.',
  alternates: pageAlternates('/articles/'),
};

export default async function ArticlesIndex() {
  const articles = await getAllArticles();
  return <ArticlesList articles={articles} />;
}
