"use client";

import { useTransition } from "react";
import Link from "next/link";
import { BookmarkIcon, XIcon } from "lucide-react";

import { removeSaved } from "@/app/my-list/actions";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import type { Scholarship } from "@/data/scholarships";
import { useNow } from "@/hooks/use-now";
import { scholarshipPath } from "@/lib/site";
import { deadlineLine, getStatus, urgency } from "@/lib/status";
import { cn } from "@/lib/utils";

/** Saved scholarships, soonest deadline first. */
export function MyList({ items, gone }: { items: Scholarship[]; gone: string[] }) {
  const now = useNow();
  const [pending, startTransition] = useTransition();
  const sorted = [...items].sort((a, b) => urgency(a, now) - urgency(b, now));

  if (items.length === 0 && gone.length === 0) {
    return (
      <div className="mt-8 flex flex-col items-start gap-4 rounded-3xl bg-card p-6 shadow-[0_0_0_1px_var(--border)]">
        <BookmarkIcon className="size-6 text-muted-foreground" strokeWidth={1.5} />
        <p className="text-pretty">
          Nothing saved yet. Tap <b>Save</b> on any scholarship to keep it here, with its deadline.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button asChild>
            <Link href="/#board">Browse scholarships</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/match">Match me</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <p className="mt-2 text-sm tabular-nums text-muted-foreground">
        {items.length} saved · soonest deadline first
      </p>
      <ul className={cn("mt-6 flex flex-col gap-3", pending && "opacity-70")}>
        {sorted.map((s) => (
          <li key={s.id} className="flex items-start gap-2 rounded-2xl bg-card p-4 shadow-[0_0_0_1px_var(--border)] sm:p-5">
            <Link href={scholarshipPath(s.id)} className="min-w-0 flex-1 outline-none focus-visible:underline">
              <StatusBadge status={getStatus(s, now)} />
              <p className="mt-2 font-medium leading-snug text-pretty">{s.name}</p>
              <p className="mt-1 font-mono text-xs tabular-nums text-muted-foreground">{deadlineLine(s, now)}</p>
            </Link>
            <RemoveButton name={s.name} onRemove={() => startTransition(() => removeSaved(s.id))} disabled={pending} />
          </li>
        ))}
        {gone.map((id) => (
          <li key={id} className="flex items-center gap-2 rounded-2xl bg-muted/60 p-4 text-sm text-muted-foreground">
            <span className="flex-1">A saved scholarship is no longer listed on Ọ̀nà.</span>
            <RemoveButton name="this item" onRemove={() => startTransition(() => removeSaved(id))} disabled={pending} />
          </li>
        ))}
      </ul>
    </>
  );
}

function RemoveButton({ name, onRemove, disabled }: { name: string; onRemove: () => void; disabled: boolean }) {
  return (
    <button
      type="button"
      onClick={onRemove}
      disabled={disabled}
      aria-label={`Remove ${name} from my list`}
      className="flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground outline-none transition-[background-color,color,scale] duration-150 hover:bg-muted hover:text-foreground active:scale-[0.96] focus-visible:ring-[3px] focus-visible:ring-ring disabled:opacity-50"
    >
      <XIcon className="size-[18px]" strokeWidth={1.75} />
    </button>
  );
}
