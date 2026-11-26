"use client";

import { useId, useState } from "react";
import { BellRingIcon, CheckCircle2Icon, LoaderCircleIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

type State = "idle" | "sending" | "done" | "error";

/**
 * Email sign-up for deadline reminders, stored in Netlify Forms (no backend).
 * Posts to /__forms.html as Netlify's Next.js runtime requires.
 */
export function ReminderForm({
  scholarshipId,
  scholarshipName,
  source,
  className,
}: {
  scholarshipId?: string;
  scholarshipName?: string;
  source: string;
  className?: string;
}) {
  const [state, setState] = useState<State>("idle");
  const [level, setLevel] = useState("Master's");
  const emailId = useId();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    data.set("level", level);
    setState("sending");
    try {
      const res = await fetch("/__forms.html", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(data as unknown as Record<string, string>).toString(),
      });
      if (!res.ok) throw new Error(String(res.status));
      setState("done");
      track("reminder-signup", { source, scholarship: scholarshipId ?? "digest" });
    } catch {
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <div className={cn("flex items-start gap-3 rounded-2xl bg-secondary p-5 text-secondary-foreground", className)} role="status">
        <CheckCircle2Icon className="mt-0.5 size-5 shrink-0" strokeWidth={1.75} />
        <div className="text-sm leading-relaxed">
          <p className="font-medium">You&apos;re on the list.</p>
          <p className="mt-0.5 opacity-80">
            {scholarshipName
              ? `We'll email you before ${scholarshipName} closes, plus the weekly closing-soon list.`
              : "Look out for the closing-soon email every Monday."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <form
      name="reminders"
      onSubmit={onSubmit}
      className={cn("flex flex-col gap-3", className)}
      aria-label={scholarshipName ? `Get a reminder for ${scholarshipName}` : "Get deadline reminders"}
    >
      <input type="hidden" name="form-name" value="reminders" />
      <input type="hidden" name="scholarship" value={scholarshipId ?? "weekly-digest"} />
      <input type="hidden" name="source" value={source} />
      <p className="hidden">
        <label>
          Don&apos;t fill this out: <input name="bot-field" tabIndex={-1} autoComplete="off" />
        </label>
      </p>

      <div className="grid gap-2.5 sm:grid-cols-[1fr_170px_auto]">
        <label htmlFor={emailId} className="sr-only">
          Email address
        </label>
        <Input id={emailId} name="email" type="email" required autoComplete="email" placeholder="you@example.com" />
        <Select value={level} onValueChange={setLevel}>
          <SelectTrigger aria-label="Your target level">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="Undergraduate">Undergraduate</SelectItem>
              <SelectItem value="Master's">Master&apos;s</SelectItem>
              <SelectItem value="PhD">PhD</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
        <Button type="submit" disabled={state === "sending"}>
          {state === "sending" ? (
            <LoaderCircleIcon className="animate-spin" strokeWidth={2} />
          ) : (
            <BellRingIcon strokeWidth={2} />
          )}
          Remind me
        </Button>
      </div>
      <p className={cn("text-xs", state === "error" ? "text-destructive" : "text-muted-foreground")} aria-live="polite">
        {state === "error"
          ? "That didn't go through. Check your connection and try again."
          : "Free. The Monday list plus reminders for what you pick. Unsubscribe anytime."}
      </p>
    </form>
  );
}
