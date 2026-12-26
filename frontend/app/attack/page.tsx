"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Header from "@/components/Header";
import { API_URL } from "@/lib/config";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Field, FieldLabel } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-bar";
import type { GooeyNavItem } from "@/components/ui/gooey-nav";
import type { State } from "@/components/FileSelector";
import { useInputMode } from "@/hooks/use-input-mode";
import DirectTextInput from "@/components/DirectTextInput";
import FileSelector from "@/components/FileSelector";
import ResultPreview from "@/components/ResultPreview";
import WorkspaceToolbar from "@/components/WorkspaceToolbar";
import ErrorBanner from "@/components/ErrorBanner";
import DownloadSummary from "@/components/DownloadSummary";
import {
  ATTACK_CIPHER_METHODS,
  createTextInputFile,
  formatCipherKey,
  revokeDownloadUrls,
  type DownloadFile,
} from "@/lib/cipher";
import {
  IconCheck,
  IconDownload,
  IconFileDescription,
  IconLoader,
  IconReload,
  IconSkull,
  IconX,
} from "@tabler/icons-react";

type AttackStreamEvent = {
  progress?: number;
  status?: string;
  result?: Record<string, unknown>;
  error?: string;
};

export default function Attack() {
  const [state, setState] = useState<State>("idle");
  const [cipherMethod, setCipherMethod] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [activeTab, setActiveTab] = useState(0);
  const [rawText, setRawText] = useState("");
  const [downloadFiles, setDownloadFiles] = useState<DownloadFile[]>([]);
  const [guessedKey, setGuessedKey] = useState<string | null>(null);
  const [guessedPlaintext, setGuessedPlaintext] = useState<string | null>(null);
  const [timeTaken, setTimeTaken] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [progressStatus, setProgressStatus] = useState("");
  const clearFilesRef = useRef<(() => void) | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => revokeDownloadUrls(downloadFiles);
  }, [downloadFiles]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const isLocked = state === "processing" || state === "done";

  const clearError = useCallback(() => {
    setState((prev) => (prev === "error" ? "idle" : prev));
  }, []);

  const handleFileChange = useCallback(
    (f: File | null) => {
      setFile(f);
      clearError();
    },
    [clearError],
  );

  const clearInputs = useCallback(() => {
    clearFilesRef.current?.();
    setRawText("");
    setFile(null);
  }, []);

  const clearResult = useCallback(() => {
    setState("idle");
    setActiveTab(0);
    setDownloadFiles([]);
    setGuessedKey(null);
    setGuessedPlaintext(null);
    setTimeTaken(null);
    setProgress(0);
    setProgressStatus("");
  }, []);

  const { inputMode, handleModeChange } = useInputMode(
    state,
    clearInputs,
    clearResult,
  );

  const handleTextChange = useCallback(
    (text: string) => {
      setRawText(text);
      setFile(createTextInputFile(text, "ciphertext.txt"));
      clearError();
    },
    [clearError],
  );

  const handleSetClear = useCallback((clearFn: () => void) => {
    clearFilesRef.current = clearFn;
  }, []);

  const handleClear = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    clearFilesRef.current?.();
    setRawText("");
    setState("idle");
    setActiveTab(0);
    setCipherMethod(null);
    setFile(null);
    setDownloadFiles([]);
    setGuessedKey(null);
    setGuessedPlaintext(null);
    setTimeTaken(null);
    setProgress(0);
    setProgressStatus("");
  }, []);

  const handleAttack = async () => {
    if (!file || !cipherMethod) return;

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const formData = new FormData();
    formData.append("file", file);

    setState("processing");
    setProgress(0);
    setProgressStatus("Starting attack...");
    const startTime = performance.now();

    try {
      const response = await fetch(`${API_URL}/${cipherMethod}/attack/stream`, {
        method: "POST",
        body: formData,
        signal: controller.signal,
      });

      if (!response.ok || !response.body) {
        throw new Error("Stream failed");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let finalData: Record<string, unknown> | null = null;

      const processLine = (line: string) => {
        if (!line.startsWith("data: ")) return;
        let parsed: AttackStreamEvent | null = null;
        try {
          parsed = JSON.parse(line.slice(6));
        } catch {
          return;
        }
        if (!parsed) return;
        if (typeof parsed.progress === "number" && parsed.progress >= 0) {
          setProgress(parsed.progress);
        }
        if (parsed.status) {
          setProgressStatus(parsed.status);
        }
        if (parsed.result) {
          finalData = parsed.result;
        }
        if (parsed.error) {
          throw new Error(parsed.error);
        }
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          if (buffer.trim()) processLine(buffer.trim());
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";
        lines.forEach(processLine);
      }

      if (!finalData) {
        throw new Error("No result received");
      }

      const data = finalData as {
        guessed_plaintext?: string;
        guessed_key?: unknown;
      };
      const files: DownloadFile[] = [];
      const baseName = file.name.replace(/\.[^.]+$/, "");

      if (data.guessed_plaintext) {
        setGuessedPlaintext(data.guessed_plaintext);
        const blob = new Blob([data.guessed_plaintext], { type: "text/plain" });
        files.push({
          url: window.URL.createObjectURL(blob),
          filename: `${baseName}_Attacked.txt`,
          size: blob.size,
          label: "Attacked",
        });
      }
      if (data.guessed_key !== undefined && data.guessed_key !== null) {
        const keyStr = formatCipherKey(data.guessed_key);
        const blob = new Blob([keyStr], { type: "text/plain" });
        files.push({
          url: window.URL.createObjectURL(blob),
          filename: `${baseName}_Key.txt`,
          size: blob.size,
          label: "Key",
        });
        setGuessedKey(keyStr);
      }

      setDownloadFiles(files);
      setTimeTaken((performance.now() - startTime) / 1000);
      setProgress(100);
      setState("done");
      setActiveTab(2);
    } catch (error) {
      if (controller.signal.aborted) return;
      console.error("Attack error:", error);
      setState("error");
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
    }
  };

  const tabs: GooeyNavItem[] = [
    { label: "ATTACK", icon: <IconSkull aria-hidden="true" /> },
    {
      label: "OUTPUT",
      icon: <IconFileDescription aria-hidden="true" />,
      disabled: state !== "done" || !guessedPlaintext,
    },
    {
      label: "DOWNLOAD",
      icon: <IconDownload aria-hidden="true" />,
      disabled: state !== "done" || downloadFiles.length === 0,
    },
  ];

  return (
    <>
      <Header backButton animation titleText="ATTACK" />
      <main className="flex flex-col gap-6 md:gap-8 px-4 sm:px-6 pt-4 pb-10 w-full max-w-6xl mx-auto">
        <WorkspaceToolbar
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          inputMode={inputMode}
          onModeChange={handleModeChange}
          modeDisabled={state === "processing"}
        />

        {activeTab === 0 && (
          <div className="flex flex-col gap-8 w-full">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 w-full items-start">
              {inputMode === "file" ? (
                <FileSelector
                  titleText="Add Ciphertext File"
                  label="CIPHERTEXT"
                  setFile={handleFileChange}
                  state={state}
                  className="w-full"
                  onClearFilesReady={handleSetClear}
                />
              ) : (
                <DirectTextInput
                  title="Ciphertext"
                  value={rawText}
                  onChange={handleTextChange}
                  placeholder="Type or paste intercepted ciphertext to attack..."
                  disabled={isLocked}
                />
              )}

              <div className="flex flex-col justify-center items-center gap-6 w-full">
                <Field>
                  <FieldLabel htmlFor="cipher-method-select">
                    Cipher Method
                  </FieldLabel>
                  <Select
                    value={cipherMethod || ""}
                    onValueChange={(value) => {
                      setCipherMethod(value);
                      clearError();
                    }}
                    disabled={isLocked}
                  >
                    <SelectTrigger id="cipher-method-select" className="w-full">
                      <SelectValue placeholder="Select cipher method" />
                    </SelectTrigger>
                    <SelectContent position="popper">
                      <SelectGroup>
                        {ATTACK_CIPHER_METHODS.map((cipher) => (
                          <SelectItem key={cipher.value} value={cipher.value}>
                            {cipher.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>

                <div className="flex flex-col gap-2 w-full min-h-9">
                  {(state === "processing" ||
                    state === "done" ||
                    state === "error") && (
                    <>
                      <div className="flex justify-between items-center gap-3 text-xs text-muted-foreground">
                        <span className="truncate">
                          {progressStatus ||
                            (state === "error" ? "Attack failed" : "")}
                        </span>
                        <span className="tabular-nums shrink-0">
                          {progress}%
                        </span>
                      </div>
                      <ProgressBar
                        label={progressStatus || "Attack progress"}
                        kind="progress"
                        value={progress}
                        max={100}
                        size="md"
                        tone={
                          state === "done"
                            ? "positive"
                            : state === "error"
                              ? "negative"
                              : "brand"
                        }
                        striped={state === "processing"}
                      />
                    </>
                  )}
                </div>
              </div>
            </div>

            {state === "error" && (
              <ErrorBanner
                message="An error occurred during the attack. Please check your file and cipher method and try again."
                onRetry={() => setState("idle")}
              />
            )}

            <div className="grid grid-cols-2 gap-4 w-full">
              <Button
                type="button"
                className="w-full leading-none"
                disabled={state !== "idle" || !file || !cipherMethod}
                onClick={handleAttack}
              >
                {state === "processing" ? (
                  <>
                    <IconLoader
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                    ATTACKING...
                  </>
                ) : state === "done" ? (
                  <>
                    <IconCheck className="size-4" aria-hidden="true" />
                    ATTACKED
                  </>
                ) : state === "error" ? (
                  <>
                    <IconX className="size-4" aria-hidden="true" />
                    FAILED
                  </>
                ) : (
                  <>
                    <IconSkull className="size-4" aria-hidden="true" />
                    ATTACK
                  </>
                )}
              </Button>
              <Button
                type="button"
                className="w-full leading-none"
                variant="destructive"
                disabled={state === "processing"}
                onClick={handleClear}
              >
                <IconReload className="size-4" aria-hidden="true" />
                RESET
              </Button>
            </div>
          </div>
        )}

        {activeTab === 1 && guessedPlaintext && (
          <ResultPreview
            title="RECOVERED PLAINTEXT"
            content={guessedPlaintext}
          />
        )}

        {activeTab === 2 && downloadFiles.length > 0 && (
          <DownloadSummary
            keyLabel="GUESSED KEY"
            keyValue={guessedKey}
            timeTaken={timeTaken}
            downloadFiles={downloadFiles}
            resetLabel="ATTACK AGAIN"
            onReset={handleClear}
          />
        )}
      </main>
    </>
  );
}
