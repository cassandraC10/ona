import Link from "next/link";
import { ArrowRightIcon, CheckIcon, SparklesIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const POINTS = [
  "A few quick questions, no account",
  "Ruled out only by what official pages say",
  "Anything we can't check is marked for you",
  "Closed ones you fit, so you can plan ahead",
];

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
                New
              </Badge>
              <h2 className="mt-4 font-display text-3xl font-medium leading-tight tracking-[-0.02em] text-balance sm:text-4xl">
                Tell <span className="font-wordmark">Ọ̀nà</span> about you. See the scholarships you can actually apply to.
              </h2>
              <p className="mt-4 max-w-md text-primary-foreground/75 text-pretty">
                Your nationality, degree, field and goals, matched against every scholarship on the board, with a
                reason for each.
              </p>
              <Button asChild size="lg" variant="secondary" className="mt-7">
                <Link href="/match">
                  Match me
                  <ArrowRightIcon strokeWidth={2} />
                </Link>
              </Button>
            </div>
            <ul className="flex flex-col gap-3 rounded-3xl bg-primary-foreground/10 p-5 text-[15px] shadow-[0_0_0_1px_oklch(1_0_0/0.12)]">
              {POINTS.map((p) => (
                <li key={p} className="flex gap-2.5">
                  <CheckIcon className="mt-1 size-4 shrink-0" strokeWidth={2} />
                  {p}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
