"use client";

import {
  useCallback,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";

export const formatBytes = (bytes: number, decimals = 2): string => {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const value = Number.parseFloat((bytes / Math.pow(k, i)).toFixed(dm));
  const unit = i === 0 && value === 1 ? "Byte" : (sizes[i] ?? "Bytes");
  return `${value} ${unit}`;
};

export function useTxtFileInput(
  maxSize: number,
  onSelect: (file: File | null) => void,
  onError?: (message: string) => void,
) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    (file: File | undefined) => {
      if (inputRef.current) inputRef.current.value = "";
      if (!file) return;

      if (file.size > maxSize) {
        onError?.(
          `File "${file.name}" exceeds the maximum size of ${formatBytes(maxSize)}.`,
        );
        onSelect(null);
        return;
      }

      const isTxt =
        file.type === "text/plain" || file.name.toLowerCase().endsWith(".txt");
      if (!isTxt) {
        onError?.(`File "${file.name}" is not an accepted file type.`);
        onSelect(null);
        return;
      }

      onSelect(file);
    },
    [maxSize, onSelect, onError],
  );

  const handleDragEnter = useCallback((e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsDragging(false);
    }
  }, []);

  const handleDragOver = useCallback((e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback(
    (e: DragEvent<HTMLElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      if (!inputRef.current?.disabled) handleFile(e.dataTransfer.files?.[0]);
    },
    [handleFile],
  );

  const onChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => handleFile(e.target.files?.[0]),
    [handleFile],
  );

  const openFileDialog = useCallback(() => inputRef.current?.click(), []);

  const clearInput = useCallback(() => {
    if (inputRef.current) inputRef.current.value = "";
  }, []);

  return {
    inputRef,
    isDragging,
    handleDragEnter,
    handleDragLeave,
    handleDragOver,
    handleDrop,
    onChange,
    openFileDialog,
    clearInput,
  };
}
