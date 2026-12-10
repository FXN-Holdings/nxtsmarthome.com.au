/**
 * Posts. The name is historical: the site read posts from Strapi, then Payload,
 * and both are retired. Posts are now content/articles/*.md in Git, loaded by
 * lib/cms.ts at build time; no CMS is contacted.
 *
 * Everything here returns the shape lib/content.ts already produced, so the
 * components consuming articles did not have to change.
 */

/**
 * The CMS and the site name article types differently — the CMS vocabulary grew
 * from the shared multi-site schema, the site's from its own routing. Mapped
 * rather than renamed on either side, because both are in use elsewhere.
 */
const POST_TYPE: Record<string, string> = {
  'how-to-guide': 'how-to',
  'product-comparison': 'comparison',
  'product-roundup': 'roundup',
  informative: 'explainer',
  'buying-guide': 'buying-guide',
  pillar: 'pillar',
  review: 'review',
};

export interface StrapiPost {
  slug: string;
  title: string;
  excerpt?: string;
  /** Search-result title and description; the H1 (title) and excerpt are the fallback. */
  seoTitle?: string | null;
  seoDescription?: string | null;
  content?: string;
  postType?: string;
  publishDate?: string;
  /** Release date: a future value keeps the post hidden until then (see publishedCutoff). */
  showFrom?: string | null;
  dateModified?: string;
  /** 'ai' for posts drafted by the article writer (scripts/writer), 'manual' otherwise. */
  source?: string;
  keyTakeaways?: string;
  /** Side-by-side table for the `::compare::` marker (components/CompareTable.tsx). */
  compare?: { title?: string; products?: string[]; rows?: { label?: string; values?: string[] }[] } | null;
  coverImage?: { url?: string; alternativeText?: string; caption?: string } | null;
  coverImageUrl?: string;
  coverImageAlt?: string;
  /** Extra images generated with the article (Payload upload, hasMany). */
  gallery?: Array<{ url?: string; alt?: string; alternativeText?: string; caption?: string; width?: number; height?: number } | number> | null;
  tags?: string[];
  featured?: boolean;
  readingTimeMinutes?: number;
  faq?: { q?: string; question?: string; a?: string; answer?: string }[];
  categories?: { name?: string; slug?: string }[];
  author?: { name?: string; slug?: string } | null;
  publishedAt?: string;
}

export function articleType(postType?: string): string {
  return POST_TYPE[String(postType ?? '')] ?? 'explainer';
}

/** Media paths are root-relative; the build rewrites them to R2 (scripts/r2-media.mjs). */
export function mediaUrl(url?: string | null): string {
  if (!url) return '';
  return url;
}

/**
 * Every published post.
 *
 * Asks for `status=published` explicitly. Without it Strapi 5 returns the draft
 * version of each document, whose publishedAt is null whether or not it is live
 * — the same trap that made the CMS dashboard report every row as a draft.
 */
/*
 * Scheduled publishing. A post whose `showFrom` front matter is in the future stays
 * hidden (pages, listings, sitemap, search) until a build after that moment.
 * SHOW_SCHEDULED_POSTS=1 includes the queue, for a preview build.
 */
const SHOW_SCHEDULED = process.env.SHOW_SCHEDULED_POSTS === '1';

/** Now, floored to the minute, as an ISO string. */
export function publishedCutoff(): string {
  const now = Date.now();
  return new Date(now - (now % 60_000)).toISOString();
}

export async function listPosts(): Promise<StrapiPost[]> {
  const { cmsDocuments } = await import('./cms');
  return await cmsDocuments('posts', { includeScheduled: SHOW_SCHEDULED }) as unknown as StrapiPost[];
}
