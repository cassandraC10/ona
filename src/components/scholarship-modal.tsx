"use client";

import { ArrowUpRightIcon, CalendarClockIcon, CheckIcon, InfoIcon } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/components/status-badge";
import { VERIFIED_AT, type Scholarship } from "@/data/scholarships";
import { countdownText, formatDate, getStatus } from "@/lib/status";

export function ScholarshipModal({
  scholarship,
  now,
  onOpenChange,
}: {
  scholarship: Scholarship | null;
  now: Date;
  onOpenChange: (open: boolean) => void;
}) {
  const s = scholarship;
  return (
    <Dialog open={!!s} onOpenChange={onOpenChange}>
      <DialogContent>
        {s && (
          <>
            <div className="overflow-y-auto px-6 pb-6 pt-7 sm:px-8">
              <DialogHeader className="pr-10">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={getStatus(s, now)} />
                  <Badge variant="outline">{s.funding} funding</Badge>
                  {s.levels.map((l) => (
                    <Badge key={l} variant="muted">
                      {l}
                    </Badge>
                  ))}
                </div>
                <DialogTitle className="mt-2">{s.name}</DialogTitle>
                <DialogDescription>
                  {s.provider} · {s.destination}
                </DialogDescription>
              </DialogHeader>

              <p className="mt-5 leading-relaxed">{s.summary}</p>

              <div className="mt-6 flex gap-3 rounded-2xl bg-muted p-4">
                <CalendarClockIcon className="mt-0.5 size-5 shrink-0 text-primary" strokeWidth={1.5} />
                <div className="flex flex-col gap-1 text-sm">
                  <p className="font-medium">
                    {s.deadline ? (
                      <>
                        {s.deadlineKind === "expected"
                          ? "Expected deadline "
                          : s.deadlineKind === "varies"
                            ? "Earliest deadline "
                            : "Deadline "}
                        {formatDate(s.deadline)}
                        <span className="ml-2 font-mono text-xs font-normal tabular-nums text-muted-foreground">
                          {countdownText(s, now)}
                        </span>
                      </>
                    ) : (
                      countdownText(s, now)
                    )}
                  </p>
                  <p className="text-muted-foreground">{s.deadlineNote}</p>
                  {s.nextRound && <p className="text-muted-foreground">{s.nextRound}</p>}
                </div>
              </div>

              <div className="mt-7 grid gap-7 sm:grid-cols-2">
                <DetailList title="What it covers" items={s.covers} />
                <DetailList title="Who can apply" items={s.eligibility} />
              </div>

              <Separator className="my-7" />

              <div>
                <h3 className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                  How to apply
                </h3>
                <ol className="mt-3 flex flex-col gap-2.5">
                  {s.howToApply.map((step, i) => (
                    <li key={step} className="flex gap-3 text-sm leading-relaxed">
                      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary font-mono text-xs tabular-nums text-secondary-foreground">
                        {i + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>
                <p className="mt-5 text-sm text-muted-foreground">
                  <span className="font-medium text-foreground">Fields:</span> {s.fields}
                </p>
              </div>
            </div>

            <DialogFooter className="border-t bg-muted/50 px-6 py-4 sm:justify-between sm:px-8">
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <InfoIcon className="size-3.5" strokeWidth={1.5} />
                Checked {formatDate(VERIFIED_AT)}. Always confirm on the official page.
              </p>
              <Button asChild>
                <a href={s.officialUrl} target="_blank" rel="noopener noreferrer">
                  Official page
                  <ArrowUpRightIcon strokeWidth={2} />
                </a>
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function DetailList({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h3 className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">{title}</h3>
      <ul className="mt-3 flex flex-col gap-2">
        {items.map((item) => (
          <li key={item} className="flex gap-2.5 text-sm leading-relaxed">
            <CheckIcon className="mt-1 size-3.5 shrink-0 text-primary" strokeWidth={2} />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
