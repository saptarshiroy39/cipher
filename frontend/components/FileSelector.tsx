"use client";

import { useEffect, useState } from "react";
import { formatBytes, useTxtFileInput } from "@/hooks/use-file-upload";
import { formatTextStats, getTextStats } from "@/lib/text-stats";
import { IconFilePlus, IconFileTypeTxt } from "@tabler/icons-react";
import { toast } from "@/components/ui/toast";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export type State = "idle" | "processing" | "done";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MiB

export function truncateFilename(name: string): string {
  if (name.length <= 40) return name;
  const dotIndex = name.lastIndexOf(".");
  const ext = dotIndex !== -1 ? name.slice(dotIndex) : "";
  const baseName = dotIndex !== -1 ? name.slice(0, dotIndex) : name;
  return baseName.slice(0, 25) + "..." + baseName.slice(-8) + ext;
}

export default function FileSelector({
  titleText,
  label,
  state,
  file,
  onFileChange,
}: {
  titleText: string;
  label: string;
  state: State;
  file: File | null;
  onFileChange: (file: File | null) => void;
}) {
  const handleFileError = (message: string) => {
    toast.add({ title: message, type: "error" });
  };

  const {
    inputRef,
    isDragging,
    handleDragEnter,
    handleDragLeave,
    handleDragOver,
    handleDrop,
    onChange,
    openFileDialog,
    clearInput,
  } = useTxtFileInput(MAX_FILE_SIZE, onFileChange, handleFileError);

  const [fileStats, setFileStats] = useState<{
    file: File;
    stats: { chars: number; words: number; lines: number };
  } | null>(null);

  useEffect(() => {
    if (!file) {
      clearInput();
      return;
    }
    let cancelled = false;
    file
      .text()
      .then((text) => {
        if (!cancelled) setFileStats({ file, stats: getTextStats(text) });
      })
      .catch(() => {
        if (!cancelled) setFileStats(null);
      });
    return () => {
      cancelled = true;
    };
  }, [file, clearInput]);

  const activeStats = file && fileStats?.file === file ? fileStats.stats : null;
  const isLocked = state === "processing" || state === "done";

  return (
    <div className="flex flex-col gap-3 w-full">
      <div className="flex items-center justify-between px-1">
        <span className="font-sans text-xs font-semibold tracking-wide uppercase leading-relaxed text-foreground">
          {label}
        </span>
      </div>

      <div className="relative w-full">
        <input
          ref={inputRef}
          type="file"
          accept=".txt,text/plain"
          onChange={onChange}
          className="sr-only"
          aria-label="Select file"
          disabled={isLocked}
        />

        {!file ? (
          <div
            role="button"
            tabIndex={!isLocked ? 0 : -1}
            aria-disabled={isLocked}
            data-dragging={isDragging}
            onClick={() => {
              if (!isLocked) openFileDialog();
            }}
            onKeyDown={(e) => {
              if (!isLocked && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                openFileDialog();
              }
            }}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className="flex h-[180px] min-h-[180px] md:h-[240px] md:min-h-[240px] w-full flex-col items-center justify-center rounded-lg border border-dashed border-foreground/15 bg-foreground/5 p-6 backdrop-blur-md transition-colors hover:cursor-cell hover:bg-foreground/10 aria-disabled:pointer-events-none aria-disabled:opacity-50 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 outline-none data-[dragging=true]:bg-foreground/10"
          >
            <div className="flex flex-col items-center justify-center text-center">
              <div
                className="mb-3 flex size-12 shrink-0 items-center justify-center border rounded-md bg-background"
                aria-hidden="true"
              >
                <IconFilePlus className="size-6 opacity-60" />
              </div>
              <p className="mb-1 font-serif text-lg sm:text-xl font-normal">
                {titleText}
              </p>
              <p className="mb-2 text-sm text-muted-foreground">
                Drag & Drop / Click to browse file
              </p>
              <div className="flex flex-wrap justify-center gap-1 text-xs text-muted-foreground">
                <span>Only Text (.txt) file</span>
                <span> • </span>
                <span>Size up to 10 MB</span>
              </div>
            </div>
          </div>
        ) : (
          <div
            role="region"
            className="relative flex h-[180px] min-h-[180px] md:h-[240px] md:min-h-[240px] w-full flex-col items-center justify-center rounded-lg bg-foreground/5 p-6 text-center backdrop-blur-md"
          >
            <div className="flex flex-col items-center justify-center text-center max-w-full px-4">
              <div
                className="mb-3 flex size-12 shrink-0 items-center justify-center border rounded-md bg-background"
                aria-hidden="true"
              >
                <IconFileTypeTxt className="size-6 opacity-60" />
              </div>

              <Tooltip>
                <TooltipTrigger>
                  <p className="mb-1 text-base sm:text-lg font-medium text-foreground max-w-full sm:max-w-sm truncate">
                    {truncateFilename(file.name)}
                  </p>
                </TooltipTrigger>
                <TooltipContent>{file.name}</TooltipContent>
              </Tooltip>
              <p className="mb-2 text-sm text-muted-foreground">
                {formatBytes(file.size)}
              </p>
              {activeStats && (
                <p className="text-xs text-muted-foreground">
                  {formatTextStats(activeStats)}
                </p>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
