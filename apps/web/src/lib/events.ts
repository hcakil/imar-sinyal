import { seedEvents } from "@/data/seed-events";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { sanitizePublicEvents } from "./public-events-schema";
import type { EventFilters, PlanningEvent } from "./types";

function loadEvents(): PlanningEvent[] {
  const source = process.env.STATIC_DATA_SOURCE || "fixtures";
  if (source === "snapshot") {
    const file = resolve(process.cwd(), ".generated/events.json");
    if (!existsSync(file)) throw new Error("Public snapshot missing; run pnpm export:data first");
    const events = sanitizePublicEvents(JSON.parse(readFileSync(file, "utf8")));
    if (!events.length) throw new Error("Public snapshot is empty");
    return events;
  }
  if (source !== "fixtures" || (process.env.CI === "true" && process.env.NODE_ENV !== "test")) {
    throw new Error("CI builds require STATIC_DATA_SOURCE=snapshot");
  }
  return sanitizePublicEvents(structuredClone(seedEvents));
}

function matches(event: PlanningEvent, filters: EventFilters): boolean {
  if (event.publication_status === "withheld") return false;
  if (filters.district && event.district !== filters.district) return false;
  if (filters.stage && event.stage !== filters.stage) return false;
  if (filters.category && !event.categories.includes(filters.category)) return false;
  if (filters.minImpact && event.impact_score < filters.minImpact) return false;
  if (filters.fromDate && event.event_date < filters.fromDate) return false;
  if (filters.toDate && event.event_date > filters.toDate) return false;
  if (filters.query) {
    const haystack = [
      event.title,
      event.summary,
      event.district,
      event.neighborhood,
      ...event.parcels,
    ]
      .filter(Boolean)
      .join(" ")
      .toLocaleLowerCase("tr-TR");
    if (!haystack.includes(filters.query.toLocaleLowerCase("tr-TR"))) return false;
  }
  return true;
}

export async function listEvents(
  filters: EventFilters = {},
  limit = Number.POSITIVE_INFINITY,
): Promise<PlanningEvent[]> {
  const events = loadEvents();

  return events
    .filter((event) => matches(event, filters))
    .sort(
      (a, b) =>
        b.event_date.localeCompare(a.event_date) ||
        b.impact_score - a.impact_score,
    )
    .slice(0, limit);
}

export async function getEventBySlug(
  slug: string,
): Promise<PlanningEvent | null> {
  return (await listEvents()).find((event) => event.slug === slug) ?? null;
}

export async function getEventsByIds(ids: string[]): Promise<PlanningEvent[]> {
  if (!ids.length) return [];
  const all = await listEvents();
  return all.filter((event) => ids.includes(event.id));
}

export async function eventDistricts(): Promise<string[]> {
  const events = await listEvents();
  return [...new Set(events.map((event) => event.district))].sort((a, b) =>
    a.localeCompare(b, "tr-TR"),
  );
}
