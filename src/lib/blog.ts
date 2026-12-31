type BlogLike = {
  id: string;
  data: {
    publishedAt: string;
    updatedAt?: string;
  };
};

type BlogPreviewSource = BlogLike & {
  data: BlogLike["data"] & {
    title: string;
    summary?: string;
    series?: string;
    seriesOrder?: number;
  };
};

export const BLOG_PAGE_SIZE = 5;

export type BlogPostPreview = {
  id: string;
  title: string;
  publishedAt: string;
  summary?: string;
  number: number;
  series?: string;
  seriesOrder?: number;
};

export const AI_SECURITY_SERIES = "ai-security";

/** Posts in one series, in reading order. Posts without a position come last, oldest first. */
export function seriesPosts(posts: BlogPostPreview[], series: string): BlogPostPreview[] {
  const position = (post: BlogPostPreview) => post.seriesOrder ?? Number.MAX_SAFE_INTEGER;
  return posts
    .filter((post) => post.series === series)
    .sort((a, b) => position(a) - position(b) || a.number - b.number);
}

/** Newest published date first; ties break on updatedAt, then id. */
export function sortPostsNewestFirst<T extends BlogLike>(posts: T[]): T[] {
  return [...posts].sort((a, b) => {
    const byPublished =
      Date.parse(b.data.publishedAt) - Date.parse(a.data.publishedAt);
    if (byPublished !== 0) return byPublished;

    const aUpdated = Date.parse(a.data.updatedAt ?? a.data.publishedAt);
    const bUpdated = Date.parse(b.data.updatedAt ?? b.data.publishedAt);
    const byUpdated = bUpdated - aUpdated;
    if (byUpdated !== 0) return byUpdated;

    return b.id.localeCompare(a.id);
  });
}

/** Newest first, with a stable number: the oldest post is 1, the newest is N. */
export function toBlogPostPreviews(posts: BlogPreviewSource[]): BlogPostPreview[] {
  const sorted = sortPostsNewestFirst(posts);
  return sorted.map((post, index) => ({
    id: post.id,
    title: post.data.title,
    publishedAt: post.data.publishedAt,
    summary: post.data.summary,
    number: sorted.length - index,
    series: post.data.series,
    seriesOrder: post.data.seriesOrder,
  }));
}
