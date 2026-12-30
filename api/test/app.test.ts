import assert from "node:assert/strict";
import { test } from "node:test";
import { clientIp, createApp, isAdmin } from "../src/app.ts";
import { memoryStore } from "../src/store.ts";

const principal = (...userRoles: string[]) => Buffer.from(JSON.stringify({ userRoles })).toString("base64");
const ADMIN = { "x-ms-client-principal": principal("authenticated", "admin") };

function setup(staging = false) {
  let clock = 1_800_000_000_000;
  const store = memoryStore();
  const handle = createApp({ store, secret: "s".repeat(32), slugs: new Set(["post"]), staging, now: () => clock });
  const call = async (method: string, path: string, body?: unknown, headers: Record<string, string> = {}) => {
    const url = new URL(path, "http://test");
    const all: Record<string, string> = { "content-type": "application/json", "x-forwarded-for": "203.0.113.1", ...headers };
    const res = await handle({
      method, path: url.pathname, query: url.searchParams,
      header: (k) => all[k] ?? null,
      body: typeof body === "string" ? body : body === undefined ? "" : JSON.stringify(body),
    });
    return res as { status: number; body: any };
  };
  const captcha = async () => {
    const { body } = await call("GET", "/api/captcha");
    const [, a, op, b] = body.prompt.match(/(\d+) (\S) (\d+)/);
    return { captchaToken: body.token, captchaAnswer: String(op === "+" ? +a + +b : a * b) };
  };
  const comment = async (extra = {}) => ({ slug: "post", name: "Ada", email: "Ada@Example.com", body: "Nice post", ...(await captcha()), ...extra });
  const submit = async (extra = {}, ip = "203.0.113.1") => call("POST", "/api/comments", await comment(extra), { "x-forwarded-for": ip });
  const published = async () => (await call("GET", "/api/comments?slug=post")).body.comments;
  const inbox = async () => (await call("GET", "/api/moderation", undefined, ADMIN)).body.comments;
  return { store, call, submit, comment, published, inbox, advance: (ms: number) => (clock += ms) };
}

test("a new comment stays hidden until approved, then shows without email", async () => {
  const t = setup();
  assert.equal((await t.submit()).status, 202);
  assert.deepEqual(await t.published(), []);
  const [pending] = await t.inbox();
  assert.equal(pending.status, "pending");
  assert.equal(pending.email, "ada@example.com");

  assert.equal((await t.call("POST", `/api/moderation/${pending.id}/approve`, {}, ADMIN)).status, 200);
  const [shown] = await t.published();
  assert.equal(shown.body, "Nice post");
  assert.equal("email" in shown, false);
});

test("deleting a comment removes it", async () => {
  const t = setup();
  await t.submit();
  const [{ id }] = await t.inbox();
  assert.equal((await t.call("DELETE", `/api/moderation/${id}`, undefined, ADMIN)).status, 200);
  assert.deepEqual(await t.inbox(), []);
  assert.equal((await t.call("DELETE", `/api/moderation/${id}`, undefined, ADMIN)).status, 404);
});

test("only admins reach moderation", async () => {
  const t = setup();
  await t.submit();
  const [{ id }] = await t.inbox();
  const outsiders: Record<string, string>[] = [{}, { "x-ms-client-principal": principal("authenticated") }, { "x-ms-client-principal": "garbage" }];
  for (const headers of outsiders) {
    assert.equal((await t.call("GET", "/api/moderation", undefined, headers)).status, 403);
    assert.equal((await t.call("POST", `/api/moderation/${id}/approve`, {}, headers)).status, 403);
    assert.equal((await t.call("DELETE", `/api/moderation/${id}`, undefined, headers)).status, 403);
  }
  assert.equal(isAdmin(principal("admin")), true);
});

test("invalid submissions are rejected", async () => {
  const t = setup();
  assert.equal((await t.submit({ website: "spam" })).status, 400);
  assert.equal((await t.submit({ slug: "nope" })).status, 404);
  assert.equal((await t.submit({ name: "" })).status, 400);
  assert.equal((await t.submit({ email: "nope" })).status, 400);
  assert.equal((await t.submit({ body: "" })).status, 400);
  assert.equal((await t.submit({ captchaAnswer: "999" })).status, 400);
  assert.equal((await t.call("POST", "/api/comments", "{")).status, 400);
  assert.equal((await t.call("POST", "/api/comments", "x".repeat(20_000))).status, 413);
  assert.equal((await t.call("POST", "/api/comments", {}, { "content-type": "text/plain" })).status, 415);
  assert.equal((await t.call("GET", "/api/comments?slug=nope")).status, 404);
});

test("captcha tokens expire and work once", async () => {
  const t = setup();
  const body = await t.comment();
  assert.equal((await t.call("POST", "/api/comments", body)).status, 202);
  assert.equal((await t.call("POST", "/api/comments", body, { "x-forwarded-for": "203.0.113.2" })).status, 400);
  const stale = await t.comment();
  t.advance(6 * 60_000);
  assert.equal((await t.call("POST", "/api/comments", stale)).status, 400);
});

test("rate limit applies per client and stores no raw IP", async () => {
  const t = setup();
  assert.equal((await t.submit()).status, 202);
  assert.equal((await t.submit()).status, 429);
  assert.equal((await t.submit({}, "203.0.113.9")).status, 202);
  for (let i = 1; i < 8; i++) {
    t.advance(21_000);
    assert.equal((await t.submit()).status, 202);
  }
  t.advance(21_000);
  assert.equal((await t.submit()).status, 429);
  assert.ok(!JSON.stringify(await t.store.list()).includes("203.0.113"));
  t.advance(61 * 60_000);
  assert.equal((await t.submit()).status, 202);
});

test("old staging comments are cleaned up and production comments are kept", async () => {
  for (const [staging, expected] of [[true, 1], [false, 2]] as const) {
    const t = setup(staging);
    await t.submit();
    t.advance(2 * 60 * 60_000);
    await t.submit();
    assert.equal((await t.inbox()).length, expected);
  }
});

test("client IP parsing and missing secret", () => {
  assert.equal(clientIp("1.2.3.4:5678, 10.0.0.1"), "1.2.3.4");
  assert.equal(clientIp("[2001:db8::1]:443"), "2001:db8::1");
  assert.equal(clientIp(null), "unknown");
  assert.throws(() => createApp({ store: memoryStore(), secret: "", slugs: new Set(), staging: false }));
});
