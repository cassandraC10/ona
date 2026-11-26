import { SparklesIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";

export function MatcherTeaser() {
  return (
    <section className="pb-20 sm:pb-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="relative overflow-hidden rounded-[2rem] bg-primary px-7 py-10 text-primary-foreground sm:px-12 sm:py-14">
          <div className="paper-grain pointer-events-none absolute inset-0 opacity-30 [mask-image:linear-gradient(to_left,black,transparent_70%)]" />
          <div className="relative grid gap-8 md:grid-cols-[1.2fr_1fr] md:items-center">
            <div>
              <Badge className="bg-primary-foreground/15 text-primary-foreground">
                <SparklesIcon strokeWidth={2} />
                Coming next
              </Badge>
              <h2 className="mt-4 font-display text-3xl font-medium leading-tight tracking-[-0.02em] sm:text-4xl">
                Tell <span className="font-wordmark">Ọ̀nà</span> about you. Get the scholarships you can actually win.
              </h2>
              <p className="mt-4 max-w-md text-primary-foreground/75">
                The matcher will read your degree, grade, field and goals, then rank every open
                scholarship with a clear reason why it fits.
              </p>
            </div>
            <div className="rounded-3xl bg-primary-foreground/10 p-5 font-mono text-[13px] leading-relaxed shadow-[0_0_0_1px_oklch(1_0_0/0.12)]">
              <p className="text-primary-foreground/60">you →</p>
              <p className="mt-1">
                Nigerian, BSc Economics, 2:1, 3 yrs work experience. Want a funded MSc in the UK or Europe.
              </p>
              <p className="mt-4 text-primary-foreground/60">
                <span className="font-wordmark">ọ̀nà</span> →
              </p>
              <p className="mt-1">
                1. Commonwealth Shared: closes in days, fits development economics
                <br />
                2. SI Global Professionals: your work experience qualifies
                <br />
                3. Erasmus Mundus GLODEP: …
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
