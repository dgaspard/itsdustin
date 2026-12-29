import { env } from "cloudflare:workers";

export type BlogComment = {
  id: string;
  slug: string;
  name: string;
  email: string;
  body: string;
  createdAt: string;
};

export type PublicBlogComment = Omit<BlogComment, "email">;

type RateLimitRecord = {
  lastPostedAt: number;
  recent: number[];
};

const memoryComments = new Map<string, BlogComment[]>();
const memoryRates = new Map<string, RateLimitRecord>();

function kv() {
  return env.COMMENTS ?? env.SESSION;
}

function commentPrefix(slug: string) {
  return `comment:${slug}:`;
}

export function toPublicComment(comment: BlogComment): PublicBlogComment {
  return {
    id: comment.id,
    slug: comment.slug,
    name: comment.name,
    body: comment.body,
    createdAt: comment.createdAt,
  };
}

export async function listComments(slug: string): Promise<BlogComment[]> {
  const store = kv();
  if (!store) {
    return [...(memoryComments.get(slug) ?? [])].sort((a, b) =>
      a.createdAt.localeCompare(b.createdAt),
    );
  }

  const listed = await store.list({ prefix: commentPrefix(slug) });
  const comments = (
    await Promise.all(
      listed.keys.map(async (key) => {
        const value = await store.get(key.name, "json");
        return value as BlogComment | null;
      }),
    )
  ).filter((comment): comment is BlogComment => Boolean(comment));

  return comments.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export async function listAllComments(): Promise<BlogComment[]> {
  const store = kv();
  if (!store) {
    return [...memoryComments.values()]
      .flat()
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  const listed = await store.list({ prefix: "comment:" });
  const comments = (
    await Promise.all(
      listed.keys.map(async (key) => {
        const value = await store.get(key.name, "json");
        return value as BlogComment | null;
      }),
    )
  ).filter((comment): comment is BlogComment => Boolean(comment));

  return comments.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function saveComment(comment: BlogComment) {
  const store = kv();
  if (!store) {
    const current = memoryComments.get(comment.slug) ?? [];
    memoryComments.set(comment.slug, [...current, comment]);
    return;
  }

  await store.put(
    `${commentPrefix(comment.slug)}${comment.createdAt}:${comment.id}`,
    JSON.stringify(comment),
  );
}

export async function checkRateLimit(ip: string) {
  const now = Date.now();
  const hourAgo = now - 60 * 60 * 1000;
  const store = kv();
  const key = `comment-rate:${ip}`;

  const current = store
    ? ((await store.get(key, "json")) as RateLimitRecord | null)
    : (memoryRates.get(ip) ?? null);

  const recent = (current?.recent ?? []).filter((stamp) => stamp > hourAgo);
  if (current && now - current.lastPostedAt < 20_000) {
    return { ok: false as const, error: "Please wait a moment before commenting again." };
  }
  if (recent.length >= 8) {
    return { ok: false as const, error: "Too many comments from this connection. Try again later." };
  }

  return { ok: true as const, recent };
}

export async function recordRateLimit(ip: string, recent: number[]) {
  const now = Date.now();
  const record: RateLimitRecord = {
    lastPostedAt: now,
    recent: [...recent, now],
  };
  const store = kv();
  if (!store) {
    memoryRates.set(ip, record);
    return;
  }
  await store.put(`comment-rate:${ip}`, JSON.stringify(record), {
    expirationTtl: 60 * 60,
  });
}

export function sanitizeCommentText(value: string, maxLength: number) {
  return value.replace(/\r\n/g, "\n").trim().slice(0, maxLength);
}

export function sanitizeCommentEmail(value: string) {
  return value.trim().toLowerCase().slice(0, 120);
}

export function isValidCommentEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}
