import { Button } from "@/components/ui/button";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <a href="#top" className="flex items-baseline gap-2.5" aria-label="Ọ̀nà home">
          <span className="font-wordmark text-[24px] font-semibold leading-none tracking-[-0.01em] text-primary">
            Ọ̀nà
          </span>
          <span className="hidden text-xs text-muted-foreground sm:inline">
            the way to funded study
          </span>
        </a>
        <nav className="flex items-center gap-1">
          <Button asChild variant="ghost" size="sm">
            <a href="#closing">Closing soon</a>
          </Button>
          <Button asChild variant="outline" size="sm">
            <a href="#board">Open board</a>
          </Button>
        </nav>
      </div>
    </header>
  );
}
