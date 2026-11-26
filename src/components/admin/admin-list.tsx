"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { CalendarCheckIcon, EyeIcon, EyeOffIcon, PencilIcon, SearchIcon } from "lucide-react";

import { markCheckedToday, setPublished } from "@/app/admin/actions";
import { Input } from "@/components/ui/input";
import { formatDate, todayKey } from "@/lib/status";
import { cn } from "@/lib/utils";

export type AdminRow = {
  id: string;
  name: string;
  provider: string;
  published: boolean;
  lastChecked: string;
  deadline: string | null;
  deadlineKind: string;
};

export function AdminList({ rows }: { rows: AdminRow[] }) {
  const [query, setQuery] = useState("");
  const [pending, startTransition] = useTransition();
  const q = query.trim().toLowerCase();
  const shown = q ? rows.filter((r) => `${r.name} ${r.provider} ${r.id}`.toLowerCase().includes(q)) : rows;
  const today = todayKey(new Date());
  const drafts = rows.filter((r) => !r.published).length;

  return (
    <section className="mt-8">
      <div className="flex flex-wrap items-center gap-3">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search</span>
          <SearchIcon className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" strokeWidth={1.75} />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, provider or id" className="h-11 pl-10 text-base sm:text-sm" />
        </label>
        <p className="text-sm tabular-nums text-muted-foreground">
          {rows.length} total · {drafts} hidden
        </p>
      </div>

      <ul className={cn("mt-4 flex flex-col divide-y rounded-3xl bg-card shadow-[0_0_0_1px_var(--border)]", pending && "opacity-70")}>
        {shown.map((r) => (
          <li key={r.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Link href={`/admin/scholarships/${r.id}`} className="font-medium underline-offset-4 hover:underline">
                  {r.name}
                </Link>
                {!r.published && (
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">Hidden</span>
                )}
              </div>
              <p className="mt-0.5 text-[13px] text-muted-foreground">
                {r.deadlineKind}
                {r.deadline ? ` · ${formatDate(r.deadline)}` : ""} · checked {formatDate(r.lastChecked)}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <ActionButton
                disabled={pending || r.lastChecked === today}
                onClick={() => startTransition(() => markCheckedToday(r.id))}
                icon={<CalendarCheckIcon className="size-4" strokeWidth={1.75} />}
                label={r.lastChecked === today ? "Checked today" : "Checked today?"}
              />
              <ActionButton
                disabled={pending}
                onClick={() => startTransition(() => setPublished(r.id, !r.published))}
                icon={r.published ? <EyeOffIcon className="size-4" strokeWidth={1.75} /> : <EyeIcon className="size-4" strokeWidth={1.75} />}
                label={r.published ? "Hide" : "Publish"}
              />
              <Link
                href={`/admin/scholarships/${r.id}`}
                className="flex h-10 items-center gap-1.5 rounded-full px-3.5 text-[13px] shadow-[0_0_0_1px_var(--input)] outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring"
              >
                <PencilIcon className="size-4" strokeWidth={1.75} />
                Edit
              </Link>
            </div>
          </li>
        ))}
        {shown.length === 0 && <li className="p-6 text-sm text-muted-foreground">Nothing matches “{query}”.</li>}
      </ul>
    </section>
  );
}

function ActionButton({
  onClick,
  disabled,
  icon,
  label,
}: {
  onClick: () => void;
  disabled: boolean;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex h-10 items-center gap-1.5 rounded-full px-3.5 text-[13px] shadow-[0_0_0_1px_var(--input)] outline-none transition-[background-color,scale] duration-150 hover:bg-muted active:scale-[0.96] focus-visible:ring-[3px] focus-visible:ring-ring disabled:opacity-50"
    >
      {icon}
      {label}
    </button>
  );
}
