"use client";

import { type ComponentType, type ReactNode } from "react";
import {
  IconClock,
  IconCopy,
  IconDownload,
  IconFileInfo,
  IconKey,
  IconReload,
} from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { truncateFilename } from "@/components/FileSelector";
import { formatBytes } from "@/hooks/use-file-upload";
import { cn } from "@/lib/cn";
import { triggerFileDownload, type DownloadFile } from "@/lib/cipher";

export type SummaryMetric = {
  label: string;
  value: string;
  Icon: ComponentType<{ className?: string }>;
};

function MetricRow({
  label,
  value,
  Icon,
  trailing,
  className,
}: SummaryMetric & {
  trailing?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "py-3.5 flex items-center justify-between gap-4",
        className,
      )}
    >
      <span className="font-sans flex items-center gap-2 text-xs font-semibold tracking-wide uppercase text-muted-foreground">
        <Icon className="size-4 shrink-0 text-foreground" aria-hidden="true" />
        {label}
      </span>
      {trailing ?? (
        <span className="text-sm font-mono font-medium text-foreground">
          {value}
        </span>
      )}
    </div>
  );
}

export default function DownloadSummary({
  keyLabel,
  keyValue,
  timeTaken,
  metricColumns,
  downloadFiles,
  resetLabel,
  onReset,
}: {
  keyLabel?: string;
  keyValue?: string | null;
  timeTaken?: number | null;
  metricColumns?: [SummaryMetric[], SummaryMetric[]];
  downloadFiles: DownloadFile[];
  resetLabel: string;
  onReset: () => void;
}) {
  const handleCopyKey = async () => {
    if (!keyValue) return;
    try {
      await navigator.clipboard.writeText(keyValue);
      toast.add({ title: "Key copied to clipboard", type: "success" });
    } catch {
      toast.add({ title: "Failed to copy key", type: "error" });
    }
  };

  return (
    <div className="flex flex-col gap-8 w-full">
      {metricColumns ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 w-full">
          {metricColumns.map((column, colIdx) => (
            <div
              key={colIdx}
              className="flex flex-col divide-y divide-border/60 w-full"
            >
              {column.map((metric, idx) => (
                <MetricRow
                  key={metric.label}
                  {...metric}
                  className={
                    idx === column.length - 1
                      ? "border-b border-border/60"
                      : undefined
                  }
                />
              ))}
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 w-full">
          {keyValue && keyLabel && (
            <MetricRow
              label={keyLabel}
              value={keyValue}
              Icon={IconKey}
              className="border-b border-border/60"
              trailing={
                <span className="flex items-center gap-1.5 text-sm font-mono font-medium text-foreground">
                  <span className="truncate max-w-[160px] sm:max-w-[280px] md:max-w-xs">
                    {keyValue}
                  </span>
                  <Tooltip>
                    <TooltipTrigger>
                      <Button
                        type="button"
                        size="icon-xs"
                        variant="ghost"
                        className="size-6 p-1 hover:bg-muted shrink-0"
                        onClick={handleCopyKey}
                        aria-label="Copy key to clipboard"
                      >
                        <IconCopy className="size-3.5" aria-hidden="true" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Copy key</TooltipContent>
                  </Tooltip>
                </span>
              }
            />
          )}

          {timeTaken !== null && timeTaken !== undefined && (
            <MetricRow
              label="TIME TAKEN"
              value={`${timeTaken.toFixed(2)}s`}
              Icon={IconClock}
              className="border-b border-border/60"
            />
          )}

          {downloadFiles.map((dlFile) => (
            <MetricRow
              key={dlFile.filename}
              label={`${dlFile.label.toUpperCase()} FILE SIZE`}
              value={formatBytes(dlFile.size)}
              Icon={IconFileInfo}
              className="border-b border-border/60"
            />
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-flow-col lg:auto-cols-fr gap-4 w-full">
        {downloadFiles.map((dlFile) => (
          <Tooltip key={dlFile.filename}>
            <TooltipTrigger>
              <Button
                type="button"
                className="w-full min-w-0 leading-none"
                onClick={() => triggerFileDownload(dlFile)}
              >
                <IconDownload className="size-4 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {truncateFilename(dlFile.filename)}
                </span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>{dlFile.filename}</TooltipContent>
          </Tooltip>
        ))}

        <Button
          type="button"
          className={cn(
            "w-full min-w-0 leading-none",
            downloadFiles.length % 2 === 0 && "sm:col-span-2 lg:col-span-1",
          )}
          variant="destructive"
          onClick={onReset}
        >
          <IconReload className="size-4 shrink-0" aria-hidden="true" />
          {resetLabel}
        </Button>
      </div>
    </div>
  );
}
