import assert from "node:assert/strict";
import { Then, When } from "@cucumber/cucumber";
import { normalizePath, postPaths, site } from "../support/world.js";

// Sites that refuse automated requests answer with these codes even when the page exists.
const BLOCKED = new Set([401, 403, 405, 429, 999]);
const USER_AGENT = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36";

let crawl;

async function status(url, { external = false } = {}) {
  try {
    const response = await fetch(url, {
      redirect: "follow",
      headers: external ? { "user-agent": USER_AGENT, accept: "text/html,*/*" } : {},
      signal: AbortSignal.timeout(20_000),
    });
    await response.body?.cancel();
    return response.status;
  } catch (error) {
    return error.cause?.code ?? error.name;
  }
}

const isOk = (code) => typeof code === "number" && code < 400;

async function checkAll(entries, check) {
  const queue = [...entries];
  const results = [];
  const worker = async () => {
    while (queue.length) {
      const [url, from] = queue.shift();
      results.push({ url, from, code: await check(url) });
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
  return results;
}

const describe = ({ url, from, code }) => `${url} (${code}) on ${from}`;

When("I collect the links and images from every page", async function () {
  if (crawl) return;
  const found = { internal: new Map(), external: new Map(), invalid: [], anchors: [], ids: new Map() };
  const queue = ["/", "/blog", ...postPaths];
  const seen = new Set(queue);
  const ownHosts = new Set([new URL(site.baseUrl).host]);

  while (queue.length) {
    const path = queue.shift();
    await this.open(path);
    const page = await this.page.evaluate(() => ({
      canonical: document.querySelector('link[rel="canonical"]')?.href,
      links: [...document.querySelectorAll("a")].map((a) => a.getAttribute("href")),
      images: [
        ...[...document.querySelectorAll("img")].map((img) => img.getAttribute("src")),
        document.querySelector('meta[property="og:image"]')?.content,
      ].filter(Boolean),
      ids: [...document.querySelectorAll("[id]")].map((element) => element.id),
    }));
    found.ids.set(normalizePath(new URL(path, site.baseUrl).pathname), new Set(page.ids));
    // Absolute links to the production domain are checked against the site under test.
    if (page.canonical) ownHosts.add(new URL(page.canonical).host);

    for (const raw of [...page.links, ...page.images]) {
      const href = raw?.trim();
      if (!href || href === "#") {
        found.invalid.push(`Empty link on ${path}`);
        continue;
      }
      if (href.startsWith("mailto:")) {
        if (!/^mailto:[^@\s]+@[^@\s]+\.[^@\s?]+/.test(href)) found.invalid.push(`${href} on ${path}`);
        continue;
      }
      if (href.startsWith("tel:") || href.startsWith("data:")) continue;
      const url = URL.parse(href, site.baseUrl + path);
      if (!url || !["http:", "https:"].includes(url.protocol)) {
        found.invalid.push(`${href} on ${path}`);
        continue;
      }
      const hash = decodeURIComponent(url.hash.slice(1));
      url.hash = "";
      if (ownHosts.has(url.host)) {
        const target = normalizePath(url.pathname) + url.search;
        if (!found.internal.has(target)) found.internal.set(target, path);
        if (hash) found.anchors.push({ target: normalizePath(url.pathname), hash, from: path });
        const isPage = !/\.[a-z0-9]+$/i.test(url.pathname);
        if (isPage && !seen.has(target)) {
          seen.add(target);
          queue.push(target);
        }
      } else if (!found.external.has(url.href)) {
        found.external.set(url.href, path);
      }
    }
  }
  assert.ok(found.internal.size > 0, "No internal links were found");
  crawl = found;
});

Then("every link has a valid address", function () {
  assert.deepEqual(crawl.invalid, []);
});

Then("every internal link and image loads", async function () {
  const results = await checkAll(crawl.internal, (target) => status(site.baseUrl + target));
  const broken = results.filter(({ code }) => !isOk(code)).map(describe);
  for (const { target, hash, from } of crawl.anchors) {
    if (crawl.ids.has(target) && !crawl.ids.get(target).has(hash)) broken.push(`${target}#${hash} (no such anchor) on ${from}`);
  }
  this.log(`Checked ${results.length} internal links and images`);
  assert.deepEqual(broken, []);
});

Then("no external link is broken", { timeout: 300_000 }, async function () {
  const results = await checkAll(crawl.external, async (url) => {
    const code = await status(url, { external: true });
    return isOk(code) || BLOCKED.has(code) ? code : status(url, { external: true });
  });
  const blocked = results.filter(({ code }) => BLOCKED.has(code)).map(describe);
  if (blocked.length) console.log(`\nCould not verify (site blocks automated checks):\n  ${blocked.join("\n  ")}`);
  this.log(`Checked ${results.length} external links and images`);
  assert.deepEqual(results.filter(({ code }) => !isOk(code) && !BLOCKED.has(code)).map(describe), []);
});
