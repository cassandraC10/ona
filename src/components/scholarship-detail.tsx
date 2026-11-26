"use client";

import Link from "next/link";
import { ArrowLeftIcon, ArrowUpRightIcon, BellRingIcon, SendIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ScholarshipBadges, ScholarshipBody } from "@/components/scholarship-body";
import { SaveButton } from "@/components/save-button";
import { ShareButtons } from "@/components/share-buttons";
import { ReminderForm } from "@/components/reminder-form";
import { StatusBadge } from "@/components/status-badge";
import { checkedOn, type Scholarship } from "@/data/scholarships";
import { useNow } from "@/hooks/use-now";
import { track } from "@/lib/analytics";
import { scholarshipPath } from "@/lib/site";
import { BOT_USERNAME } from "@/lib/telegram/bot";
import { pickRelated } from "@/lib/related";
import { countdownText, formatDate, getStatus } from "@/lib/status";

export function ScholarshipDetail({
  s,
  relatedPool,
  telegram,
  saveEnabled,
}: {
  s: Scholarship;
  relatedPool: Scholarship[];
  /** Show the Telegram button only once the bot is set up */
  telegram: boolean;
  saveEnabled: boolean;
}) {
  const now = useNow();
  const status = getStatus(s, now);
  const related = pickRelated(s, relatedPool, now);

  return (
    <article className="mx-auto max-w-3xl px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
      <Link
        href="/#board"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" strokeWidth={1.75} />
        All scholarships
      </Link>

      <header className="mt-6">
        <ScholarshipBadges s={s} now={now} />
        <h1 className="mt-4 font-display text-[clamp(2rem,5vw,3rem)] font-medium leading-[1.05] tracking-[-0.02em]">
          {s.name}
        </h1>
        <p className="mt-3 text-muted-foreground">
          {s.provider} · {s.destination}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button asChild size="lg">
            <a
              href={s.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("official-link", { id: s.id, from: "page" })}
            >
              Official page
              <ArrowUpRightIcon strokeWidth={2} />
            </a>
          </Button>
          <SaveButton scholarshipId={s.id} enabled={saveEnabled} />
          <ShareButtons s={s} />
        </div>
      </header>

      <ScholarshipBody s={s} now={now} />

      {status !== "closed" || s.nextRound ? (
        <section className="mt-10 rounded-3xl bg-card p-6 shadow-[0_0_0_1px_var(--border)] sm:p-7" aria-labelledby="remind-title">
          <h2 id="remind-title" className="flex items-center gap-2 font-display text-xl font-medium">
            <BellRingIcon className="size-5 text-primary" strokeWidth={1.75} />
            {status === "closed" ? "Tell me when it reopens" : "Remind me before it closes"}
          </h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            We&apos;ll email you ahead of the deadline, plus the Monday closing-soon list.
          </p>
          <ReminderForm scholarshipId={s.id} scholarshipName={s.name} source="scholarship-page" className="mt-5" />
          {telegram && (
            <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 border-t pt-5">
              <span className="text-sm text-muted-foreground">Prefer Telegram?</span>
              <Button asChild variant="outline">
                <a href={`https://t.me/${BOT_USERNAME}?start=${s.id}`} target="_blank" rel="noopener noreferrer">
                  <SendIcon strokeWidth={1.75} />
                  Get Telegram reminders
                </a>
              </Button>
            </div>
          )}
        </section>
      ) : null}

      <p className="mt-8 text-xs text-muted-foreground">
        Checked against the official page on {formatDate(checkedOn(s))}. Ọ̀nà is not affiliated with {s.provider}.
        Always confirm details on the official page, and never pay anyone to apply.
      </p>

      {related.length > 0 && (
        <section className="mt-14" aria-labelledby="related-title">
          <h2 id="related-title" className="font-display text-2xl font-medium tracking-[-0.01em]">
            Also worth a look
          </h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-3">
            {related.map((o) => (
              <li key={o.id}>
                <Link
                  href={scholarshipPath(o.id)}
                  className="flex h-full flex-col gap-3 rounded-2xl bg-card p-4 shadow-[0_0_0_1px_var(--border)] outline-none transition-[box-shadow] duration-150 hover:shadow-[0_0_0_1px_var(--border),0_8px_20px_-8px_oklch(0.2_0.04_160/0.25)] focus-visible:ring-[3px] focus-visible:ring-ring"
                >
                  <StatusBadge status={getStatus(o, now)} />
                  <span className="font-medium leading-snug">{o.name}</span>
                  <span className="mt-auto font-mono text-xs tabular-nums text-muted-foreground">
                    {countdownText(o, now)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
