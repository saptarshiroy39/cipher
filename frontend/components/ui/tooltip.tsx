"use client";

import type { ReactNode } from "react";
import { Tooltip as TooltipPrimitive } from "@animate-ui/react/primitives/radix-ui/tooltip";

function TooltipProvider({ children }: { children: ReactNode }) {
  return (
    <TooltipPrimitive.Provider data-slot="tooltip-provider" delayDuration={0}>
      {children}
    </TooltipPrimitive.Provider>
  );
}

function Tooltip({ children }: { children: ReactNode }) {
  return (
    <TooltipPrimitive.Root data-slot="tooltip" followCursor>
      {children}
    </TooltipPrimitive.Root>
  );
}

function TooltipTrigger({ children }: { children: ReactNode }) {
  return (
    <TooltipPrimitive.Trigger data-slot="tooltip-trigger" asChild>
      {children}
    </TooltipPrimitive.Trigger>
  );
}

function TooltipContent({ children }: { children: ReactNode }) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        side="top"
        sideOffset={0}
        align="center"
        alignOffset={0}
        className="z-50 inline-flex w-fit max-w-xs items-center gap-1.5 rounded-md bg-popover/95 px-3 py-1.5 text-xs text-popover-foreground shadow-md ring-1 ring-foreground/5 backdrop-blur-md"
      >
        {children}
        <TooltipPrimitive.Arrow className="z-50 fill-popover/95" />
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  );
}

export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger };
