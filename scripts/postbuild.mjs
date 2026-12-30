// Finishes the static build: records the deployed commit and allows the
// exact inline scripts Astro emitted in the content security policy.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const dist = "dist";
const hashes = new Set();
for (const file of readdirSync(dist, { recursive: true })) {
  if (!file.endsWith(".html")) continue;
  const html = readFileSync(join(dist, file), "utf8");
  for (const [, attrs, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/\bsrc=/.test(attrs) || /application\/(ld\+)?json/.test(attrs) || !body) continue;
    hashes.add(`'sha256-${createHash("sha256").update(body).digest("base64")}'`);
  }
}

const configPath = join(dist, "staticwebapp.config.json");
const config = readFileSync(configPath, "utf8").replace("SCRIPT_HASHES", [...hashes].sort().join(" "));
writeFileSync(configPath, config);

writeFileSync(
  join(dist, "version.json"),
  JSON.stringify({ commit: process.env.BUILD_COMMIT || "local", builtAt: new Date().toISOString() }),
);
