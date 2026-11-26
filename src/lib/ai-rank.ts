/**
 * The AI ranking step's pure parts (no network, testable with Node).
 *
 * The model never writes its own reasons. Each candidate gets numbered facts
 * copied from the scholarship's own fields; the model may only return
 * candidate ids and fact ids from that list, and validatePicks() drops
 * anything else. What the user sees is our text, word for word.
 */
import type { Scholarship } from "../data/scholarships.ts";
import { deadlineLine } from "./status.ts";

export const AI_DAILY_CAP = 300;
export const AI_TIMEOUT_MS = 9_000;
export const AI_MODEL = "claude-haiku-5-5";
export const AI_MAX_PICKS = 5;
/** Candidates sent to the model (the rule-based order, best first). */
export const AI_MAX_CANDIDATES = 25;

export interface Fact {
  id: string;
  text: string;
}
export interface Candidate {
  id: string;
  name: string;
  facts: Fact[];
}
export interface AiPick {
  id: string;
  name: string;
  /** Quoted from the scholarship's own fields */
  facts: string[];
}

/** Numbered facts from a scholarship's own fields. Ids look like "c3f2". */
export function buildCandidates(scholarships: Scholarship[], now: Date): Candidate[] {
  return scholarships.slice(0, AI_MAX_CANDIDATES).map((s, i) => {
    const texts = [
      s.summary,
      `Deadline: ${deadlineLine(s, now)}`,
      `Fields: ${s.fields}`,
      ...s.covers.map((c) => `Covers: ${c}`),
      ...s.eligibility.map((e) => `Eligibility: ${e}`),
    ];
    return {
      id: s.id,
      name: s.name,
      facts: texts.map((text, j) => ({ id: `c${i + 1}f${j + 1}`, text })),
    };
  });
}

/** JSON schema for the model's answer: only these candidate and fact ids are allowed. */
export function outputSchema(candidates: Candidate[]) {
  return {
    type: "object",
    properties: {
      picks: {
        type: "array",
        items: {
          type: "object",
          properties: {
            id: { type: "string", enum: candidates.map((c) => c.id) },
            facts: {
              type: "array",
              items: { type: "string", enum: candidates.flatMap((c) => c.facts.map((f) => f.id)) },
            },
          },
          required: ["id", "facts"],
          additionalProperties: false,
        },
      },
    },
    required: ["picks"],
    additionalProperties: false,
  };
}

/**
 * Keep only picks whose id is a candidate and whose facts belong to that same
 * candidate. Duplicates and empty picks are dropped; at most AI_MAX_PICKS, with
 * at most two facts each.
 */
export function validatePicks(raw: unknown, candidates: Candidate[]): AiPick[] {
  const picks = (raw as { picks?: unknown })?.picks;
  if (!Array.isArray(picks)) return [];
  const byId = new Map(candidates.map((c) => [c.id, c]));
  const seen = new Set<string>();
  const out: AiPick[] = [];
  for (const p of picks) {
    const id = (p as { id?: unknown })?.id;
    const factIds = (p as { facts?: unknown })?.facts;
    if (typeof id !== "string" || seen.has(id) || !Array.isArray(factIds)) continue;
    const c = byId.get(id);
    if (!c) continue;
    const facts = [...new Set(factIds)]
      .map((f) => c.facts.find((x) => x.id === f)?.text)
      .filter((t): t is string => typeof t === "string")
      .slice(0, 2);
    if (facts.length === 0) continue;
    seen.add(id);
    out.push({ id, name: c.name, facts });
    if (out.length === AI_MAX_PICKS) break;
  }
  return out;
}
