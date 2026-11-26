import type { MatchAnswers } from "./match.ts";

/**
 * The matcher's answers, kept in this browser only (never sent anywhere), so
 * a returning visitor sees their last answers and sign-in can prefill the
 * profile later. Storage can be missing or blocked (private mode, full
 * storage, old browsers), so every access is wrapped and fails quietly.
 */
const KEY = "ona:match-answers:v1";

export function loadAnswers(): Partial<MatchAnswers> | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as Partial<MatchAnswers>) : null;
  } catch {
    return null;
  }
}

export function saveAnswers(answers: MatchAnswers): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(answers));
  } catch {
    // Storage unavailable: the matcher still works, it just won't remember.
  }
}
