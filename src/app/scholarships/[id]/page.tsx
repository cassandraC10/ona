import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ScholarshipDetail } from "@/components/scholarship-detail";
import { getRelatedPool, getScholarship, getScholarships } from "@/lib/scholarships";
import { scholarshipPath } from "@/lib/site";
import { telegramEnabled } from "@/lib/telegram/server";
import { authEnabled } from "@/lib/auth";

export async function generateStaticParams() {
  return (await getScholarships()).map((s) => ({ id: s.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const s = await getScholarship(id);
  if (!s) return {};
  const title = `${s.name}: ${s.funding === "Full" ? "fully funded" : "funded"} ${s.levels.join(", ")} in ${s.destination}`;
  const description = `${s.summary} Deadline, eligibility and how to apply, checked on the official page.`;
  return {
    title,
    description,
    alternates: { canonical: scholarshipPath(s.id) },
    openGraph: { title, description, url: scholarshipPath(s.id), type: "article" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function ScholarshipPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await getScholarship(id);
  if (!s) notFound();
  const relatedPool = await getRelatedPool(s.id);

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <ScholarshipDetail s={s} relatedPool={relatedPool} telegram={telegramEnabled()} saveEnabled={authEnabled()} />
      </main>
      <SiteFooter />
    </>
  );
}
