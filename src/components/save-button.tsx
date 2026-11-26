"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { BookmarkCheckIcon, BookmarkIcon } from "lucide-react";

import { toggleSaved } from "@/app/my-list/actions";
import { Button } from "@/components/ui/button";

/**
 * One request per page load at most, shared by every Save button on the page.
 * null = not signed in.
 */
let savedRequest: Promise<Set<string> | null> | null = null;
function loadSaved(): Promise<Set<string> | null> {
  savedRequest ??= fetch("/api/saved", { cache: "no-store" })
    .then(async (res) => (res.ok ? new Set(((await res.json()) as { ids: string[] }).ids) : null))
    .catch(() => null);
  return savedRequest;
}

/** Save to "My list". Shown only when sign-in is switched on. */
export function SaveButton({ scholarshipId, enabled }: { scholarshipId: string; enabled: boolean }) {
  const router = useRouter();
  const [saved, setSaved] = useState<boolean | null>(null);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (!enabled) return;
    let live = true;
    loadSaved().then((ids) => {
      if (!live) return;
      setSignedIn(ids !== null);
      setSaved(ids?.has(scholarshipId) ?? false);
    });
    return () => {
      live = false;
    };
  }, [enabled, scholarshipId]);

  if (!enabled) return null;

  const onClick = () => {
    if (signedIn === false) {
      router.push(`/sign-in?next=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    const next = !saved;
    setSaved(next); // show it straight away; put it back if the server says no
    startTransition(async () => {
      const result = await toggleSaved(scholarshipId, next);
      if (result === "sign-in") {
        setSaved(!next);
        router.push(`/sign-in?next=${encodeURIComponent(window.location.pathname)}`);
        return;
      }
      // Keep the shared list in step, so another button on this page agrees.
      savedRequest = loadSaved().then((ids) => {
        if (ids) {
          if (next) ids.add(scholarshipId);
          else ids.delete(scholarshipId);
        }
        return ids;
      });
    });
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      onClick={onClick}
      disabled={pending || saved === null}
      aria-pressed={saved ?? false}
    >
      {saved ? <BookmarkCheckIcon strokeWidth={1.75} className="text-primary" /> : <BookmarkIcon strokeWidth={1.75} />}
      {saved ? "Saved" : "Save"}
    </Button>
  );
}
