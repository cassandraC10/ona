"use client";

import { useState } from "react";
import { CheckIcon, LinkIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { track } from "@/lib/analytics";
import { scholarshipUrl } from "@/lib/site";
import type { Scholarship } from "@/data/scholarships";

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className="size-4">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.2c0-.1-.2-.2-.4-.3Z" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className="size-3.5">
      <path d="M17.8 3h3.1l-6.7 7.7L22 21h-6.2l-4.8-6.3L5.5 21H2.4l7.2-8.2L2 3h6.3l4.4 5.8L17.8 3Zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5Z" />
    </svg>
  );
}

export function ShareButtons({ s }: { s: Scholarship }) {
  const [copied, setCopied] = useState(false);
  const url = scholarshipUrl(s.id);
  const text = `${s.name}: ${s.funding === "Full" ? "fully funded" : "funded"} ${s.levels.join("/")} in ${s.destination}. Deadline and how to apply on Ọ̀nà:`;

  const wa = `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`;
  const x = `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button asChild variant="outline" size="sm">
        <a href={wa} target="_blank" rel="noopener noreferrer" onClick={() => track("share", { channel: "whatsapp", id: s.id })}>
          <WhatsAppIcon />
          WhatsApp
        </a>
      </Button>
      <Button asChild variant="outline" size="sm">
        <a href={x} target="_blank" rel="noopener noreferrer" onClick={() => track("share", { channel: "x", id: s.id })}>
          <XIcon />
          Post
        </a>
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            track("share", { channel: "copy", id: s.id });
            setTimeout(() => setCopied(false), 2000);
          } catch {
            /* clipboard blocked: ignore */
          }
        }}
      >
        {copied ? <CheckIcon strokeWidth={2} /> : <LinkIcon strokeWidth={1.75} />}
        {copied ? "Copied" : "Copy link"}
      </Button>
    </div>
  );
}
