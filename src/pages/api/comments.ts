export const prerender = false;

import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { env } from "cloudflare:workers";
import { verifyCaptcha } from "@/lib/captcha";
import {
  checkRateLimit,
  isValidCommentEmail,
  listComments,
  recordRateLimit,
  sanitizeCommentEmail,
  sanitizeCommentText,
  saveComment,
  toPublicComment,
} from "@/lib/comment-store";

async function isKnownSlug(slug: string) {
  const posts = await getCollection("blog");
  return posts.some((post) => post.id === slug);
}

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    },
  });
}

export const GET: APIRoute = async ({ url }) => {
  const slug = url.searchParams.get("slug")?.trim() ?? "";
  if (!slug || !(await isKnownSlug(slug))) {
    return json({ error: "Unknown post." }, 404);
  }

  return json({ comments: (await listComments(slug)).map(toPublicComment) });
};

export const POST: APIRoute = async ({ request, clientAddress }) => {
  let payload: Record<string, unknown>;
  try {
    payload = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ error: "Invalid request." }, 400);
  }

  const slug = String(payload.slug ?? "").trim();
  const name = sanitizeCommentText(String(payload.name ?? ""), 60);
  const email = sanitizeCommentEmail(String(payload.email ?? ""));
  const body = sanitizeCommentText(String(payload.body ?? ""), 2000);
  const captchaToken = String(payload.captchaToken ?? "");
  const captchaAnswer = String(payload.captchaAnswer ?? "");
  const honeypot = String(payload.website ?? "").trim();

  if (honeypot) {
    return json({ error: "Could not save that comment." }, 400);
  }
  if (!slug || !(await isKnownSlug(slug))) {
    return json({ error: "Unknown post." }, 404);
  }
  if (name.length < 2) {
    return json({ error: "Please enter a name." }, 400);
  }
  if (!isValidCommentEmail(email)) {
    return json({ error: "Please enter a valid email address." }, 400);
  }
  if (body.length < 3) {
    return json({ error: "Please write a comment." }, 400);
  }
  if (!(await verifyCaptcha(captchaToken, captchaAnswer, env.COMMENT_SECRET))) {
    return json({ error: "Captcha answer was incorrect or expired." }, 400);
  }

  const ip = clientAddress || "unknown";
  const rate = await checkRateLimit(ip);
  if (!rate.ok) {
    return json({ error: rate.error }, 429);
  }

  const comment = {
    id: crypto.randomUUID(),
    slug,
    name,
    email,
    body,
    createdAt: new Date().toISOString(),
  };

  await saveComment(comment);
  await recordRateLimit(ip, rate.recent);

  return json({ comment: toPublicComment(comment) }, 201);
};
