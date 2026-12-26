"use client";

import {
  useCallback,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type InputHTMLAttributes,
  type Ref,
} from "react";

export type FileWithPreview = {
  file: File;
  id: string;
};

export type FileUploadOptions = {
  maxSize?: number; // in bytes
  accept?: string;
};

export type FileUploadState = {
  files: FileWithPreview[];
  isDragging: boolean;
  errors: string[];
};

export type FileUploadActions = {
  clearFiles: () => void;
  handleDragEnter: (e: DragEvent<HTMLElement>) => void;
  handleDragLeave: (e: DragEvent<HTMLElement>) => void;
  handleDragOver: (e: DragEvent<HTMLElement>) => void;
  handleDrop: (e: DragEvent<HTMLElement>) => void;
  handleFileChange: (e: ChangeEvent<HTMLInputElement>) => void;
  openFileDialog: () => void;
  getInputProps: (
    props?: InputHTMLAttributes<HTMLInputElement>,
  ) => InputHTMLAttributes<HTMLInputElement> & {
    ref: Ref<HTMLInputElement>;
  };
};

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

export const useFileUpload = (
  options: FileUploadOptions = {},
): [FileUploadState, FileUploadActions] => {
  const { maxSize = Infinity, accept = "*" } = options;

  const [state, setState] = useState<FileUploadState>({
    files: [],
    isDragging: false,
    errors: [],
  });

  const inputRef = useRef<HTMLInputElement>(null);

  const validateFile = useCallback(
    (file: File): string | null => {
      if (file.size > maxSize) {
        return `File "${file.name}" exceeds the maximum size of ${formatBytes(maxSize)}.`;
      }

      if (accept !== "*") {
        const acceptedTypes = accept.split(",").map((type) => type.trim());
        const fileType = file.type || "";
        const isAccepted = acceptedTypes.some((type) =>
          type.endsWith("/*")
            ? fileType.startsWith(`${type.split("/")[0]}/`)
            : fileType === type,
        );

        if (!isAccepted) {
          return `File "${file.name}" is not an accepted file type.`;
        }
      }

      return null;
    },
    [accept, maxSize],
  );

  const clearFiles = useCallback(() => {
    if (inputRef.current) {
      inputRef.current.value = "";
    }
    setState((prev) => ({
      ...prev,
      files: [],
      errors: [],
    }));
  }, []);

  const setSelectedFile = useCallback(
    (file: File | undefined) => {
      if (!file) return;

      const error = validateFile(file);
      if (inputRef.current) {
        inputRef.current.value = "";
      }

      if (error) {
        setState((prev) => ({ ...prev, files: [], errors: [error] }));
        return;
      }

      setState((prev) => ({
        ...prev,
        files: [
          {
            file,
            id: `${file.name}-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
          },
        ],
        errors: [],
      }));
    },
    [validateFile],
  );

  const handleDragEnter = useCallback((e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setState((prev) => ({ ...prev, isDragging: true }));
  }, []);

  const handleDragLeave = useCallback((e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    setState((prev) => ({ ...prev, isDragging: false }));
  }, []);

  const handleDragOver = useCallback((e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback(
    (e: DragEvent<HTMLElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setState((prev) => ({ ...prev, isDragging: false }));

      if (inputRef.current?.disabled) return;
      setSelectedFile(e.dataTransfer.files?.[0]);
    },
    [setSelectedFile],
  );

  const handleFileChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      setSelectedFile(e.target.files?.[0]);
    },
    [setSelectedFile],
  );

  const openFileDialog = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const getInputProps = useCallback(
    (props: InputHTMLAttributes<HTMLInputElement> = {}) => ({
      ...props,
      type: "file" as const,
      onChange: handleFileChange,
      accept: props.accept || accept,
      multiple: false,
      ref: inputRef,
    }),
    [accept, handleFileChange],
  );

  return [
    state,
    {
      clearFiles,
      handleDragEnter,
      handleDragLeave,
      handleDragOver,
      handleDrop,
      handleFileChange,
      openFileDialog,
      getInputProps,
    },
  ];
};
