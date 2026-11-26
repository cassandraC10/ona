"use client";

import { useTransition } from "react";
import Link from "next/link";
import { ArrowUpRightIcon, CheckIcon, PencilIcon, TriangleAlertIcon } from "lucide-react";

import { dismissFlag } from "@/app/admin/actions";
import { formatDate } from "@/lib/status";

export type FlagView = {
  id: number;
  scholarshipId: string;
  name: string;
  officialUrl: string;
  kind: string;
  detail: string;
  createdAt: string;
};

const TITLES: Record<string, string> = {
  "dates-changed": "Dates changed on the official page",
  "dead-link": "Official link looks broken",
  unreachable: "Couldn't open the official page",
};

/** Findings from the daily source check. Nothing is changed until you edit the scholarship yourself. */
export function FlagsPanel({ flags }: { flags: FlagView[] }) {
  const [pending, startTransition] = useTransition();
  return (
    <section className="mt-8" aria-labelledby="flags-title">
      <h2 id="flags-title" className="flex items-center gap-2 font-display text-xl font-medium">
        <TriangleAlertIcon className="size-5 text-urgent" strokeWidth={1.75} />
        To review ({flags.length})
      </h2>
      <p className="mt-1 text-[13px] text-muted-foreground text-pretty">
        The daily check reads each official page. It never changes anything: open the page, edit the scholarship if
        needed, then dismiss.
      </p>
      {flags.length === 0 ? (
        <p className="mt-3 rounded-2xl bg-muted/60 px-4 py-3 text-sm">Nothing to review.</p>
      ) : (
        <ul className="mt-3 flex flex-col gap-3">
          {flags.map((f) => (
            <li key={f.id} className="rounded-2xl bg-card p-4 shadow-[0_0_0_1px_var(--border)]">
              <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-urgent">{TITLES[f.kind] ?? f.kind}</p>
              <p className="mt-1 font-medium">{f.name}</p>
              <p className="mt-1 text-sm text-muted-foreground text-pretty">{f.detail}</p>
              <p className="mt-1 text-[12px] text-muted-foreground">Found {formatDate(f.createdAt.slice(0, 10))}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <a
                  href={f.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 items-center gap-1.5 rounded-full px-3.5 text-[13px] shadow-[0_0_0_1px_var(--input)] outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring"
                >
                  Official page
                  <ArrowUpRightIcon className="size-4" strokeWidth={1.75} />
                </a>
                <Link
                  href={`/admin/scholarships/${f.scholarshipId}`}
                  className="flex h-10 items-center gap-1.5 rounded-full px-3.5 text-[13px] shadow-[0_0_0_1px_var(--input)] outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring"
                >
                  <PencilIcon className="size-4" strokeWidth={1.75} />
                  Edit
                </Link>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => startTransition(() => dismissFlag(f.id))}
                  className="flex h-10 items-center gap-1.5 rounded-full px-3.5 text-[13px] shadow-[0_0_0_1px_var(--input)] outline-none transition-[background-color,scale] duration-150 hover:bg-muted active:scale-[0.96] focus-visible:ring-[3px] focus-visible:ring-ring disabled:opacity-50"
                >
                  <CheckIcon className="size-4" strokeWidth={1.75} />
                  Dismiss
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
