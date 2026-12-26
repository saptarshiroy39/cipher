"use client";

import { useMemo, useState } from "react";
import {
  IconCheck,
  IconCopy,
  IconTextWrap,
  IconTextWrapDisabled,
} from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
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
  const [copied, setCopied] = useState(false);
  const [wrapped, setWrapped] = useState(defaultWrap);

  const stats = useMemo(() => getTextStats(content), [content]);

  const handleCopy = async () => {
    if (!content) return;
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard write denials cleanly
    }
  };

  return (
    <div className={cn("flex flex-col gap-3 w-full", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2 w-full px-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-xs font-semibold tracking-wide uppercase select-none leading-relaxed text-foreground">
            {title}
          </span>
          <span className="text-xs text-muted-foreground select-none leading-relaxed">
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
            {copied ? (
              <>
                <IconCheck
                  className="size-3.5 text-success"
                  aria-hidden="true"
                />
                COPIED
              </>
            ) : (
              <>
                <IconCopy className="size-3.5" aria-hidden="true" />
                COPY
              </>
            )}
          </Button>
        </div>
      </div>

      <div
        className={cn(
          "relative w-full h-[300px] sm:h-[380px] md:h-[440px] rounded-lg border border-input bg-card p-4 md:p-6 overflow-auto font-mono text-xs md:text-sm leading-relaxed select-all",
          wrapped ? "whitespace-pre-wrap break-words" : "whitespace-pre",
        )}
      >
        {content}
      </div>
    </div>
  );
}
