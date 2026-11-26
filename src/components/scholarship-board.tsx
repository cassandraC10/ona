"use client";

import { useMemo, useState } from "react";
import { ArrowUpRightIcon, SearchIcon, SearchXIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/status-badge";
import type { Level, Region, Scholarship } from "@/data/scholarships";
import { SUBJECTS, isAnyField, matchesSubject, subjectSearchText, tagsOf, type Subject } from "@/data/subjects";
import { deadlineLine, getStatus, urgency, type Status } from "@/lib/status";
import { cn } from "@/lib/utils";
import { track } from "@/lib/analytics";

const ALL = "all";
const levels: Level[] = ["Undergraduate", "Master's", "PhD"];
const regions: Region[] = ["UK", "Europe", "Africa", "Asia", "North America", "Oceania", "Nigeria", "Multiple"];
const statusFilters: { value: string; label: string; match: Status[] }[] = [
  { value: ALL, label: "Any status", match: [] },
  { value: "live", label: "Open now", match: ["closing", "open", "varies"] },
  { value: "closing", label: "Closing in 30 days", match: ["closing"] },
  { value: "opening", label: "Opening soon", match: ["opening"] },
  { value: "closed", label: "Closed (next round)", match: ["closed"] },
];

export function ScholarshipBoard({
  scholarships,
  now,
  onSelect,
}: {
  scholarships: Scholarship[];
  now: Date;
  onSelect: (s: Scholarship) => void;
}) {
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState<string>(ALL);
  const [region, setRegion] = useState<string>(ALL);
  const [funding, setFunding] = useState<string>(ALL);
  const [status, setStatus] = useState<string>(ALL);
  const [subject, setSubject] = useState<string>(ALL);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const statusMatch = statusFilters.find((f) => f.value === status)?.match ?? [];
    return scholarships
      .filter((s) => {
        if (q) {
          const hay = [s.name, s.provider, s.destination, s.fields, s.summary, subjectSearchText(tagsOf(s))]
            .join(" ")
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (level !== ALL && !s.levels.includes(level as Level)) return false;
        if (region !== ALL && s.region !== region) return false;
        if (funding !== ALL && s.funding !== funding) return false;
        if (statusMatch.length && !statusMatch.includes(getStatus(s, now))) return false;
        if (subject !== ALL && !matchesSubject(tagsOf(s), subject as Subject)) return false;
        return true;
      })
      // With a field chosen, show scholarships made for that field before "any subject" ones.
      .sort((a, b) => {
        if (subject !== ALL) {
          const fieldRank = Number(isAnyField(tagsOf(a))) - Number(isAnyField(tagsOf(b)));
          if (fieldRank !== 0) return fieldRank;
        }
        return urgency(a, now) - urgency(b, now);
      });
  }, [scholarships, query, level, region, funding, status, subject, now]);

  const hasFilters = query || [level, region, funding, status, subject].some((v) => v !== ALL);
  const reset = () => {
    setQuery("");
    setLevel(ALL);
    setRegion(ALL);
    setFunding(ALL);
    setStatus(ALL);
    setSubject(ALL);
  };

  return (
    <section id="board" className="scroll-mt-20 pb-20 pt-6 sm:pb-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-primary">The board</p>
            <h2 className="mt-2 font-display text-3xl font-medium tracking-[-0.02em] sm:text-4xl">
              Every scholarship, in one place
            </h2>
          </div>
          <p className="text-sm tabular-nums text-muted-foreground" aria-live="polite">
            Showing {filtered.length} of {scholarships.length}
          </p>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-[1.5fr_repeat(5,1fr)]">
          <label className="relative sm:col-span-2 lg:col-span-3 xl:col-span-1">
            <span className="sr-only">Search scholarships</span>
            <SearchIcon
              className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              strokeWidth={1.75}
            />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search: Germany, PhD, health…"
              className="pl-10"
            />
          </label>
          <Select value={subject} onValueChange={setSubject}>
            <SelectTrigger aria-label="Field of study">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value={ALL}>Any field</SelectItem>
                {SUBJECTS.map((f) => (
                  <SelectItem key={f.value} value={f.value}>
                    {f.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <FilterSelect label="Level" value={level} onChange={setLevel} all="Any level" options={levels} />
          <FilterSelect label="Region" value={region} onChange={setRegion} all="Any region" options={regions} />
          <FilterSelect
            label="Funding"
            value={funding}
            onChange={setFunding}
            all="Any funding"
            options={["Full", "Partial"]}
            format={(v) => `${v} funding`}
          />
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger aria-label="Status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {statusFilters.map((f) => (
                  <SelectItem key={f.value} value={f.value}>
                    {f.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div className="mt-6 overflow-hidden rounded-3xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_oklch(0.2_0.04_160/0.05)]">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-3 px-6 py-20 text-center">
              <SearchXIcon className="size-8 text-muted-foreground" strokeWidth={1.25} />
              <p className="font-display text-xl">No scholarships match those filters</p>
              <p className="max-w-sm text-sm text-muted-foreground">
                Try a wider region or level. More sources are coming as the board grows.
              </p>
              <Button variant="outline" size="sm" onClick={reset} className="mt-2">
                Clear filters
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-6">Scholarship</TableHead>
                  <TableHead className="hidden md:table-cell">Destination</TableHead>
                  <TableHead className="hidden lg:table-cell">Level</TableHead>
                  <TableHead className="hidden sm:table-cell">Funding</TableHead>
                  <TableHead className="hidden sm:table-cell">Deadline</TableHead>
                  <TableHead className="hidden pr-6 text-right sm:table-cell">
                    <span className="sr-only">Official link</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((s) => {
                  const st = getStatus(s, now);
                  return (
                    <TableRow
                      key={s.id}
                      tabIndex={0}
                      onClick={() => onSelect(s)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onSelect(s);
                        }
                      }}
                      aria-label={`View details for ${s.name}`}
                      className={cn(
                        "cursor-pointer outline-none focus-visible:bg-muted",
                        st === "closed" && "text-muted-foreground",
                      )}
                    >
                      <TableCell className="max-w-[300px] pl-6 pr-6 sm:pr-4">
                        <p className="font-medium text-foreground">{s.name}</p>
                        <p className="mt-0.5 truncate text-[13px] text-muted-foreground">{s.summary}</p>
                        <div className="mt-2.5 flex flex-wrap items-center gap-2 sm:hidden">
                          <StatusBadge status={st} />
                          <span className="font-mono text-xs tabular-nums text-muted-foreground">
                            {deadlineLine(s, now)}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="hidden max-w-[170px] text-[13px] leading-snug md:table-cell">{s.destination}</TableCell>
                      <TableCell className="hidden lg:table-cell">
                        <div className="flex flex-wrap gap-1">
                          {s.levels.map((l) => (
                            <Badge key={l} variant="muted">
                              {l === "Undergraduate" ? "BSc" : l}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <Badge variant={s.funding === "Full" ? "secondary" : "outline"}>{s.funding}</Badge>
                      </TableCell>
                      <TableCell className="hidden whitespace-nowrap sm:table-cell">
                        <div className="flex flex-col items-start gap-1.5">
                          <StatusBadge status={st} />
                          <span className="font-mono text-xs tabular-nums text-muted-foreground">
                            {deadlineLine(s, now)}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="hidden pr-6 text-right sm:table-cell">
                        <a
                          href={s.officialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => {
                            e.stopPropagation();
                            track("official-link", { id: s.id, from: "board" });
                          }}
                          onKeyDown={(e) => e.stopPropagation()}
                          aria-label={`Official page for ${s.name}`}
                          className="inline-flex size-10 items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 hover:bg-secondary hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring outline-none"
                        >
                          <ArrowUpRightIcon className="size-[18px]" strokeWidth={1.75} />
                        </a>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </div>

        {hasFilters && filtered.length > 0 && (
          <div className="mt-4 flex justify-end">
            <Button variant="ghost" size="sm" onClick={reset}>
              Clear filters
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  all,
  options,
  format = (v) => v,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  all: string;
  options: string[];
  format?: (v: string) => string;
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectItem value={ALL}>{all}</SelectItem>
          {options.map((o) => (
            <SelectItem key={o} value={o}>
              {format(o)}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
