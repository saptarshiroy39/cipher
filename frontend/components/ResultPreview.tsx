"use client";

import { useMemo, useState } from "react";
import {
  IconCopy,
  IconTextWrap,
  IconTextWrapDisabled,
} from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { formatTextStats, getTextStats } from "@/lib/text-stats";

/**
 * Dedicated containerless monospace `.txt` output renderer used in the Output tab.
 */
export default function ResultPreview({
  title,
  content,
  defaultWrap = true,
  className,
}: {
  title: string;
  content: string;
  defaultWrap?: boolean;
  className?: string;
}) {
  const [wrapped, setWrapped] = useState(defaultWrap);

  const stats = useMemo(() => getTextStats(content), [content]);

  const handleCopy = async () => {
    if (!content) return;
    try {
      await navigator.clipboard.writeText(content);
      toast.add({ title: "Copied to clipboard", type: "success" });
    } catch {
      toast.add({ title: "Failed to copy output", type: "error" });
    }
  };

  return (
    <div className={cn("flex flex-col gap-3 w-full", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2 w-full px-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-sans text-xs font-semibold tracking-wide uppercase leading-relaxed text-foreground">
            {title}
          </span>
          <span className="text-xs text-muted-foreground leading-relaxed">
            {formatTextStats(stats)}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={() => setWrapped((prev) => !prev)}
            className="px-3"
            aria-pressed={wrapped}
          >
            {wrapped ? (
              <IconTextWrap className="size-3.5" aria-hidden="true" />
            ) : (
              <IconTextWrapDisabled className="size-3.5" aria-hidden="true" />
            )}
            {wrapped ? "WRAPPED" : "WRAP"}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={handleCopy}
            disabled={!content}
            className="px-3"
          >
            <IconCopy className="size-3.5" aria-hidden="true" />
            COPY
          </Button>
        </div>
      </div>

      <div
        className={cn(
          "relative w-full h-[300px] sm:h-[380px] md:h-[440px] rounded-lg bg-foreground/5 p-4 md:p-6 overflow-auto font-mono text-xs md:text-sm leading-relaxed select-all backdrop-blur-md",
          wrapped ? "whitespace-pre-wrap break-words" : "whitespace-pre",
        )}
      >
        {content}
      </div>
    </div>
  );
}
