import { aiRankingEnabled, rankWithAi } from "@/lib/ai-rank-server";
import { answersFrom } from "@/lib/match-answers";

/**
 * POST /api/match/rank  { answers }  ->  { picks }
 *
 * Off (404) unless ANTHROPIC_API_KEY is set. The server reruns the rules
 * itself, so the browser can only send answers, never scholarship ids.
 */
export async function POST(request: Request) {
  if (!aiRankingEnabled()) return new Response(null, { status: 404 });
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ picks: [] }, { status: 400 });
  }
  const picks = await rankWithAi(answersFrom((body as { answers?: unknown })?.answers));
  return Response.json({ picks }, { headers: { "cache-control": "no-store" } });
}
