"use client";

import { Toast as ToastPrimitive } from "@animate-ui/react/primitives/base-ui/toast";
import {
  IconAlertOctagon,
  IconCircleCheck,
  IconInfoCircle,
  IconX,
} from "@tabler/icons-react";
import { cn } from "cn";

import { Button } from "@/components/ui/button";

const toast = ToastPrimitive.createToastManager();

const TOAST_ICONS = {
  success: <IconCircleCheck className="text-success" aria-hidden="true" />,
  info: <IconInfoCircle className="text-primary" aria-hidden="true" />,
  error: <IconAlertOctagon className="text-destructive" aria-hidden="true" />,
} as const;

function ToastList() {
  const { toasts } = ToastPrimitive.useToastManager();

  return toasts.map((toastItem) => {
    const icon =
      toastItem.type && toastItem.type in TOAST_ICONS
        ? TOAST_ICONS[toastItem.type as keyof typeof TOAST_ICONS]
        : null;

    return (
      <ToastPrimitive.Root
        key={toastItem.id}
        toast={toastItem}
        data-slot="toast"
        className={cn(
          "group/toast pointer-events-auto absolute right-0 bottom-0 z-[calc(1000-var(--toast-index))] w-full overflow-hidden rounded-lg bg-popover/95 text-popover-foreground shadow-lg ring-1 ring-foreground/5 backdrop-blur-md will-change-transform outline-none select-none focus-visible:ring-2 focus-visible:ring-ring/50",
          "after:absolute after:top-full after:left-0 after:h-[calc(0.75rem+1px)] after:w-full after:content-['']",
        )}
      >
        <ToastPrimitive.Content
          data-slot="toast-content"
          className="flex h-full items-center gap-3 overflow-hidden p-4"
        >
          {icon && (
            <span
              data-slot="toast-icon"
              className="shrink-0 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4"
            >
              {icon}
            </span>
          )}
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <ToastPrimitive.Title
              data-slot="toast-title"
              className="text-sm font-medium"
            />
            <ToastPrimitive.Description
              data-slot="toast-description"
              className="text-xs text-muted-foreground"
            />
          </div>
          <ToastPrimitive.Close
            data-slot="toast-close"
            aria-label="Close toast"
            render={<Button variant="ghost" size="icon-xs" />}
            className="relative shrink-0 text-muted-foreground after:absolute after:-inset-2 after:content-[''] hover:text-foreground"
          >
            <IconX aria-hidden="true" />
          </ToastPrimitive.Close>
        </ToastPrimitive.Content>
      </ToastPrimitive.Root>
    );
  });
}

function Toaster({ children }: { children: React.ReactNode }) {
  return (
    <ToastPrimitive.Provider toastManager={toast}>
      {children}
      <ToastPrimitive.Portal data-slot="toast-portal">
        <ToastPrimitive.Viewport
          data-slot="toast-viewport"
          className="pointer-events-none fixed inset-x-4 bottom-4 z-50 mx-auto w-auto max-w-sm outline-none sm:right-4 sm:left-auto sm:mx-0 sm:w-full"
        >
          <ToastList />
        </ToastPrimitive.Viewport>
      </ToastPrimitive.Portal>
    </ToastPrimitive.Provider>
  );
}

export { Toaster, toast };
