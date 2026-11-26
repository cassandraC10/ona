"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRightIcon, ChevronDownIcon, CircleAlertIcon, SparklesIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatusBadge } from "@/components/status-badge";
import { TARGET_COUNTRIES } from "@/data/countries";
import { NATIONALITY_OPTIONS } from "@/data/nationalities";
import type { Scholarship } from "@/data/scholarships";
import { SUBJECTS } from "@/data/subjects";
import { useNow } from "@/hooks/use-now";
import type { AiPick } from "@/lib/ai-rank";
import { track } from "@/lib/analytics";
import {
  CURRENT_LEVELS,
  DEGREE_CLASSES,
  matchScholarships,
  type CurrentLevel,
  type DegreeClassAnswer,
  type Match,
  type MatchAnswers,
} from "@/lib/match";
import { DEFAULT_ANSWERS, TARGET_LEVELS, WORK_YEARS, answersFrom, effectiveAnswers } from "@/lib/match-answers";
import { loadAnswers, saveAnswers } from "@/lib/match-storage";
import { scholarshipPath } from "@/lib/site";
import { getStatus } from "@/lib/status";
import { cn } from "@/lib/utils";

const POPULAR_COUNTRIES: string[] = [
  "United Kingdom",
  "United States",
  "Canada",
  "Germany",
  "Netherlands",
  "France",
  "Ireland",
  "China",
];
/** Open matches shown before "Show all N". */
const FIRST_MATCHES = 10;

type AiState = { status: "idle" | "loading" | "done"; picks: AiPick[] };

export function Matcher({ scholarships, aiEnabled }: { scholarships: Scholarship[]; aiEnabled: boolean }) {
  const now = useNow();
  const [answers, setAnswers] = useState<MatchAnswers>(DEFAULT_ANSWERS);
  const [submitted, setSubmitted] = useState(false);
  const [ai, setAi] = useState<AiState>({ status: "idle", picks: [] });
  const aiRequest = useRef(0);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Bring back this browser's last answers (after hydration, so server and client HTML agree).
  useEffect(() => {
    const saved = loadAnswers();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of browser storage after mount
    if (saved) setAnswers(answersFrom(saved));
  }, []);

  const set = <K extends keyof MatchAnswers>(key: K, value: MatchAnswers[K]) => {
    setAnswers((a) => ({ ...a, [key]: value }));
    // AI picks belong to the answers they were made for; changed answers hide them until the next search.
    aiRequest.current++;
    setAi({ status: "idle", picks: [] });
  };

  const askClass = answers.targetLevel !== "Undergraduate";
  const result = useMemo(
    () => (submitted ? matchScholarships(scholarships, effectiveAnswers(answers), now) : null),
    [submitted, scholarships, answers, now],
  );

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const r = matchScholarships(scholarships, effectiveAnswers(answers), now);
    setSubmitted(true);
    saveAnswers(answers);
    track("match", { level: answers.targetLevel, results: r.open.length, ai: aiEnabled && r.open.length > 1 });
    requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ block: "start" }));
    if (aiEnabled && r.open.length > 1) void askAi(answers);
  };

  // Optional AI top picks. Off entirely (no UI, no request) unless the server has a key.
  const askAi = async (a: MatchAnswers) => {
    const n = ++aiRequest.current;
    setAi({ status: "loading", picks: [] });
    let picks: AiPick[] = [];
    try {
      const res = await fetch("/api/match/rank", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ answers: a }),
      });
      if (res.ok) picks = ((await res.json()) as { picks?: AiPick[] }).picks ?? [];
    } catch {
      // Network trouble: the rule-based list already stands on its own.
    }
    if (n === aiRequest.current) setAi({ status: "done", picks });
  };

  // Popular destinations first; the rest behind "More countries". A country
  // picked from the long list stays visible (and ticked) when it's folded away.
  const [moreCountries, setMoreCountries] = useState(false);
  const visibleCountries = moreCountries
    ? [...POPULAR_COUNTRIES, ...TARGET_COUNTRIES.filter((c) => !POPULAR_COUNTRIES.includes(c))]
    : [...POPULAR_COUNTRIES, ...answers.targetCountries.filter((c) => !POPULAR_COUNTRIES.includes(c))];
  const hiddenCount = TARGET_COUNTRIES.length - visibleCountries.length;

  const toggleCountry = (c: string) =>
    set(
      "targetCountries",
      answers.targetCountries.includes(c)
        ? answers.targetCountries.filter((x) => x !== c)
        : [...answers.targetCountries, c],
    );

  return (
    <>
      <form onSubmit={onSubmit} className="mt-10 flex flex-col gap-8 rounded-3xl bg-card p-5 shadow-[0_0_0_1px_var(--border),0_1px_2px_oklch(0.2_0.04_160/0.05)] sm:p-8">
        <Question label="Your nationality">
          <PickSelect
            label="Your nationality"
            value={answers.nationality}
            onChange={(v) => set("nationality", v)}
            options={NATIONALITY_OPTIONS.map((n) => ({ value: n, label: n }))}
          />
        </Question>

        <Choices
          legend="What are you aiming for?"
          name="targetLevel"
          options={TARGET_LEVELS.map((l) => ({ value: l, label: l }))}
          value={answers.targetLevel}
          onChange={(v) => set("targetLevel", v)}
        />

        <Choices
          legend="Your highest level so far"
          name="currentLevel"
          options={CURRENT_LEVELS}
          value={answers.currentLevel}
          onChange={(v) => set("currentLevel", v as CurrentLevel)}
        />

        {askClass && (
          <Choices
            legend="Class of degree"
            name="degreeClass"
            options={DEGREE_CLASSES}
            value={answers.degreeClass ?? "studying"}
            onChange={(v) => set("degreeClass", v as DegreeClassAnswer)}
          />
        )}

        <Question label="Field of study">
          <PickSelect
            label="Field of study"
            value={answers.field}
            onChange={(v) => set("field", v as MatchAnswers["field"])}
            options={[{ value: "any", label: "Not sure / any field" }, ...SUBJECTS.map((s) => ({ value: s.value, label: s.label }))]}
          />
        </Question>

        <Choices
          legend="Years of work experience"
          name="workYears"
          options={WORK_YEARS}
          value={answers.workYears}
          onChange={(v) => set("workYears", v)}
        />

        <fieldset>
          <legend className="text-[15px] font-medium">Where would you like to study?</legend>
          <p className="mt-1 text-[13px] text-muted-foreground">Pick as many as you like.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Chip
              type="checkbox"
              name="anywhere"
              checked={answers.targetCountries.length === 0}
              onChange={() => set("targetCountries", [])}
              label="Anywhere"
            />
            {visibleCountries.map((c) => (
              <Chip
                key={c}
                type="checkbox"
                name="targetCountries"
                checked={answers.targetCountries.includes(c)}
                onChange={() => toggleCountry(c)}
                label={c}
              />
            ))}
          </div>
          <button
            type="button"
            aria-expanded={moreCountries}
            onClick={() => setMoreCountries((v) => !v)}
            className="mt-2 flex min-h-11 items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:underline"
          >
            {moreCountries ? "Fewer countries" : `More countries (${hiddenCount})`}
            <ChevronDownIcon
              className={cn("size-4 transition-transform duration-150", moreCountries && "rotate-180")}
              strokeWidth={2}
            />
          </button>
        </fieldset>

        <Button type="submit" size="lg" className="w-full sm:w-auto sm:self-start">
          Show my matches
          <ArrowRightIcon strokeWidth={2} />
        </Button>
      </form>

      <div ref={resultsRef} className="scroll-mt-20">
        {result && (
          <Results result={result} now={now} hasCountries={answers.targetCountries.length > 0} ai={ai} />
        )}
      </div>
    </>
  );
}

function Results({
  result,
  now,
  hasCountries,
  ai,
}: {
  result: ReturnType<typeof matchScholarships>;
  now: Date;
  hasCountries: boolean;
  ai: AiState;
}) {
  const [showOutside, setShowOutside] = useState(false);
  const [showAllOpen, setShowAllOpen] = useState(false);
  const { open, planAhead, outsideCountries, ruledOut } = result;

  return (
    <section aria-labelledby="matches-title" className="mt-12">
      <h2 id="matches-title" className="font-display text-3xl font-medium tracking-[-0.02em] text-balance">
        {open.length === 0
          ? "No open matches right now"
          : `${open.length} open ${open.length === 1 ? "match" : "matches"} for you`}
      </h2>
      <p className="mt-2 text-sm text-muted-foreground text-pretty">
        Ranked by fit, then by the closest deadline. Every reason comes from the scholarship&apos;s own details. Always
        confirm on the official page.
      </p>

      {open.length > 0 && <MatchList matches={showAllOpen ? open : open.slice(0, FIRST_MATCHES)} now={now} />}
      {open.length > FIRST_MATCHES && !showAllOpen && (
        <Button variant="outline" size="lg" className="mt-4 w-full tabular-nums" onClick={() => setShowAllOpen(true)}>
          Show all {open.length}
        </Button>
      )}

      {/* AI top picks: always after the rule-based list, and only when the AI step is on and worked. */}
      {ai.status === "loading" && (
        <p className="mt-8 flex items-center gap-2 text-sm text-muted-foreground" aria-live="polite">
          <SparklesIcon className="size-4 animate-pulse motion-reduce:animate-none" strokeWidth={1.75} />
          Picking your top matches…
        </p>
      )}
      {ai.status === "done" && ai.picks.length > 0 && (
        <div className="mt-10 rounded-3xl bg-secondary/60 p-5 sm:p-6" aria-live="polite">
          <h3 className="flex items-center gap-2 font-display text-xl font-medium">
            <SparklesIcon className="size-5 text-primary" strokeWidth={1.75} />
            AI&apos;s top picks for you
          </h3>
          <p className="mt-1.5 text-[13px] text-muted-foreground text-pretty">
            Chosen by AI from your matches above. Each reason is quoted from the scholarship&apos;s own details.
          </p>
          <ol className="mt-4 flex flex-col gap-3">
            {ai.picks.map((p, i) => (
              <li key={p.id} className="flex gap-3">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-card font-mono text-xs tabular-nums">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <Link
                    href={scholarshipPath(p.id)}
                    className="font-medium underline-offset-4 outline-none hover:underline focus-visible:underline"
                  >
                    {p.name}
                  </Link>
                  {p.facts.map((f) => (
                    <p key={f} className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">
                      {f}
                    </p>
                  ))}
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}

      {hasCountries && outsideCountries.length > 0 && (
        <div className="mt-6">
          <button
            type="button"
            aria-expanded={showOutside}
            onClick={() => setShowOutside((v) => !v)}
            className="flex min-h-11 items-center gap-2 text-sm font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:underline"
          >
            {outsideCountries.length} more {outsideCountries.length === 1 ? "match" : "matches"} outside your
            countries
            <ChevronDownIcon
              className={cn("size-4 transition-transform duration-150", showOutside && "rotate-180")}
              strokeWidth={2}
            />
          </button>
          {showOutside && <MatchList matches={outsideCountries} now={now} />}
        </div>
      )}

      {planAhead.length > 0 && (
        <div className="mt-12">
          <h3 className="font-display text-2xl font-medium tracking-[-0.01em]">Plan ahead: opens next round</h3>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Closed for now, but they fit you. Here&apos;s when they usually come back.
          </p>
          <MatchList matches={planAhead} now={now} />
        </div>
      )}

      {ruledOut.length > 0 && (
        <details className="group mt-12 rounded-2xl bg-muted/60 px-4">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium outline-none focus-visible:underline [&::-webkit-details-marker]:hidden">
            Not a match ({ruledOut.length}), and why
            <ChevronDownIcon className="size-4 transition-transform duration-150 group-open:rotate-180" strokeWidth={2} />
          </summary>
          <ul className="flex flex-col gap-3 pb-4">
            {ruledOut.map(({ s, reasons }) => (
              <li key={s.id} className="text-[13px] leading-relaxed">
                <Link href={scholarshipPath(s.id)} className="font-medium text-foreground underline-offset-4 hover:underline">
                  {s.name}
                </Link>
                <span className="text-muted-foreground">: {reasons.join("; ")}</span>
              </li>
            ))}
          </ul>
        </details>
      )}

      <p className="mt-10 flex items-start gap-2 text-[13px] text-muted-foreground">
        <SparklesIcon className="mt-0.5 size-3.5 shrink-0" strokeWidth={1.75} />
        {ai.status === "idle"
          ? "Your answers are saved on this phone only."
          : "Your answers are saved on this phone. For the AI picks they're sent once, with no name or contact details, to our AI provider."}
      </p>
    </section>
  );
}

function MatchList({ matches, now }: { matches: Match[]; now: Date }) {
  return (
    <ul className="mt-5 flex flex-col gap-3">
      {matches.map(({ s, reason, checks }) => (
        <li key={s.id}>
          <Link
            href={scholarshipPath(s.id)}
            className="block rounded-2xl bg-card p-4 shadow-[0_0_0_1px_var(--border)] outline-none transition-[box-shadow] duration-150 hover:shadow-[0_0_0_1px_var(--border),0_8px_20px_-8px_oklch(0.2_0.04_160/0.25)] focus-visible:ring-[3px] focus-visible:ring-ring sm:p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="font-medium leading-snug text-pretty">{s.name}</span>
              <StatusBadge status={getStatus(s, now)} />
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground text-pretty">{reason}</p>
            {checks.length > 0 && (
              <ul className="mt-3 flex flex-col gap-1.5">
                {checks.map((c) => (
                  <li key={c} className="flex gap-2 text-[13px] leading-relaxed">
                    <CircleAlertIcon className="mt-0.5 size-3.5 shrink-0 text-urgent" strokeWidth={1.75} />
                    <span>
                      <span className="font-medium">Check:</span> {c}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Question({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2.5">
      <span className="text-[15px] font-medium">{label}</span>
      {children}
    </div>
  );
}

function PickSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label} className="h-11 text-base sm:h-10 sm:text-sm">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}

function Choices<T extends string | number>({
  legend,
  name,
  options,
  value,
  onChange,
}: {
  legend: string;
  name: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <fieldset>
      <legend className="text-[15px] font-medium">{legend}</legend>
      <div className="mt-2.5 flex flex-wrap gap-2">
        {options.map((o) => (
          <Chip
            key={String(o.value)}
            type="radio"
            name={name}
            checked={value === o.value}
            onChange={() => onChange(o.value)}
            label={o.label}
          />
        ))}
      </div>
    </fieldset>
  );
}

/** A real radio/checkbox (keyboard and screen readers work as normal), drawn as a chip. */
function Chip({
  type,
  name,
  checked,
  onChange,
  label,
}: {
  type: "radio" | "checkbox";
  name: string;
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <label className="relative">
      <input type={type} name={name} checked={checked} onChange={onChange} className="peer sr-only" />
      <span className="flex h-11 cursor-pointer select-none items-center whitespace-nowrap rounded-full bg-background px-4 text-sm shadow-[0_0_0_1px_var(--input)] transition-[background-color,color,box-shadow,scale] duration-150 active:scale-[0.96] peer-checked:bg-primary peer-checked:font-medium peer-checked:text-primary-foreground peer-checked:shadow-none peer-focus-visible:ring-[3px] peer-focus-visible:ring-ring">
        {label}
      </span>
    </label>
  );
}
