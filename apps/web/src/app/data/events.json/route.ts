import { listEvents } from "@/lib/events";
export const dynamic = "force-static";
export async function GET() {
  return Response.json(await listEvents());
}
