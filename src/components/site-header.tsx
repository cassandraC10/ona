import Link from "next/link";
import { CircleUserRoundIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { authEnabled } from "@/lib/auth";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link href="/" className="flex items-baseline gap-2.5" aria-label="Ọ̀nà home">
          <span className="font-wordmark text-[24px] font-semibold leading-none tracking-[-0.01em] text-primary">
            Ọ̀nà
          </span>
          <span className="hidden text-xs text-muted-foreground sm:inline">
            the way to funded study
          </span>
        </Link>
        <nav className="flex items-center gap-1">
          <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
            <Link href="/#board">Board</Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link href="/match">Match me</Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href="/#reminders">Get reminders</Link>
          </Button>
          {/* A plain link (no session read), so every page stays static and fast. /account handles sign-in. */}
          {authEnabled() && (
            <Link
              href="/account"
              aria-label="Your account"
              className="ml-1 flex size-10 items-center justify-center rounded-full text-muted-foreground outline-none transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring"
            >
              <CircleUserRoundIcon className="size-[22px]" strokeWidth={1.5} />
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
