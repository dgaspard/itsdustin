import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { Then, When } from "@cucumber/cucumber";
import { postPaths, site } from "../support/world.js";

const slug = postPaths[0].replace("/blog/", "");
const request = (path, options = {}) =>
  fetch(site.baseUrl + path, { redirect: "manual", signal: AbortSignal.timeout(30_000), ...options });
const getJson = async (path) => {
  const response = await request(path);
  assert.equal(response.status, 200, `${path} returned ${response.status}`);
  return response.json();
};
const postComment = (fields) =>
  request("/api/comments", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ slug, name: "Deployment check", email: "check@example.com", body: "Automated check", ...fields }),
  });

When("I request the deployed version", async function () {
  this.version = await getJson(`/version.json?t=${Date.now()}`);
});

Then("it matches the commit that was deployed", function () {
  assert.ok(process.env.EXPECTED_COMMIT, "EXPECTED_COMMIT is not set");
  assert.equal(this.version.commit, process.env.EXPECTED_COMMIT);
});

When("I request the homepage headers", async function () {
  this.headers = (await request("/")).headers;
});

Then("the security headers are present", function () {
  assert.match(this.headers.get("strict-transport-security") ?? "", /max-age=\d+/);
  assert.equal(this.headers.get("x-content-type-options"), "nosniff");
  assert.equal(this.headers.get("x-frame-options"), "DENY");
  const csp = this.headers.get("content-security-policy") ?? "";
  assert.match(csp, /frame-ancestors 'none'/);
  assert.match(csp, /'sha256-/);
});

When("I check the comments service health", async function () {
  this.health = await getJson("/api/health");
});

Then("the service reports that it is healthy", function () {
  assert.equal(this.health.ok, true);
  if (process.env.DEPLOY_ENV) assert.equal(this.health.environment, process.env.DEPLOY_ENV);
});

Then("the comments for a post can be loaded", async function () {
  const { comments } = await getJson(`/api/comments?slug=${slug}`);
  assert.ok(Array.isArray(comments));
  assert.ok(comments.every((comment) => !("email" in comment)), "Public comments expose email addresses");
});

Then("a captcha challenge is available", async function () {
  const { prompt, token } = await getJson("/api/captcha");
  assert.ok(prompt && token);
});

When("I submit a comment with a wrong captcha answer", async function () {
  const { token } = await getJson("/api/captcha");
  this.response = await postComment({ captchaToken: token, captchaAnswer: "999" });
});

Then("the comment is rejected", function () {
  assert.equal(this.response.status, 400);
});

When("an anonymous visitor opens the moderation page and API", async function () {
  const forged = Buffer.from(JSON.stringify({ identityProvider: "github", userId: "x", userDetails: "x", userRoles: ["anonymous", "authenticated", "admin"] })).toString("base64");
  this.denied = [];
  for (const path of ["/comments", "/comments/", "/comments/index.html", "/api/moderation"]) {
    this.denied.push({ path, response: await request(path) });
  }
  this.denied.push({ path: "/api/moderation (forged)", response: await request("/api/moderation", { headers: { "x-ms-client-principal": forged } }) });
});

Then("access is denied", function () {
  for (const { path, response } of this.denied) {
    const toLogin = response.status === 302 && (response.headers.get("location") ?? "").includes("/.auth/login");
    assert.ok(toLogin || [401, 403].includes(response.status), `${path} returned ${response.status}`);
  }
});

When("I submit a valid comment", async function () {
  const { environment } = await getJson("/api/health");
  assert.equal(environment, "staging", "Refusing to post a test comment outside staging");
  this.marker = `Automated deployment check ${randomUUID()}`;
  for (let attempt = 0; attempt < 2; attempt++) {
    const { prompt, token } = await getJson("/api/captcha");
    const [, a, op, b] = prompt.match(/(\d+) (\S) (\d+)/);
    const answer = op === "+" ? Number(a) + Number(b) : Number(a) * Number(b);
    this.response = await postComment({ body: this.marker, captchaToken: token, captchaAnswer: String(answer) });
    if (this.response.status !== 429) break;
    await new Promise((resolve) => setTimeout(resolve, 21_000));
  }
});

Then("the comment is accepted for review", async function () {
  assert.equal(this.response.status, 202, await this.response.clone().text());
  assert.equal((await this.response.json()).status, "pending");
});

Then("the comment is not publicly visible", async function () {
  const { comments } = await getJson(`/api/comments?slug=${slug}`);
  assert.ok(!comments.some((comment) => comment.body === this.marker));
});
