import { afterEach, describe, expect, it, vi } from "vitest";
import { seedEvents } from "@/data/seed-events";
import { listEvents, getEventBySlug } from "./events";
import { existsSync, readFileSync } from "node:fs";
vi.mock("node:fs", () => ({ existsSync: vi.fn(), readFileSync: vi.fn() }));
afterEach(() => { vi.unstubAllEnvs(); vi.resetAllMocks(); });
describe("static snapshot reads", () => {
  it("exports every public record beyond the old 200 limit, retaining disabled district history", async () => {
    vi.stubEnv("STATIC_DATA_SOURCE", "snapshot");
    const records = Array.from({ length: 251 }, (_, i) => ({
      ...seedEvents[0], id: `event-${i}`, slug: `event-${i}`, district: i === 250 ? "Polatlı" : "Çankaya",
    }));
    vi.mocked(existsSync).mockReturnValue(true);
    vi.mocked(readFileSync).mockReturnValue(JSON.stringify([...records, {
      ...seedEvents[1], slug: "withheld-event", publication_status: "withheld",
    }]));
    expect(await listEvents()).toHaveLength(251);
    expect((await getEventBySlug("event-250"))?.district).toBe("Polatlı");
    expect(await getEventBySlug("withheld-event")).toBeNull();
  });
  it("fails closed when a production snapshot is missing or empty", async () => {
    vi.stubEnv("STATIC_DATA_SOURCE", "snapshot");
    vi.mocked(existsSync).mockReturnValue(false);
    await expect(listEvents()).rejects.toThrow("snapshot missing");
    vi.mocked(existsSync).mockReturnValue(true);
    vi.mocked(readFileSync).mockReturnValue("[]");
    await expect(listEvents()).rejects.toThrow("snapshot is empty");
  });
});
