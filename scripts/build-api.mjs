// Bundles the API into a self-contained Azure Functions app in api/dist.
import { build } from "esbuild";
import { readdirSync, rmSync, writeFileSync } from "node:fs";

const slugs = readdirSync("src/content/blog").filter((f) => f.endsWith(".mdx")).map((f) => f.replace(/\.mdx$/, ""));
rmSync("api/dist", { recursive: true, force: true });
await build({
  entryPoints: ["api/src/index.ts"],
  outfile: "api/dist/index.js",
  bundle: true,
  platform: "node",
  target: "node22",
  format: "cjs",
  external: ["@azure/functions-core"],
  define: { POST_SLUGS: JSON.stringify(slugs) },
  logLevel: "warning",
});
writeFileSync("api/dist/package.json", JSON.stringify({ name: "comments-api", private: true, main: "index.js" }));
writeFileSync("api/dist/host.json", JSON.stringify({ version: "2.0" }));
