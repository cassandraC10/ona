"use client";

import { ArrowDownIcon, ShieldCheckIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Scholarship } from "@/data/scholarships";
import { formatDate, getStatus, isAcceptingNow } from "@/lib/status";

export function Hero({
  scholarships,
  verifiedAt,
  now,
}: {
  scholarships: Scholarship[];
  verifiedAt: string;
  now: Date;
}) {
  const live = scholarships.filter((s) => isAcceptingNow(s, now)).length;
  const closing = scholarships.filter((s) => getStatus(s, now) === "closing").length;
  const full = scholarships.filter((s) => s.funding === "Full").length;

  const stats = [
    { value: live, label: "open right now" },
    { value: closing, label: "closing in 30 days" },
    { value: full, label: "fully funded" },
  ];

  return (
    <section id="top" className="relative overflow-hidden">
      <div className="paper-grain pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
      <div className="relative mx-auto max-w-6xl px-5 pb-16 pt-16 sm:px-8 sm:pb-24 sm:pt-24">
        <p className="flex w-fit items-center gap-2 rounded-full bg-card px-3 py-1.5 text-xs text-muted-foreground shadow-[0_0_0_1px_var(--border)] animate-in fade-in slide-in-from-bottom-1 duration-500">
          <ShieldCheckIcon className="size-3.5 text-primary" strokeWidth={1.75} />
          {scholarships.length} scholarships checked on official pages · {formatDate(verifiedAt)}
        </p>

        <h1 className="mt-7 max-w-4xl font-display text-[clamp(2.6rem,7vw,5.25rem)] font-medium leading-[0.98] tracking-[-0.03em] animate-in fade-in slide-in-from-bottom-2 duration-700 fill-mode-both delay-100">
          Your degree abroad,{" "}
          <em className="font-normal italic text-primary">fully funded.</em>
        </h1>

        <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground animate-in fade-in slide-in-from-bottom-2 duration-700 fill-mode-both delay-200">
          Scholarships that Nigerian and African students can actually apply to, with real
          deadlines from official pages, not recycled blog posts.
        </p>

        <div className="mt-9 flex flex-wrap items-center gap-3 animate-in fade-in slide-in-from-bottom-2 duration-700 fill-mode-both delay-300">
          <Button asChild size="lg">
            <a href="#board">
              See what&apos;s open
              <ArrowDownIcon strokeWidth={2} />
            </a>
          </Button>
          <Button asChild size="lg" variant="outline">
            <a href="#closing">What&apos;s closing soon</a>
          </Button>
        </div>

        <dl className="mt-16 grid max-w-2xl grid-cols-3 gap-6 animate-in fade-in duration-700 fill-mode-both delay-500">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col gap-1">
              <dt className="order-2 text-[13px] leading-snug text-muted-foreground">{s.label}</dt>
              <dd className="order-1 font-display text-4xl font-medium tabular-nums tracking-tight sm:text-5xl">
                {s.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
