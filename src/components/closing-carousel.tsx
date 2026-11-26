"use client";

import { useEffect, useRef, useState } from "react";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  GraduationCapIcon,
  MapPinIcon,
  PauseIcon,
  PlayIcon,
} from "lucide-react";

import type { Scholarship } from "@/data/scholarships";
import { countdownText, getStatus, urgency } from "@/lib/status";
import { StatusBadge } from "@/components/status-badge";
import { cn } from "@/lib/utils";

/** Auto-scroll speed in pixels per second (same pace as the old marquee). */
const SPEED = 45;
/** After someone scrolls by hand, wait this long before auto-scroll resumes. */
const RESUME_AFTER_MS = 3000;
/** Card width + gap, used by the arrow buttons. */
const STEP = 316;

const roundButton =
  "flex size-10 shrink-0 items-center justify-center rounded-full bg-card text-muted-foreground shadow-[0_0_0_1px_var(--border)] outline-none transition-colors duration-150 hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring";

export function ClosingCarousel({
  scholarships,
  now,
  onSelect,
}: {
  scholarships: Scholarship[];
  now: Date;
  onSelect: (s: Scholarship) => void;
}) {
  const [paused, setPaused] = useState(false);
  const scrollerRef = useRef<HTMLDivElement>(null);
  /** True while a mouse is over the cards or a card has keyboard focus. */
  const holdRef = useRef(false);
  /** When someone last scrolled by hand (touch, wheel, trackpad, arrows). */
  const lastManualRef = useRef(0);
  const markManual = () => {
    lastManualRef.current = performance.now();
  };
  // Everything still worth acting on, most urgent first.
  const items = [...scholarships]
    .filter((s) => getStatus(s, now) !== "closed")
    .sort((a, b) => urgency(a, now) - urgency(b, now));

  // Auto-scroll: nudge scrollLeft a little every frame. The list is rendered
  // twice, so jumping back by half its width is invisible and it loops forever.
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let pos = el.scrollLeft;
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(t) {
      const dt = Math.min(t - last, 64);
      last = t;
      const idle = t - lastManualRef.current > RESUME_AFTER_MS;
      // Pick up from wherever a hand scroll left it (browsers round scrollLeft).
      if (Math.abs(el.scrollLeft - pos) > 2) pos = el.scrollLeft;
      if (idle && !holdRef.current && !document.hidden) {
        pos += (SPEED * dt) / 1000;
        const half = el.scrollWidth / 2;
        if (pos >= half) pos -= half;
        el.scrollLeft = pos;
      }
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [paused, items.length]);

  const scrollByCard = (dir: 1 | -1) => {
    const el = scrollerRef.current;
    if (!el) return;
    markManual();
    const half = el.scrollWidth / 2;
    // Hop to the matching spot in the other copy so the arrows never hit an end.
    if (dir < 0 && el.scrollLeft < STEP) el.scrollLeft += half;
    if (dir > 0 && el.scrollLeft >= half) el.scrollLeft -= half;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * STEP, behavior: reduce ? "auto" : "smooth" });
  };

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
          <p className="hidden max-w-xs text-right text-sm text-muted-foreground lg:block">
            Swipe or use the arrows. Tap a card for the full breakdown.
          </p>
          <button
            type="button"
            onClick={() => scrollByCard(-1)}
            aria-label="Previous cards"
            className={cn(roundButton, "hidden sm:flex")}
          >
            <ChevronLeftIcon className="size-4" strokeWidth={1.75} />
          </button>
          <button
            type="button"
            onClick={() => scrollByCard(1)}
            aria-label="Next cards"
            className={cn(roundButton, "hidden sm:flex")}
          >
            <ChevronRightIcon className="size-4" strokeWidth={1.75} />
          </button>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-pressed={paused}
            aria-label={paused ? "Play scrolling cards" : "Pause scrolling cards"}
            className={roundButton}
          >
            {paused ? <PlayIcon className="size-4" strokeWidth={1.75} /> : <PauseIcon className="size-4" strokeWidth={1.75} />}
          </button>
        </div>
      </div>

      <div
        ref={scrollerRef}
        role="region"
        aria-label="Scholarships closing soonest"
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") holdRef.current = true;
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") holdRef.current = false;
        }}
        onFocus={() => (holdRef.current = true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) holdRef.current = false;
        }}
        onWheel={markManual}
        onTouchStart={markManual}
        onTouchMove={markManual}
        className="relative mt-8 overflow-x-auto overscroll-x-contain [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {/* pr-4 matches the gap, so each copy is exactly half the width. */}
        <ul className="flex w-max gap-4 py-2 pr-4">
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
