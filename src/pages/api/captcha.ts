export const prerender = false;

import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";
import { createCaptcha } from "@/lib/captcha";

export const GET: APIRoute = async () => {
  const captcha = await createCaptcha(env.COMMENT_SECRET);
  return new Response(JSON.stringify(captcha), {
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    },
  });
};
