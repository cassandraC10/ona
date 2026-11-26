import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { PlusIcon } from "lucide-react";

import { AdminList } from "@/components/admin/admin-list";
import { FlagsPanel } from "@/components/admin/flags-panel";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { listAllScholarships, requireAdmin } from "@/lib/admin/data";
import { listOpenFlags } from "@/lib/source-check-server";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default function AdminPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-5xl px-5 pb-20 pt-10 sm:px-8">
          <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-muted motion-reduce:animate-none" />}>
            <AdminHome searchParams={searchParams} />
          </Suspense>
        </div>
      </main>
    </>
  );
}

async function AdminHome({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const [rows, flags, { saved }] = await Promise.all([listAllScholarships(), listOpenFlags(), searchParams]);
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-primary">Admin</p>
          <h1 className="mt-2 font-display text-3xl font-medium tracking-[-0.02em]">Scholarships</h1>
        </div>
        <Button asChild>
          <Link href="/admin/scholarships/new">
            <PlusIcon strokeWidth={2} />
            Add scholarship
          </Link>
        </Button>
      </div>
      {saved && (
        <p role="status" className="mt-6 rounded-2xl bg-secondary/70 px-4 py-3 text-sm">
          Saved <b>{saved}</b>. The public pages show the change now.
        </p>
      )}
      <FlagsPanel
        flags={flags.map((f) => ({ ...f, createdAt: f.createdAt.toISOString() }))}
      />
      <AdminList rows={rows.map((r) => ({
        id: r.id,
        name: r.name,
        provider: r.provider,
        published: r.published,
        lastChecked: r.lastChecked,
        deadline: r.deadline,
        deadlineKind: r.deadlineKind,
      }))} />
    </>
  );
}
