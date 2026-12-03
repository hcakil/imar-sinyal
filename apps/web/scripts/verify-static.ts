import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { sanitizePublicEvents } from "../src/lib/public-events-schema.ts";
const root = "out";
for (const file of ["index.html", "degisiklikler/index.html", "bulten/index.html", "404.html", "healthz.json", "sitemap.xml", "robots.txt"]) {
  assert(existsSync(join(root, file)), `Missing static output: ${file}`);
}
const events = sanitizePublicEvents(JSON.parse(readFileSync(join(root, "data/events.json"), "utf8")));
assert(events.length > 0, "Empty event feed");
for (const event of events) {
  const html = readFileSync(join(root, "degisiklik", event.slug, "index.html"), "utf8");
  assert(html.includes(`https://imarsinyal.com/degisiklik/${event.slug}`), "Missing detail canonical");
}
assert(!readFileSync(join(root, "bulten/index.html"), "utf8").includes('<form'), "Newsletter must be disabled");
assert(!existsSync(join(root, "_worker.js")), "Unexpected server runtime");
assert(!existsSync(join(root, "api")), "Archived APIs must not be deployed");
const forbidden = ["-----BEGIN PRIVATE KEY-----", "FIREBASE_PRIVATE_KEY", "private_key_id", "secret-build-canary-582d3"];
for (const key of ["FIREBASE_PRIVATE_KEY", "RESEND_API_KEY", "GEMINI_API_KEY", "UNSUBSCRIBE_SECRET", "CLOUDFLARE_API_TOKEN"]) {
  const value = process.env[key];
  if (value && value.length >= 12) forbidden.push(value, JSON.stringify(value).slice(1, -1));
}
let files = 0;
function inspect(directory: string) {
  for (const name of readdirSync(directory)) {
    const file = join(directory, name);
    if (statSync(file).isDirectory()) { inspect(file); continue; }
    files++;
    assert(statSync(file).size <= 25 * 1024 * 1024, "Pages asset exceeds 25 MiB");
    if (!/\.(html|js|json|txt|xml|css)$/.test(name)) continue;
    const content = readFileSync(file, "utf8");
    assert(!forbidden.some((value) => content.includes(value)), "Sensitive content in static output");
    assert(!content.includes("/api/subscribers") && !content.includes('api_host:"/ingest"'), "Unexpected server dependency");
  }
}
inspect(root);
assert(files <= 20000, "Pages free file limit exceeded");
console.log(`Static output verified: ${events.length} detail URLs, ${files} files; no API runtime or secret markers.`);
