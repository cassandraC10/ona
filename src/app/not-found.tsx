import Link from "next/link";

import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex max-w-xl flex-1 flex-col items-start justify-center gap-5 px-5 py-24 sm:px-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-urgent">404</p>
        <h1 className="font-display text-4xl font-medium tracking-[-0.02em]">This page took a wrong turn.</h1>
        <p className="text-muted-foreground">
          The scholarship may have moved or the link may be mistyped. Everything we track is on the board.
        </p>
        <Button asChild>
          <Link href="/#board">Back to the board</Link>
        </Button>
      </main>
      <SiteFooter />
    </>
  );
}
