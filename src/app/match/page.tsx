import type { Metadata } from "next";

import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Matcher } from "@/components/matcher";
import { aiRankingEnabled } from "@/lib/ai-rank-server";
import { getScholarships } from "@/lib/scholarships";

export const metadata: Metadata = {
  title: "Match me: scholarships you can apply to",
  description:
    "Answer six quick questions and see which verified scholarships fit your nationality, degree, field and goals, with a reason for each. No account needed.",
  alternates: { canonical: "/match" },
};

export default async function MatchPage() {
  const scholarships = await getScholarships();
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-5 pb-20 pt-10 sm:px-8 sm:pt-16">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-primary">Matcher</p>
          <h1 className="mt-3 font-display text-[clamp(2.2rem,6vw,3.5rem)] font-medium leading-[1.02] tracking-[-0.03em] text-balance">
            Find the scholarships you can actually apply to
          </h1>
          <p className="mt-4 max-w-xl text-muted-foreground text-pretty">
            A few quick questions, no account needed. Matches use only what each official page says, and anything we
            can&apos;t check for you is marked so you can confirm it.
          </p>
          <Matcher scholarships={scholarships} aiEnabled={aiRankingEnabled()} />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
