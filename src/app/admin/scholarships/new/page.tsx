import type { Metadata } from "next";
import { Suspense } from "react";

import { ScholarshipEditor } from "@/components/admin/scholarship-editor";
import { SiteHeader } from "@/components/site-header";
import { requireAdmin } from "@/lib/admin/data";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default function NewScholarshipPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-5 pb-10 pt-10 sm:px-8">
          <Suspense fallback={<div className="mt-8 h-96 animate-pulse rounded-3xl bg-muted motion-reduce:animate-none" />}>
            <Editor />
          </Suspense>
        </div>
      </main>
    </>
  );
}

async function Editor() {
  await requireAdmin();
  return (
    <>
      <h1 className="font-display text-3xl font-medium tracking-[-0.02em]">Add a scholarship</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Only add dates you&apos;ve confirmed on the official page. New ones start hidden until you tick Published.
      </p>
      <ScholarshipEditor />
    </>
  );
}
