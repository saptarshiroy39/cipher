"use client";

import { Button } from "@/components/ui/button";

export default function ErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col sm:flex-row justify-between items-center gap-3 p-3.5 w-full rounded-lg border border-destructive/40 bg-destructive/10"
    >
      <p className="text-destructive text-xs sm:text-sm">{message}</p>
      <Button
        type="button"
        size="xs"
        variant="outline"
        onClick={onRetry}
        className="shrink-0"
      >
        TRY AGAIN
      </Button>
    </div>
  );
}
