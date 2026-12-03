import type { MetadataRoute } from "next";
import { listEvents } from "@/lib/events";
export const dynamic = "force-static";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = ["", "/degisiklikler", "/bulten", "/gizlilik", "/kullanim-kosullari",
    ...(await listEvents()).map((event) => `/degisiklik/${event.slug}`)];
  return paths.map((path) => ({ url: `https://imarsinyal.com${path}/` }));
}
