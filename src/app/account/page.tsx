import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AccountForm } from "@/components/account-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCurrentUser, getProfile, isAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "Your profile", robots: { index: false } };

export default function AccountPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-5 pb-20 pt-10 sm:px-8 sm:pt-16">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-primary">Your account</p>
          <h1 className="mt-3 font-display text-[clamp(2rem,5vw,3rem)] font-medium leading-[1.05] tracking-[-0.02em]">
            Your profile
          </h1>
          <p className="mt-3 max-w-xl text-muted-foreground text-pretty">
            Tell us what you&apos;re looking for. We use it to match you with scholarships, and nothing else.
          </p>
          {/* Reading the session needs the request, so it streams in behind this boundary. */}
          <Suspense fallback={<div className="mt-8 h-96 animate-pulse rounded-3xl bg-muted motion-reduce:animate-none" />}>
            <Account />
          </Suspense>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

async function Account() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in?next=/account");
  const profile = await getProfile(user.id);
  return (
    <>
      {isAdmin(user) && (
        <p className="mt-6 text-sm">
          <Link href="/admin" className="font-medium text-primary underline underline-offset-4">
            Open the admin screen
          </Link>
        </p>
      )}
      <AccountForm user={user} profile={profile} />
    </>
  );
}
