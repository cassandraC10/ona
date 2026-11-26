import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";

import { AccountNav } from "@/components/account-nav";
import { MyList } from "@/components/my-list";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { savedIds } from "@/lib/saved";
import { getScholarships } from "@/lib/scholarships";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = { title: "My list", robots: { index: false } };

export default function MyListPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
          <AccountNav current="list" />
          <h1 className="mt-6 font-display text-[clamp(2rem,5vw,3rem)] font-medium leading-[1.05] tracking-[-0.02em]">
            My list
          </h1>
          <Suspense fallback={<div className="mt-8 h-64 animate-pulse rounded-3xl bg-muted motion-reduce:animate-none" />}>
            <List />
          </Suspense>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

async function List() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in?next=/my-list");
  const [ids, all] = await Promise.all([savedIds(user.id), getScholarships()]);
  const byId = new Map(all.map((s) => [s.id, s]));
  return (
    <MyList
      items={ids.filter((id) => byId.has(id)).map((id) => byId.get(id)!)}
      gone={ids.filter((id) => !byId.has(id))}
    />
  );
}
