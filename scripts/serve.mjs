// Serves the static build the way Azure Static Web Apps does, for local tests.
// Usage: node scripts/serve.mjs [port] [--admin]
import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, resolve } from "node:path";
import { localApi } from "./local-api.mjs";

const root = resolve("dist");
const port = Number(process.argv.find((arg) => /^\d+$/.test(arg)) ?? 4321);
const admin = process.argv.includes("--admin");
const api = localApi({ admin });
const { globalHeaders } = JSON.parse(readFileSync(join(root, "staticwebapp.config.json"), "utf8"));
const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml",
  ".woff2": "font/woff2", ".woff": "font/woff", ".xml": "application/xml", ".txt": "text/plain",
};

createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  if (path.startsWith("/api/")) return api(req, res);
  if (!admin && /^\/comments(\/|$)/.test(path)) {
    res.writeHead(403, globalHeaders);
    return res.end("Forbidden");
  }
  let file = join(root, normalize(path));
  if (file.startsWith(root) && existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  const found = file.startsWith(root) && existsSync(file) && !file.endsWith("staticwebapp.config.json");
  if (!found) file = join(root, "404.html");
  res.writeHead(found ? 200 : 404, { ...globalHeaders, "Content-Type": types[extname(file)] ?? "application/octet-stream" });
  createReadStream(file).pipe(res);
}).listen(port, "127.0.0.1", () => console.log(`Serving dist at http://127.0.0.1:${port}`));
