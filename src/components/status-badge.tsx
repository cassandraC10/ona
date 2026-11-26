import { Badge } from "@/components/ui/badge";
import { statusLabel, type Status } from "@/lib/status";

const variant: Record<Status, "urgent" | "default" | "secondary" | "outline" | "muted"> = {
  closing: "urgent",
  open: "secondary",
  opening: "outline",
  varies: "outline",
  closed: "muted",
};

export function StatusBadge({ status }: { status: Status }) {
  return (
    <Badge variant={variant[status]}>
      <span
        aria-hidden
        className={
          status === "closing"
            ? "size-1.5 rounded-full bg-urgent"
            : status === "open"
              ? "size-1.5 rounded-full bg-primary"
              : status === "closed"
                ? "size-1.5 rounded-full bg-muted-foreground/50"
                : "size-1.5 rounded-full bg-muted-foreground"
        }
      />
      {statusLabel[status]}
    </Badge>
  );
}
