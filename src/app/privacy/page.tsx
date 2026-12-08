import type { Metadata } from "next";
import Link from "next/link";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What Ọ̀nà collects, why, and how to delete it.",
};

const UPDATED = "8 December 2026";

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <article className="mx-auto max-w-2xl px-5 pb-24 pt-12 sm:px-8 sm:pt-16">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-primary">Privacy</p>
          <h1 className="mt-3 font-display text-[clamp(2rem,5vw,3rem)] font-medium leading-[1.05] tracking-[-0.02em] text-balance">
            What we collect, and why
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">Last updated {UPDATED}</p>

          <div className="mt-10 flex flex-col gap-8 text-[15px] leading-relaxed text-pretty [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-medium [&_ul]:mt-2 [&_ul]:list-disc [&_ul]:pl-5 [&_li]:mt-1">
            <p>
              Ọ̀nà helps students find scholarships. We collect as little as we can, we never sell your data, and
              we never show ads. This page follows the spirit of Nigeria&apos;s Data Protection Act (NDPA) 2023.
            </p>

            <section>
              <h2>Browsing and Match me</h2>
              <ul>
                <li>You can use the board and Match me without an account.</li>
                <li>Your Match me answers are saved in your own browser only. They are not sent to us.</li>
                <li>
                  We count visits with Umami, a privacy-friendly analytics tool hosted in the EU. It uses no
                  cookies and doesn&apos;t identify you. It tells us things like how many people visited and which
                  pages and buttons were used.
                </li>
              </ul>
            </section>

            <section>
              <h2>If you sign in with Google</h2>
              <ul>
                <li>Google shares your name, email address and profile picture with us. Nothing else.</li>
                <li>
                  We store your profile (nationality, level, field and countries you&apos;d like to study in) and
                  the scholarships you save, so they&apos;re there when you come back.
                </li>
                <li>We use this only to show you matching scholarships and your list.</li>
              </ul>
            </section>

            <section>
              <h2>Reminders</h2>
              <ul>
                <li>
                  If you leave your email for reminders, we store the email and what you asked to be reminded
                  about.
                </li>
                <li>
                  If you use our Telegram bot, we store your Telegram chat ID and what you follow, so we can send
                  reminders. Send <code>/stop</code> to the bot to stop and delete this.
                </li>
              </ul>
            </section>

            <section>
              <h2>Where it&apos;s kept</h2>
              <p>
                The site is hosted by Netlify and the data is stored in a Neon Postgres database. Both are
                providers we use to run Ọ̀nà; they don&apos;t use your data for anything else.
              </p>
            </section>

            <section>
              <h2>Deleting your data</h2>
              <ul>
                <li>
                  Signed in? Go to <Link href="/account">Your profile</Link> and tap <b>Delete my account</b>. This
                  removes your account, profile and saved scholarships straight away.
                </li>
                <li>Telegram: send <code>/stop</code> to @ona_scholarships_bot.</li>
                <li>Browser answers: clear this site&apos;s data in your browser settings.</li>
              </ul>
            </section>

            <section>
              <h2>Changes</h2>
              <p>If we change what we collect, we&apos;ll update this page and the date at the top.</p>
            </section>
          </div>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
