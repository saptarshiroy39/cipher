"use client";

import { useMemo } from "react";
import { Textarea } from "@/components/ui/textarea";
import { formatTextStats, getTextStats } from "@/lib/text-stats";

export default function DirectTextInput({
  title,
  value,
  onChange,
  placeholder,
  disabled = false,
}: {
  title: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  disabled?: boolean;
}) {
  const stats = useMemo(() => getTextStats(value), [value]);

  return (
    <div className="flex flex-col gap-3 w-full">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-muted-foreground">
        <span className="font-sans text-xs font-semibold tracking-wide uppercase leading-relaxed text-foreground">
          {title}
        </span>
        <span className="leading-relaxed">
          {formatTextStats(stats)}
        </span>
      </div>

      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        placeholder={placeholder}
        className="h-[180px] min-h-[180px] md:h-[240px] md:min-h-[240px] resize-y border-0 bg-foreground/5 font-mono text-base md:text-sm shadow-none backdrop-blur-md"
      />
    </div>
  );
}
