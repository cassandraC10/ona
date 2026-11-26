import { savedIds } from "@/lib/saved";
import { getCurrentUser } from "@/lib/session";

/** GET /api/saved -> { ids } for the signed-in person, or 401. Never cached. */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return new Response(null, { status: 401, headers: { "cache-control": "no-store" } });
  return Response.json({ ids: await savedIds(user.id) }, { headers: { "cache-control": "private, no-store" } });
}
