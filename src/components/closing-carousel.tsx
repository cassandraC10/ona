"use client";

import { useState } from "react";
import { GraduationCapIcon, MapPinIcon, PauseIcon, PlayIcon } from "lucide-react";

import { scholarships, type Scholarship } from "@/data/scholarships";
import { countdownText, getStatus, urgency } from "@/lib/status";
import { StatusBadge } from "@/components/status-badge";
import { cn } from "@/lib/utils";

export function ClosingCarousel({
  now,
  onSelect,
}: {
  now: Date;
  onSelect: (s: Scholarship) => void;
}) {
  const [paused, setPaused] = useState(false);
  // Everything still worth acting on, most urgent first.
  const items = [...scholarships]
    .filter((s) => getStatus(s, now) !== "closed")
    .sort((a, b) => urgency(a, now) - urgency(b, now));

  return (
    <section id="closing" className="scroll-mt-20 py-14 sm:py-20">
      <div className="mx-auto flex max-w-6xl items-end justify-between gap-6 px-5 sm:px-8">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-urgent">On the clock</p>
          <h2 className="mt-2 font-display text-3xl font-medium tracking-[-0.02em] sm:text-4xl">
            Closing soonest
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <p className="hidden max-w-xs text-right text-sm text-muted-foreground sm:block">
            Hover to pause. Tap a card for the full breakdown.
          </p>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-pressed={paused}
            aria-label={paused ? "Play scrolling cards" : "Pause scrolling cards"}
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-card text-muted-foreground shadow-[0_0_0_1px_var(--border)] outline-none transition-colors duration-150 hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring"
          >
            {paused ? <PlayIcon className="size-4" strokeWidth={1.75} /> : <PauseIcon className="size-4" strokeWidth={1.75} />}
          </button>
        </div>
      </div>

      <div
        className="group relative mt-8 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]"
        style={{ ["--marquee-duration" as string]: `${items.length * 7}s` }}
      >
        <ul
          className="flex w-max animate-marquee gap-4 py-2 group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]"
          style={paused ? { animationPlayState: "paused" } : undefined}
        >
          {[...items, ...items].map((s, i) => {
            const dup = i >= items.length;
            const status = getStatus(s, now);
            return (
              <li key={`${s.id}-${i}`} aria-hidden={dup || undefined}>
                <button
                  type="button"
                  tabIndex={dup ? -1 : 0}
                  onClick={() => onSelect(s)}
                  className="flex h-full w-[300px] flex-col gap-5 rounded-3xl bg-card p-5 text-left shadow-[0_0_0_1px_var(--border),0_1px_2px_oklch(0.2_0.04_160/0.05)] outline-none transition-[box-shadow,translate] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_0_0_1px_var(--border),0_12px_28px_-10px_oklch(0.2_0.04_160/0.25)] focus-visible:ring-[3px] focus-visible:ring-ring"
                >
                  <div className="flex items-center justify-between gap-2">
                    <StatusBadge status={status} />
                    <span
                      className={cn(
                        "font-mono text-xs tabular-nums",
                        status === "closing" ? "text-urgent" : "text-muted-foreground",
                      )}
                    >
                      {countdownText(s, now)}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <p className="text-xs text-muted-foreground">{s.provider}</p>
                    <h3 className="font-display text-xl font-medium leading-snug tracking-[-0.01em]">
                      {s.name}
                    </h3>
                  </div>
                  <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <MapPinIcon className="size-3.5" strokeWidth={1.5} />
                      {s.destination}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <GraduationCapIcon className="size-3.5" strokeWidth={1.5} />
                      {s.levels.join(" · ")}
                    </span>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
