import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";

import { ScholarshipEditor } from "@/components/admin/scholarship-editor";
import { SiteHeader } from "@/components/site-header";
import { getScholarshipRow, requireAdmin } from "@/lib/admin/data";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default function EditScholarshipPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-5 pb-10 pt-10 sm:px-8">
          <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-muted motion-reduce:animate-none" />}>
            <Editor params={params} />
          </Suspense>
        </div>
      </main>
    </>
  );
}

async function Editor({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const row = await getScholarshipRow(id);
  if (!row) notFound();
  return (
    <>
      <h1 className="font-display text-3xl font-medium tracking-[-0.02em]">{row.name}</h1>
      <p className="mt-2 text-sm">
        <a href={row.officialUrl} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">
          Open the official page
        </a>
      </p>
      <ScholarshipEditor initial={row} />
    </>
  );
}
