import { describe, expect, it } from "vitest";
import { seedEvents } from "@/data/seed-events";
import { sanitizePublicEvents } from "./public-events-schema";

describe("public export boundary", () => {
  it("removes private and unknown fields at every object level", () => {
    const event = structuredClone(seedEvents[0]);
    const [publicEvent] = sanitizePublicEvents([{
      ...event, email: "private@example.test", private_key: "PRIVATE_SENTINEL",
      changes: { ...event.changes, subscriber: "PRIVATE_SENTINEL" },
      source_urls: { ...event.source_urls, secret: "PRIVATE_SENTINEL" },
      evidence: event.evidence.map((item) => ({ ...item, email: "PRIVATE_SENTINEL" })),
    }]);
    expect(publicEvent.title).toBe(event.title);
    expect(JSON.stringify(publicEvent)).not.toContain("PRIVATE_SENTINEL");
    expect(JSON.stringify(publicEvent)).not.toContain("private@example.test");
  });
  it("excludes withheld and unknown publication states", () => {
    expect(sanitizePublicEvents([
      { ...seedEvents[0], publication_status: "withheld" },
      { ...seedEvents[1], publication_status: "draft" },
    ])).toEqual([]);
  });
  it("preserves safe legacy slugs with repeated hyphens", () => {
    const slug = "cankaya-legacy-plan--859b0174";
    expect(sanitizePublicEvents([{ ...seedEvents[0], slug }])[0].slug).toBe(slug);
  });
  it("rejects unsafe or duplicate paths instead of silently dropping history", () => {
    expect(() => sanitizePublicEvents([{ ...seedEvents[0], slug: "../escape" }])).toThrow();
    expect(() => sanitizePublicEvents([seedEvents[0], seedEvents[0]])).toThrow();
  });
});
