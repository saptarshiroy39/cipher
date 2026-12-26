"use client";

import { useEffect, useState } from "react";
import { formatBytes, useFileUpload } from "@/hooks/use-file-upload";
import { cn } from "@/lib/cn";
import { formatTextStats, getTextStats } from "@/lib/text-stats";
import {
  IconFilePlus,
  IconFileTypeTxt,
  IconAlertCircle,
} from "@tabler/icons-react";

export type State = "idle" | "processing" | "done" | "error";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MiB

export function truncateFilename(name: string): string {
  if (name.length <= 40) return name;
  const dotIndex = name.lastIndexOf(".");
  const ext = dotIndex !== -1 ? name.slice(dotIndex) : "";
  const baseName = dotIndex !== -1 ? name.slice(0, dotIndex) : name;
  return baseName.slice(0, 25) + "..." + baseName.slice(-8) + ext;
}

export default function FileSelector({
  className,
  titleText,
  label = "UPLOAD",
  state,
  setFile,
  onClearFilesReady,
}: {
  className?: string;
  titleText?: string;
  label?: string;
  state: State;
  setFile: (file: File | null) => void;
  onClearFilesReady?: (clearFiles: () => void) => void;
}) {
  const [
    { files, isDragging, errors },
    {
      handleDragEnter,
      handleDragLeave,
      handleDragOver,
      handleDrop,
      openFileDialog,
      clearFiles,
      getInputProps,
    },
  ] = useFileUpload({
    accept: "text/plain",
    maxSize: MAX_FILE_SIZE,
  });

  const selectedFile =
    files.length > 0 && files[0]?.file instanceof File ? files[0].file : null;

  const [fileStats, setFileStats] = useState<{
    chars: number;
    words: number;
    lines: number;
  } | null>(null);

  useEffect(() => {
    setFile(selectedFile);
  }, [selectedFile, setFile]);

  useEffect(() => {
    if (!selectedFile) return;
    let cancelled = false;
    selectedFile
      .text()
      .then((text) => {
        if (cancelled) return;
        setFileStats(getTextStats(text));
      })
      .catch(() => {
        if (!cancelled) setFileStats(null);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedFile]);

  useEffect(() => {
    if (onClearFilesReady) {
      onClearFilesReady(clearFiles);
    }
  }, [onClearFilesReady, clearFiles]);

  const isLocked = state === "processing" || state === "done";

  return (
    <div className={cn("flex flex-col gap-3 w-full", className)}>
      <div className="flex items-center justify-between px-1">
        <span className="text-xs font-semibold tracking-wide uppercase select-none leading-relaxed text-foreground">
          {label}
        </span>
      </div>

      <div className="relative w-full">
        <input
          {...getInputProps()}
          className="sr-only"
          aria-label="Select file"
          disabled={isLocked}
        />

        {!selectedFile ? (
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
            className="flex h-[180px] min-h-[180px] md:h-[240px] md:min-h-[240px] w-full flex-col items-center justify-center rounded-lg border border-dashed border-input bg-card/50 p-6 transition-colors hover:cursor-cell hover:bg-accent/50 aria-disabled:pointer-events-none aria-disabled:opacity-50 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 outline-none data-[dragging=true]:bg-accent/50"
          >
            <div className="flex flex-col items-center justify-center text-center">
              <div
                className="mb-3 flex size-12 shrink-0 items-center justify-center border rounded-md bg-background"
                aria-hidden="true"
              >
                <IconFilePlus className="size-6 opacity-60" />
              </div>
              <p className="mb-1 font-serif text-lg sm:text-xl font-normal">
                {titleText || "Add File"}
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
            className="relative flex h-[180px] min-h-[180px] md:h-[240px] md:min-h-[240px] w-full flex-col items-center justify-center rounded-lg border border-input bg-card p-6 text-center"
          >
            <div className="flex flex-col items-center justify-center text-center max-w-full px-4">
              <div
                className="mb-3 flex size-12 shrink-0 items-center justify-center border rounded-md bg-background"
                aria-hidden="true"
              >
                <IconFileTypeTxt className="size-6 opacity-60" />
              </div>

              <p
                className="mb-1 text-base sm:text-lg font-medium text-foreground max-w-full sm:max-w-sm truncate"
                title={selectedFile.name}
              >
                {truncateFilename(selectedFile.name)}
              </p>
              <p className="mb-2 text-sm text-muted-foreground">
                {formatBytes(selectedFile.size)}
              </p>
              {fileStats && (
                <p className="text-xs text-muted-foreground">
                  {formatTextStats(fileStats)}
                </p>
              )}
            </div>
          </div>
        )}

        {errors.length > 0 && (
          <p
            className="mt-2 flex items-center gap-1.5 px-1 text-xs text-destructive"
            role="alert"
          >
            <IconAlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
            <span>{errors[0]}</span>
          </p>
        )}
      </div>
    </div>
  );
}
