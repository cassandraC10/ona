"use client";

import Link from "next/link";
import { ArrowUpRightIcon, ExpandIcon } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScholarshipBadges, ScholarshipBody } from "@/components/scholarship-body";
import { checkedOn, type Scholarship } from "@/data/scholarships";
import { formatDate } from "@/lib/status";
import { SaveButton } from "@/components/save-button";
import { scholarshipPath } from "@/lib/site";
import { track } from "@/lib/analytics";

export function ScholarshipModal({
  scholarship,
  now,
  onOpenChange,
  saveEnabled,
}: {
  scholarship: Scholarship | null;
  now: Date;
  onOpenChange: (open: boolean) => void;
  saveEnabled: boolean;
}) {
  const s = scholarship;
  return (
    <Dialog open={!!s} onOpenChange={onOpenChange}>
      <DialogContent>
        {s && (
          <>
            <div className="overflow-y-auto px-6 pb-6 pt-7 sm:px-8">
              <DialogHeader className="pr-10">
                <ScholarshipBadges s={s} now={now} />
                <DialogTitle className="mt-2">{s.name}</DialogTitle>
                <DialogDescription>
                  {s.provider} · {s.destination}
                </DialogDescription>
              </DialogHeader>
              <ScholarshipBody s={s} now={now} />
            </div>

            <DialogFooter className="border-t bg-muted/50 px-6 py-4 sm:justify-between sm:px-8">
              <p className="text-xs text-muted-foreground">
                Checked {formatDate(checkedOn(s))}. Always confirm on the official page.
              </p>
              <div className="flex flex-wrap gap-2">
                <SaveButton scholarshipId={s.id} enabled={saveEnabled} />
                <Button asChild variant="outline">
                  <Link href={scholarshipPath(s.id)}>
                    <ExpandIcon strokeWidth={1.75} />
                    Full page &amp; reminders
                  </Link>
                </Button>
                <Button asChild>
                  <a
                    href={s.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => track("official-link", { id: s.id, from: "modal" })}
                  >
                    Official page
                    <ArrowUpRightIcon strokeWidth={2} />
                  </a>
                </Button>
              </div>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
