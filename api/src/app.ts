import { randomUUID } from "node:crypto";
import { createCaptcha, hmac, verifyCaptcha } from "./captcha.ts";
import type { Row, Store } from "./store.ts";

export type ApiRequest = {
  method: string;
  path: string;
  query: URLSearchParams;
  header: (name: string) => string | null;
  body: string;
};
export type ApiResponse = { status: number; body: unknown };
export type Deps = { store: Store; secret: string; slugs: Set<string>; staging: boolean; now?: () => number };

export const MAX_BODY_BYTES = 16_000;
const HOUR = 60 * 60 * 1000;
const COOLDOWN = 20_000;
const PER_HOUR = 8;
const MAX_PENDING = 200;
const COMMENTS = "comment";
const LIMITS = "limit";

const reply = (status: number, body: unknown): ApiResponse => ({ status, body });
const error = (status: number, message: string) => reply(status, { error: message });

const text = (value: unknown, max: number) =>
  typeof value === "string" ? value.replace(/\r\n/g, "\n").trim().slice(0, max) : "";

const toPublic = (row: Row) => ({ id: row.rk, slug: row.slug, name: row.name, body: row.body, createdAt: row.createdAt });
const toAdmin = (row: Row) => ({ ...toPublic(row), email: row.email, status: row.status });
const byDate = (a: Row, b: Row) => String(a.createdAt).localeCompare(String(b.createdAt));

/** Static Web Apps sets this header after sign-in and strips any copy sent by the client. */
export function isAdmin(header: string | null) {
  if (!header) return false;
  try {
    const principal = JSON.parse(Buffer.from(header, "base64").toString("utf8"));
    return Array.isArray(principal.userRoles) && principal.userRoles.includes("admin");
  } catch {
    return false;
  }
}

export function clientIp(forwarded: string | null) {
  const first = (forwarded ?? "").split(",")[0].trim();
  if (!first) return "unknown";
  const bracketed = first.match(/^\[(.+)\]/);
  if (bracketed) return bracketed[1];
  return /^\d+\.\d+\.\d+\.\d+:\d+$/.test(first) ? first.split(":")[0] : first;
}

function parseBody(request: ApiRequest): { payload: Record<string, unknown> } | { failure: ApiResponse } {
  if (Buffer.byteLength(request.body) > MAX_BODY_BYTES) return { failure: error(413, "That request is too large.") };
  if (!request.header("content-type")?.toLowerCase().startsWith("application/json")) return { failure: error(415, "Invalid request.") };
  const invalid = { failure: error(400, "Invalid request.") };
  try {
    const parsed = JSON.parse(request.body);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? { payload: parsed } : invalid;
  } catch {
    return invalid;
  }
}
export function createApp({ store, secret, slugs, staging, now = Date.now }: Deps) {
  if (!secret || secret.length < 32) throw new Error("CAPTCHA_SECRET must be at least 32 characters");

  async function cleanup(limits: Row[]) {
    const expired = limits.filter((row) => Number(row.expiresAt) < now());
    if (staging) expired.push(...(await store.list(COMMENTS)).filter((row) => Date.parse(String(row.createdAt)) < now() - HOUR));
    await Promise.all(expired.slice(0, 50).map((row) => store.remove(row.pk, row.rk)));
  }

  /** Claims a slot for this client. Returns an error message when over the limit. */
  async function claimSlot(ip: string) {
    const rk = `ip-${hmac(`ip:${ip}`, secret).slice(0, 32)}`;
    const current = await store.get(LIMITS, rk);
    const recent = String(current?.recent ?? "").split(",").filter(Boolean).map(Number).filter((t) => t > now() - HOUR);
    const wait = "Please wait a moment before commenting again.";
    if (recent.length && now() - recent[recent.length - 1] < COOLDOWN) return wait;
    if (recent.length >= PER_HOUR) return "Too many comments from this connection. Try again later.";
    const row: Row = { pk: LIMITS, rk, recent: [...recent, now()].join(","), expiresAt: now() + HOUR };
    const saved = current ? await store.replace({ ...row, etag: current.etag }) : await store.insert(row);
    return saved ? null : wait;
  }

  async function submit(payload: Record<string, unknown>, request: ApiRequest) {
    const slug = text(payload.slug, 200);
    const name = text(payload.name, 60);
    const email = text(payload.email, 120).toLowerCase();
    const body = text(payload.body, 2000);

    if (text(payload.website, 200)) return error(400, "Could not save that comment.");
    if (!slugs.has(slug)) return error(404, "Unknown post.");
    if (name.length < 2) return error(400, "Please enter a name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return error(400, "Please enter a valid email address.");
    if (body.length < 3) return error(400, "Please write a comment.");

    const challenge = verifyCaptcha(text(payload.captchaToken, 200), text(payload.captchaAnswer, 10), secret, now());
    if (!challenge) return error(400, "Captcha answer was incorrect or expired.");

    const limited = await claimSlot(clientIp(request.header("x-forwarded-for")));
    if (limited) return error(429, limited);

    if (!(await store.insert({ pk: LIMITS, rk: `nonce-${challenge.nonce}`, expiresAt: challenge.expiresAt }))) {
      return error(400, "Captcha answer was incorrect or expired.");
    }

    await cleanup(await store.list(LIMITS));
    const pending = (await store.list(COMMENTS)).filter((row) => row.status === "pending");
    if (pending.length >= MAX_PENDING) return error(503, "Comments are paused for now. Please try again later.");

    await store.insert({
      pk: COMMENTS, rk: randomUUID(), slug, name, email, body,
      status: "pending", createdAt: new Date(now()).toISOString(),
    });
    return reply(202, { status: "pending" });
  }

  async function moderate(request: ApiRequest, parts: string[]) {
    if (!isAdmin(request.header("x-ms-client-principal"))) return error(403, "Forbidden.");
    const [, id, action] = parts;
    if (!id && request.method === "GET") {
      return reply(200, { comments: (await store.list(COMMENTS)).sort(byDate).reverse().map(toAdmin) });
    }
    if (!id || !/^[0-9a-f-]{36}$/.test(id)) return error(404, "Not found.");
    if (request.method !== "GET" && !request.header("content-type")?.toLowerCase().startsWith("application/json")) {
      return error(415, "Invalid request.");
    }
    const row = await store.get(COMMENTS, id);
    if (!row) return error(404, "Comment not found.");
    if (request.method === "POST" && action === "approve") {
      const approved = { ...row, status: "approved" };
      if (!(await store.replace(approved))) return error(409, "That comment changed. Reload and try again.");
      return reply(200, { comment: toAdmin(approved) });
    }
    if (request.method === "DELETE" && !action) {
      await store.remove(COMMENTS, id);
      return reply(200, { deleted: id });
    }
    return error(405, "Method not allowed.");
  }

  return async function handle(request: ApiRequest): Promise<ApiResponse> {
    const parts = request.path.replace(/^\/?(api\/)?/, "").split("/").filter(Boolean);
    const route = `${request.method} ${parts.join("/")}`;
    if (parts[0] === "moderation") return moderate(request, parts);
    if (route === "GET health") {
      await store.get(LIMITS, "health");
      return reply(200, { ok: true, environment: staging ? "staging" : "production" });
    }
    if (route === "GET captcha") return reply(200, createCaptcha(secret, now()));
    if (route === "GET comments") {
      const slug = request.query.get("slug")?.trim() ?? "";
      if (!slugs.has(slug)) return error(404, "Unknown post.");
      const rows = (await store.list(COMMENTS)).filter((row) => row.slug === slug && row.status === "approved");
      return reply(200, { comments: rows.sort(byDate).map(toPublic) });
    }
    if (route === "POST comments") {
      const parsed = parseBody(request);
      return "failure" in parsed ? parsed.failure : submit(parsed.payload, request);
    }
    return error(404, "Not found.");
  };
}
