type BlogLike = {
  id: string;
  data: {
    publishedAt: string;
    updatedAt?: string;
  };
};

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
