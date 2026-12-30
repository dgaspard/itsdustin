import { spawn } from "node:child_process";
import { readdirSync } from "node:fs";
import net from "node:net";
import { After, AfterAll, Before, BeforeAll, Status, World, setDefaultTimeout, setWorldConstructor } from "@cucumber/cucumber";
import { chromium } from "@playwright/test";

setDefaultTimeout(120_000);

export const VIEWPORTS = {
  desktop: { width: 1280, height: 900 },
  phone: { width: 390, height: 844 },
};

export const NAVBAR = 'astro-island[component-url*="NavbarIsland"] a[href]';
export const POST_BODY = "article.prose";

export const postPaths = readdirSync(new URL("../../src/content/blog/", import.meta.url))
  .filter((file) => file.endsWith(".mdx"))
  .map((file) => `/blog/${file.replace(/\.mdx$/, "")}`)
  .sort();

export const site = { baseUrl: process.env.BASE_URL, browser: null, server: null };

function freePort() {
  return new Promise((resolve, reject) => {
    const probe = net.createServer();
    probe.on("error", reject);
    probe.listen(0, "127.0.0.1", () => {
      const { port } = probe.address();
      probe.close(() => resolve(port));
    });
  });
}

async function startServer() {
  const port = await freePort();
  site.baseUrl = `http://127.0.0.1:${port}`;
  let output = "";
  site.server = spawn(
    process.execPath,
    ["scripts/serve.mjs", String(port)],
    { detached: true, stdio: ["ignore", "pipe", "pipe"] },
  );
  site.server.stdout.on("data", (chunk) => (output += chunk));
  site.server.stderr.on("data", (chunk) => (output += chunk));

  for (let attempt = 0; attempt < 120; attempt++) {
    if (site.server.exitCode !== null) break;
    try {
      if ((await fetch(site.baseUrl)).ok) return;
    } catch {
      // Not listening yet.
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`The preview server did not start. Run "pnpm build" first.\n${output}`);
}

function stopServer() {
  if (!site.server?.pid) return;
  try {
    process.kill(-site.server.pid, "SIGTERM");
  } catch {
    // Already stopped.
  }
  site.server = null;
}
process.on("exit", stopServer);

BeforeAll(async function () {
  if (!site.baseUrl) await startServer();
  site.baseUrl = new URL(site.baseUrl).origin;
  site.browser = await chromium.launch();
});

AfterAll(async function () {
  await site.browser?.close();
  stopServer();
});

export const normalizePath = (path) => (path.length > 1 ? path.replace(/\/$/, "") : path);
export const POST_LINK = '#blog a[href^="/blog/"]:not([href^="/blog/page/"])';

class SiteWorld extends World {
  viewport = VIEWPORTS.desktop;
  errors = [];

  async open(path) {
    const response = await this.page.goto(path, { waitUntil: "load" });
    this.status = response?.status();
    // The homepage renders only in the browser, so wait for its content.
    if (normalizePath(new URL(this.page.url()).pathname) === "/") {
      await this.page.locator("#hero").waitFor();
    }
    return this.status;
  }

  async listedPosts() {
    const hrefs = await this.page
      .locator(POST_LINK)
      .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
    return hrefs.map(normalizePath);
  }
}
setWorldConstructor(SiteWorld);

Before(async function () {
  this.context = await site.browser.newContext({ baseURL: site.baseUrl, viewport: this.viewport });
  this.page = await this.context.newPage();
  this.page.setDefaultTimeout(10_000);
  this.page.on("pageerror", (error) => this.errors.push(`${this.page.url()}: ${error.message}`));
  this.page.on("console", (message) => {
    if (message.type() === "error" && message.text().includes("Content Security Policy")) {
      this.errors.push(`${this.page.url()}: ${message.text()}`);
    }
  });
});

After(async function ({ result }) {
  if (result?.status === Status.FAILED && this.page && !this.page.isClosed()) {
    this.attach(await this.page.screenshot({ fullPage: true }), "image/png");
  }
  await this.context?.close();
});
