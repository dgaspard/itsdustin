import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Given, Then, When } from "@cucumber/cucumber";
import { NAVBAR, POST_BODY, POST_LINK, VIEWPORTS, normalizePath, postPaths } from "../support/world.js";
import { isShown } from "../support/visible.js";

const MAX_PAGES = 50;

Given("I am visiting on a {word}", async function (device) {
  assert.ok(VIEWPORTS[device], `Unknown device "${device}"`);
  await this.page.setViewportSize(VIEWPORTS[device]);
});

When("I open the homepage", async function () {
  await this.open("/");
});

Then("the page loads successfully", function () {
  assert.equal(this.status, 200);
});

Then("the following sections are visible with content:", async function (table) {
  const missing = [];
  for (const [id] of table.raw()) {
    if (!(await isShown(this.page.locator(`section#${id}`)))) missing.push(id);
  }
  assert.deepEqual(missing, [], `Missing or empty sections: ${missing.join(", ")}`);
});

Then("the navigation bar is visible", async function () {
  assert.ok(await isShown(this.page.locator(NAVBAR), { requireText: false }), "Navigation bar is not visible");
});

Then("the page fits the screen width", async function () {
  const overflow = await this.page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  assert.ok(overflow <= 1, `Page is ${overflow}px wider than the screen`);
});

Then("no script errors occurred", function () {
  assert.deepEqual(this.errors, []);
});

When("I browse every page of the blog list", async function () {
  this.listed = [];
  let path = "/blog";
  for (let i = 0; path && i < MAX_PAGES; i++) {
    assert.equal(await this.open(path), 200, `${path} did not load`);
    assert.ok(await isShown(this.page.locator(POST_LINK)), `No posts visible on ${path}`);
    this.listed.push(...(await this.listedPosts()));
    const next = this.page.locator('#blog a[href^="/blog/page/"]').filter({ hasText: "Next" });
    path = (await next.count()) ? await next.getAttribute("href") : null;
  }
});

When("I page through the posts on the homepage", async function () {
  this.listed = await this.listedPosts();
  const next = this.page.locator("#blog button").filter({ hasText: "Next" });
  for (let i = 0; i < MAX_PAGES && (await next.count()); i++) {
    const first = (await this.listedPosts())[0];
    await next.click();
    await this.page.locator(`#blog a[href="${first}"]`).waitFor({ state: "detached" });
    this.listed.push(...(await this.listedPosts()));
  }
});

Then("every published post is listed", function () {
  assert.ok(postPaths.length > 0, "No posts found in src/content/blog");
  assert.deepEqual([...this.listed].sort(), postPaths);
});

When("I open every published post", async function () {
  this.posts = [];
  for (const path of postPaths) {
    const status = await this.open(path);
    const missing = [];
    if (status !== 200) missing.push(`page (HTTP ${status})`);
    else {
      const parts = { title: "h1", body: POST_BODY, comments: "#comments form" };
      for (const [name, selector] of Object.entries(parts)) {
        if (!(await isShown(this.page.locator(selector)))) missing.push(name);
      }
    }
    const brokenImages = await this.page.locator(`${POST_BODY} img`).evaluateAll(async (images) => {
      const broken = [];
      for (const image of images) {
        image.loading = "eager";
        try {
          await image.decode();
        } catch {
          broken.push(image.getAttribute("src"));
        }
      }
      return broken;
    });
    this.posts.push({ path, missing, brokenImages });
  }
});

Then("each post shows a title, a body, and the comments section", function () {
  assert.ok(this.posts.length > 0);
  assert.deepEqual(
    this.posts.filter((post) => post.missing.length).map((post) => `${post.path}: ${post.missing.join(", ")}`),
    [],
  );
});

Then("each post's images load", function () {
  assert.deepEqual(
    this.posts.flatMap((post) => post.brokenImages.map((src) => `${post.path}: ${src}`)),
    [],
  );
});

When("I open the first post listed", async function () {
  await this.page.locator(POST_LINK).first().click();
  await this.page.waitForURL("**/blog/**");
});

Then("I am on a post page", async function () {
  assert.ok(postPaths.includes(normalizePath(new URL(this.page.url()).pathname)));
  assert.ok(await isShown(this.page.locator(POST_BODY)), "Post body is not visible");
});

When("I go back to the blog list", async function () {
  await this.page.locator('#blog > div a[href="/blog"]').first().click();
  await this.page.waitForURL(/\/blog\/?$/);
});

Then("I am on the blog list", async function () {
  assert.ok(await isShown(this.page.locator(POST_LINK)), "Blog list is not visible");
});

When("I open a page that does not exist", async function () {
  await this.open("/this-page-does-not-exist");
});

Then("I see the not-found page with a way home", async function () {
  assert.equal(this.status, 404);
  assert.ok(await isShown(this.page.locator("h2")), "Not-found heading is not visible");
  assert.ok(await isShown(this.page.locator('body > div a[href="/"]')), "No link home on the not-found page");
});

When("I open the AI Security series from the navigation bar", async function () {
  await this.page.locator(`${NAVBAR}[href="/ai-security"]`).click();
  await this.page.waitForURL(/\/ai-security\/?$/);
});

Then("the series lists every post that belongs to it", async function () {
  const expected = postPaths.filter((path) => {
    const file = new URL(`../../src/content${path}.mdx`, import.meta.url);
    const frontmatter = readFileSync(file, "utf8").split(/^---$/m)[1] ?? "";
    return /^series:\s*["']?ai-security["']?\s*$/m.test(frontmatter);
  });
  const links = this.page.locator('#ai-security a[href^="/blog/"]');
  assert.ok(await isShown(links), "No series posts visible");
  const listed = await links.evaluateAll((all) => all.map((link) => link.getAttribute("href")));
  assert.deepEqual(listed.map(normalizePath).sort(), expected);
});
