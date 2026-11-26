import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ScholarshipDetail } from "@/components/scholarship-detail";
import { getScholarship, scholarships } from "@/data/scholarships";
import { scholarshipPath } from "@/lib/site";

export function generateStaticParams() {
  return scholarships.map((s) => ({ id: s.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const s = getScholarship(id);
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
  const s = getScholarship(id);
  if (!s) notFound();

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <ScholarshipDetail id={s.id} />
      </main>
      <SiteFooter />
    </>
  );
}
