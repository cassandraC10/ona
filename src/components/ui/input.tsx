import * as React from "react";

import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-10 w-full min-w-0 rounded-full bg-card px-4 text-sm shadow-[0_0_0_1px_var(--input)] outline-none transition-[box-shadow] duration-150 placeholder:text-muted-foreground focus-visible:shadow-[0_0_0_1px_var(--primary),0_0_0_4px_var(--ring)] disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
