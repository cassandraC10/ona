"use client";

import { useState } from "react";

import { Hero } from "@/components/hero";
import { ClosingCarousel } from "@/components/closing-carousel";
import { ScholarshipBoard } from "@/components/scholarship-board";
import { ScholarshipModal } from "@/components/scholarship-modal";
import { MatcherTeaser } from "@/components/matcher-teaser";
import { RemindersSection } from "@/components/reminders-section";
import type { Scholarship } from "@/data/scholarships";
import { useNow } from "@/hooks/use-now";

export function Explorer() {
  const now = useNow();
  const [selected, setSelected] = useState<Scholarship | null>(null);

  return (
    <>
      <Hero now={now} />
      <ClosingCarousel now={now} onSelect={setSelected} />
      <ScholarshipBoard now={now} onSelect={setSelected} />
      <RemindersSection />
      <MatcherTeaser />
      <ScholarshipModal
        scholarship={selected}
        now={now}
        onOpenChange={(open) => !open && setSelected(null)}
      />
    </>
  );
}
