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
import { DEFAULT_NATIONALITY, NATIONALITY_OPTIONS } from "@/data/nationalities";
import type { Level, Scholarship } from "@/data/scholarships";
import { SUBJECTS } from "@/data/subjects";
import { useNow } from "@/hooks/use-now";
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
import { loadAnswers, saveAnswers } from "@/lib/match-storage";
import { scholarshipPath } from "@/lib/site";
import { getStatus } from "@/lib/status";
import { cn } from "@/lib/utils";

const TARGET_LEVELS: Level[] = ["Undergraduate", "Master's", "PhD"];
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
const WORK_YEARS = [
  { value: 0, label: "None" },
  { value: 1, label: "1 year" },
  { value: 2, label: "2 years" },
  { value: 3, label: "3 years" },
  { value: 4, label: "4 years" },
  { value: 5, label: "5+ years" },
];

const DEFAULTS: MatchAnswers = {
  nationality: DEFAULT_NATIONALITY,
  currentLevel: "bachelors",
  degreeClass: "second-upper",
  field: "any",
  workYears: 0,
  targetLevel: "Master's",
  targetCountries: [],
};

/** Keep only saved values that are still valid options (old or edited storage is ignored). */
function fromSaved(saved: Partial<MatchAnswers> | null): MatchAnswers {
  if (!saved) return DEFAULTS;
  const pick = <T,>(value: unknown, allowed: readonly T[], fallback: T): T =>
    allowed.includes(value as T) ? (value as T) : fallback;
  return {
    nationality: pick(saved.nationality, NATIONALITY_OPTIONS, DEFAULTS.nationality),
    currentLevel: pick(saved.currentLevel, CURRENT_LEVELS.map((c) => c.value), DEFAULTS.currentLevel),
    degreeClass: pick(saved.degreeClass, DEGREE_CLASSES.map((c) => c.value), DEFAULTS.degreeClass),
    field: pick(saved.field, ["any", ...SUBJECTS.map((s) => s.value)] as const, DEFAULTS.field),
    workYears: pick(saved.workYears, WORK_YEARS.map((w) => w.value), DEFAULTS.workYears),
    targetLevel: pick(saved.targetLevel, TARGET_LEVELS, DEFAULTS.targetLevel),
    targetCountries: Array.isArray(saved.targetCountries)
      ? saved.targetCountries.filter((c) => (TARGET_COUNTRIES as readonly string[]).includes(c))
      : [],
  };
}

export function Matcher({ scholarships }: { scholarships: Scholarship[] }) {
  const now = useNow();
  const [answers, setAnswers] = useState<MatchAnswers>(DEFAULTS);
  const [submitted, setSubmitted] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Bring back this browser's last answers (after hydration, so server and client HTML agree).
  useEffect(() => {
    const saved = loadAnswers();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of browser storage after mount
    if (saved) setAnswers(fromSaved(saved));
  }, []);

  const set = <K extends keyof MatchAnswers>(key: K, value: MatchAnswers[K]) =>
    setAnswers((a) => ({ ...a, [key]: value }));

  const askClass = answers.targetLevel !== "Undergraduate";
  const effective: MatchAnswers = { ...answers, degreeClass: askClass ? answers.degreeClass : undefined };
  const result = useMemo(
    () => (submitted ? matchScholarships(scholarships, effective, now) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `effective` is derived from `answers`
    [submitted, scholarships, answers, now],
  );

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const r = matchScholarships(scholarships, effective, now);
    setSubmitted(true);
    saveAnswers(answers);
    track("match", { level: answers.targetLevel, results: r.open.length, ai: false });
    requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ block: "start" }));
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
        {result && <Results result={result} now={now} hasCountries={answers.targetCountries.length > 0} />}
      </div>
    </>
  );
}

function Results({
  result,
  now,
  hasCountries,
}: {
  result: ReturnType<typeof matchScholarships>;
  now: Date;
  hasCountries: boolean;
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
        Your answers stay on this phone. Nothing is sent to Ọ̀nà.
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
