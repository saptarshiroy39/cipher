import * as React from "react";
import { cn } from "@/lib/cn";

function Badge({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="badge"
      className={cn(
        "inline-flex h-7 w-fit shrink-0 items-center justify-center gap-1.5 rounded-md bg-foreground/10 px-2.5 text-xs font-medium tracking-widest whitespace-nowrap text-primary uppercase backdrop-blur-md transition-colors hover:bg-foreground/15",
        className,
      )}
      {...props}
    />
  );
}

export { Badge };
