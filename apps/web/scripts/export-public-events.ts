import { mkdir, rename, writeFile } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { applicationDefault, initializeApp } from "firebase-admin/app";
import { FieldPath, getFirestore } from "firebase-admin/firestore";
import { ZodError } from "zod";
import { sanitizePublicEvents } from "../src/lib/public-events-schema.ts";

// Run explicitly in CI. No credential, quota or empty-data error falls back to fixtures.
async function main() {
  if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) throw new Error("GOOGLE_APPLICATION_CREDENTIALS is required");
  initializeApp({ credential: applicationDefault() });
  const db = getFirestore();
  const rows: unknown[] = [];
  const maxEvents = Number(process.env.STATIC_MAX_EVENTS || 4000);
  if (!Number.isInteger(maxEvents) || maxEvents < 1) throw new Error("Invalid STATIC_MAX_EVENTS");
  let cursor: FirebaseFirestore.QueryDocumentSnapshot | undefined;
  while (true) {
    let query = db.collection("planning_events")
      .where("publication_status", "in", ["source_only", "verified_ai"])
      .orderBy(FieldPath.documentId()).limit(250);
    if (cursor) query = query.startAfter(cursor);
    const page = await query.get();
    rows.push(...page.docs.map((doc) => doc.data()));
    if (rows.length > maxEvents) throw new Error("Public export exceeds STATIC_MAX_EVENTS; review quota and Pages file count");
    if (page.size < 250) break;
    cursor = page.docs.at(-1);
  }
  const events = sanitizePublicEvents(rows);
  if (!events.length) throw new Error("No published events; refusing an empty production export");
  const destination = resolve(".generated/events.json");
  await mkdir(dirname(destination), { recursive: true });
  await writeFile(`${destination}.tmp`, JSON.stringify(events));
  await rename(`${destination}.tmp`, destination);
  console.log(`Exported ${events.length} public events (no subscriber collections read).`);
}
main().catch((error: unknown) => {
  // SDK/schema error details can include input data. Keep CI logs free of credentials/PII.
  console.error("Public export failed. Check credentials, Firestore access/indexes, quota and public schema; no fallback used.");
  if (error instanceof ZodError) {
    console.error("Invalid public field paths:", error.issues.slice(0, 8).map((issue) => issue.path.join(".")));
  } else if (typeof error === "object" && error !== null && "code" in error &&
             typeof error.code === "number") {
    console.error("Firestore/SDK numeric error code:", error.code);
  }
  process.exitCode = 1;
});
