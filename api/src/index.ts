import { app, type HttpMethod } from "@azure/functions";
import { createApp, MAX_BODY_BYTES } from "./app.ts";
import { tableStore } from "./store.ts";

declare const POST_SLUGS: string[];

const headers = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
let handler: ReturnType<typeof createApp> | undefined;

function getHandler() {
  if (handler) return handler;
  const { COMMENTS_TABLE_URL, CAPTCHA_SECRET, SITE_ENVIRONMENT } = process.env;
  if (!COMMENTS_TABLE_URL || !CAPTCHA_SECRET || !["staging", "production"].includes(SITE_ENVIRONMENT ?? "")) {
    throw new Error("Missing required app settings");
  }
  handler = createApp({
    store: tableStore(COMMENTS_TABLE_URL),
    secret: CAPTCHA_SECRET,
    slugs: new Set(POST_SLUGS),
    staging: SITE_ENVIRONMENT === "staging",
  });
  return handler;
}

const routes: [string, string, HttpMethod[]][] = [
  ["health", "health", ["GET"]],
  ["captcha", "captcha", ["GET"]],
  ["comments", "comments", ["GET", "POST"]],
  ["moderation", "moderation/{id?}/{action?}", ["GET", "POST", "DELETE"]],
];

for (const [name, route, methods] of routes) {
  app.http(name, {
    route,
    methods,
    authLevel: "anonymous",
    handler: async (request, context) => {
      try {
        if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) {
          return { status: 413, headers, jsonBody: { error: "That request is too large." } };
        }
        const url = new URL(request.url);
        const result = await getHandler()({
          method: request.method,
          // Built from route parameters so it holds whatever prefix the host reports.
          path: [name, request.params.id, request.params.action].filter(Boolean).join("/"),
          query: url.searchParams,
          header: (key) => request.headers.get(key),
          body: request.method === "POST" ? await request.text() : "",
        });
        return { status: result.status, headers, jsonBody: result.body };
      } catch (err) {
        context.error(err instanceof Error ? err.message : "Unexpected error");
        return { status: 503, headers, jsonBody: { error: "Comments are unavailable right now." } };
      }
    },
  });
}
