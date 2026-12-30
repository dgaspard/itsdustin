// In-memory comments API for local development and tests.
import { randomBytes } from "node:crypto";
import { readdirSync } from "node:fs";
import { createApp, MAX_BODY_BYTES } from "../api/src/app.ts";
import { memoryStore } from "../api/src/store.ts";

export function localApi({ admin = false } = {}) {
  const slugs = new Set(readdirSync("src/content/blog").filter((f) => f.endsWith(".mdx")).map((f) => f.replace(/\.mdx$/, "")));
  const handle = createApp({ store: memoryStore(), secret: randomBytes(32).toString("hex"), slugs, staging: true });
  const principal = Buffer.from(JSON.stringify({ userRoles: ["authenticated", "admin"] })).toString("base64");

  return async (req, res) => {
    const url = new URL(req.url, "http://localhost");
    const send = (status, body) => {
      res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      res.end(JSON.stringify(body));
    };
    let body = "";
    for await (const chunk of req) {
      body += chunk;
      if (body.length > MAX_BODY_BYTES) return send(413, { error: "That request is too large." });
    }
    const headers = { ...req.headers, "x-forwarded-for": req.socket.remoteAddress, "x-ms-client-principal": admin ? principal : undefined };
    try {
      const result = await handle({ method: req.method, path: url.pathname, query: url.searchParams, header: (k) => headers[k] ?? null, body });
      send(result.status, result.body);
    } catch (err) {
      console.error(err);
      send(503, { error: "Comments are unavailable right now." });
    }
  };
}
