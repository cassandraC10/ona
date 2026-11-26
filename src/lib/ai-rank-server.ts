import "server-only";

import Anthropic from "@anthropic-ai/sdk";
import { sql } from "drizzle-orm";

import { db } from "@/db/client";
import { aiUsage } from "@/db/schema";
import { NATIONALITY_OPTIONS } from "@/data/nationalities";
import { SUBJECTS } from "@/data/subjects";
import {
  AI_DAILY_CAP,
  AI_MODEL,
  AI_TIMEOUT_MS,
  buildCandidates,
  outputSchema,
  validatePicks,
  type AiPick,
} from "@/lib/ai-rank";
import { CURRENT_LEVELS, DEGREE_CLASSES, matchScholarships, type MatchAnswers } from "@/lib/match";
import { effectiveAnswers } from "@/lib/match-answers";
import { getScholarships } from "@/lib/scholarships";

/** The AI step exists only when the key is set. Without it: no UI, no requests. */
export const aiRankingEnabled = () => Boolean(process.env.ANTHROPIC_API_KEY);

/**
 * Count this call against today's cap (UTC). Returns false once the cap is
 * reached. One atomic statement, so parallel requests can't overshoot it.
 */
async function takeFromDailyCap(): Promise<boolean> {
  if (!db) return false;
  const today = new Date().toISOString().slice(0, 10);
  const rows = await db
    .insert(aiUsage)
    .values({ day: today, calls: 1 })
    .onConflictDoUpdate({
      target: aiUsage.day,
      set: { calls: sql`${aiUsage.calls} + 1` },
      setWhere: sql`${aiUsage.calls} < ${AI_DAILY_CAP}`,
    })
    .returning({ calls: aiUsage.calls });
  return rows.length > 0;
}

function describe(a: MatchAnswers): string {
  const label = <T extends string>(list: { value: T; label: string }[], v: T | undefined) =>
    list.find((x) => x.value === v)?.label ?? "not given";
  return [
    `Nationality: ${NATIONALITY_OPTIONS.includes(a.nationality) ? a.nationality : "not given"}`,
    `Wants to study: ${a.targetLevel}`,
    `Highest level so far: ${label(CURRENT_LEVELS, a.currentLevel)}`,
    `Class of degree: ${a.degreeClass ? label(DEGREE_CLASSES, a.degreeClass) : "not asked"}`,
    `Field: ${a.field === "any" ? "not sure / any" : (SUBJECTS.find((s) => s.value === a.field)?.label ?? "any")}`,
    `Work experience: ${a.workYears >= 5 ? "5+" : a.workYears} years`,
    `Preferred countries: ${a.targetCountries.length ? a.targetCountries.join(", ") : "anywhere"}`,
  ].join("\n");
}

const SYSTEM = `You help African students choose which scholarships to apply to first.
You get a student's profile and a list of scholarships they already qualify for, each with numbered facts.
Pick up to 5 that fit this student best, best first. For each, give 1 or 2 fact ids that best show why it fits.
Use only the scholarship ids and fact ids provided. Do not consider anything that is not in the facts.`;

/**
 * Rank the student's rule-based matches with a small model. Never throws:
 * any problem (cap reached, timeout, refusal, bad output) returns [].
 */
export async function rankWithAi(answers: MatchAnswers): Promise<AiPick[]> {
  if (!aiRankingEnabled()) return [];
  const a = effectiveAnswers(answers);
  const result = matchScholarships(await getScholarships(), a, new Date());
  if (result.open.length < 2) return [];
  const candidates = buildCandidates(
    result.open.map((m) => m.s),
    new Date(),
  );

  try {
    if (!(await takeFromDailyCap())) return [];
    const client = new Anthropic({ timeout: AI_TIMEOUT_MS, maxRetries: 0 });
    const response = await client.messages.create({
      model: AI_MODEL,
      max_tokens: 4000,
      system: SYSTEM,
      output_config: { effort: "low", format: { type: "json_schema", schema: outputSchema(candidates) } },
      messages: [
        {
          role: "user",
          content: `Student profile:\n${describe(a)}\n\nScholarships they qualify for:\n${JSON.stringify(candidates)}`,
        },
      ],
    });
    if (response.stop_reason !== "end_turn") return [];
    const text = response.content.find((b) => b.type === "text");
    if (!text || text.type !== "text") return [];
    return validatePicks(JSON.parse(text.text), candidates);
  } catch (error) {
    if (error instanceof Anthropic.APIError) {
      console.error(`[ona] AI ranking failed: ${error.status} ${error.message}`);
    } else {
      console.error("[ona] AI ranking failed:", error);
    }
    return [];
  }
}
