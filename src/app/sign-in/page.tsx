import type { Metadata } from "next";
import { Suspense } from "react";

import { GoogleSignIn } from "@/components/google-sign-in";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { authEnabled } from "@/lib/auth";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default function SignInPage() {
  const enabled = authEnabled();
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto flex max-w-md flex-col px-5 pb-24 pt-16 sm:px-8 sm:pt-24">
          <h1 className="font-display text-[clamp(2rem,5vw,2.75rem)] font-medium leading-[1.05] tracking-[-0.02em] text-balance">
            Sign in to Ọ̀nà
          </h1>
          <p className="mt-3 text-muted-foreground text-pretty">
            Save scholarships to your list and keep your profile, so matches are ready when you come back.
          </p>
          {enabled ? (
            <Suspense>
              <GoogleSignIn />
            </Suspense>
          ) : (
            <p className="mt-8 rounded-2xl bg-muted px-4 py-3 text-sm">Sign-in isn&apos;t switched on yet. Check back soon.</p>
          )}
          <p className="mt-6 text-[13px] text-muted-foreground text-pretty">
            We only get your name, email and profile picture from Google. You can delete your account at any time.
          </p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
