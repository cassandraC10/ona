import Link from "next/link";

import { cn } from "@/lib/utils";

/** Switch between the two signed-in pages. */
export function AccountNav({ current }: { current: "list" | "profile" }) {
  const tab = (href: string, label: string, active: boolean) => (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-11 items-center rounded-full px-4 text-sm outline-none transition-colors duration-150 focus-visible:ring-[3px] focus-visible:ring-ring",
        active ? "bg-primary font-medium text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
      )}
    >
      {label}
    </Link>
  );
  return (
    <nav aria-label="Your account" className="flex gap-1">
      {tab("/my-list", "My list", current === "list")}
      {tab("/account", "Profile", current === "profile")}
    </nav>
  );
}
