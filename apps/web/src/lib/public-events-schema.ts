import { z } from "zod";

// Explicit allowlist: unknown fields are stripped at every object boundary.
const publicUrl = z.string().url().refine((value) => /^https?:\/\//.test(value));
const metric = z.object({
  old_value: z.union([z.string(), z.number()]).nullable(),
  new_value: z.union([z.string(), z.number()]).nullable(),
  unit: z.string().nullish(),
  evidence_ids: z.array(z.string()),
});
export const publicEventSchema = z.object({
  id: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9]+(?:-+[a-z0-9]+)*$/),
  source_kind: z.enum(["aski", "council"]),
  source_type: z.string(),
  title: z.string(),
  summary: z.string(),
  stage: z.enum(["council_approved", "on_appeal", "appeal_ended", "expired", "withdrawn"]),
  event_date: z.string(),
  appeal_start_date: z.string().nullish(),
  appeal_end_date: z.string().nullish(),
  district: z.string(),
  neighborhood: z.string().nullish(),
  parcels: z.array(z.string()),
  plan_scales: z.array(z.string()),
  categories: z.array(z.enum(["construction_conditions", "land_use", "plan_note", "public_infrastructure", "transportation", "procedural"])),
  impact_score: z.number(),
  publication_status: z.enum(["source_only", "verified_ai"]),
  source_urls: z.object({
    primary: z.union([publicUrl, z.literal("")]),
    plan_note: publicUrl.nullish(),
    council_decision: publicUrl.nullish(),
    plan_sheet: publicUrl.nullish(),
  }),
  changes: z.object({ function: metric, emsal: metric, taks: metric, yencok: metric, density: metric }),
  evidence: z.array(z.object({
    id: z.string(), document_url: publicUrl, page: z.number().nullish(),
    paragraph: z.number().nullish(), excerpt: z.string().nullish(),
    field_names: z.array(z.string()),
  })),
  linked_event_ids: z.array(z.string()),
  link_confidence: z.number().nullish(),
  source_updated_at: z.string().nullish(),
  created_at: z.string().nullable().transform((value) => value || ""),
  updated_at: z.string().nullable().transform((value) => value || ""),
});

export function sanitizePublicEvents(records: unknown[]) {
  const events = records
    .filter((record) => {
      const status = (record as { publication_status?: string } | null)?.publication_status;
      return status === "source_only" || status === "verified_ai";
    })
    .map((record) => publicEventSchema.parse(record));
  const slugs = new Set<string>();
  const ids = new Set<string>();
  for (const event of events) {
    if (slugs.has(event.slug) || ids.has(event.id)) throw new Error("Duplicate public event id or slug");
    slugs.add(event.slug);
    ids.add(event.id);
  }
  return events;
}
