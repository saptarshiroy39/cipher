"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { IconDownload, IconFileDescription, IconSkull } from "@tabler/icons-react";
import Header from "@/components/Header";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Field, FieldLabel } from "@/components/ui/field";
import { ProgressBar } from "@/components/ui/progress-bar";
import { toast } from "@/components/ui/toast";
import type { GooeyNavItem } from "@/components/ui/gooey-nav";
import type { State } from "@/components/FileSelector";
import { useInputMode } from "@/hooks/use-input-mode";
import DirectTextInput from "@/components/DirectTextInput";
import FileSelector from "@/components/FileSelector";
import ResultPreview from "@/components/ResultPreview";
import WorkspaceToolbar from "@/components/WorkspaceToolbar";
import WorkspaceActions from "@/components/WorkspaceActions";
import DownloadSummary from "@/components/DownloadSummary";
import { API_URL } from "@/lib/config";
import {
  ATTACK_CIPHER_METHODS,
  createTextInputFile,
  formatCipherKey,
  makeDownloadFile,
  type DownloadFile,
} from "@/lib/cipher";

type AttackResult = {
  guessed_plaintext?: string;
  guessed_key?: unknown;
};

type AttackStreamEvent = {
  progress?: number;
  status?: string;
  result?: AttackResult;
  error?: string;
};

export default function AttackWorkspace() {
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
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortControllerRef.current?.abort(), []);

  const isLocked = state === "processing" || state === "done";

  const handleFileChange = useCallback((f: File | null) => {
    setFile(f);
  }, []);

  const clearInputs = useCallback(() => {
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

  const handleTextChange = useCallback((text: string) => {
    setRawText(text);
    setFile(createTextInputFile(text, "ciphertext.txt"));
  }, []);

  const handleClear = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    clearInputs();
    setCipherMethod(null);
    clearResult();
  }, [clearInputs, clearResult]);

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
      let finalData: AttackResult | null = null;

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
        if (parsed.status) setProgressStatus(parsed.status);
        if (parsed.result) finalData = parsed.result;
        if (parsed.error) throw new Error(parsed.error);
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
        for (const line of lines) processLine(line);
      }

      if (!finalData) throw new Error("No result received");
      const { guessed_plaintext, guessed_key } = finalData;

      const files: DownloadFile[] = [];
      const baseName = file.name.replace(/\.[^.]+$/, "");

      if (guessed_plaintext) {
        setGuessedPlaintext(guessed_plaintext);
        files.push(
          makeDownloadFile(
            guessed_plaintext,
            `${baseName}_Attacked.txt`,
            "Attacked",
          ),
        );
      }
      if (guessed_key !== undefined && guessed_key !== null) {
        const keyStr = formatCipherKey(guessed_key);
        files.push(makeDownloadFile(keyStr, `${baseName}_Key.txt`, "Key"));
        setGuessedKey(keyStr);
      }

      setDownloadFiles(files);
      setTimeTaken((performance.now() - startTime) / 1000);
      setProgress(100);
      setState("done");
      setActiveTab(2);
      toast.add({ title: "Attack complete", type: "success" });
    } catch {
      if (controller.signal.aborted) return;
      setState("idle");
      setProgress(0);
      setProgressStatus("");
      toast.add({
        title: "Attack failed",
        description:
          "Please check your file and cipher method and try again.",
        type: "error",
      });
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
      <Header backButton titleText="ATTACK" />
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
                  file={file}
                  onFileChange={handleFileChange}
                  state={state}
                  className="w-full"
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
                    onValueChange={setCipherMethod}
                    disabled={isLocked}
                  >
                    <SelectTrigger id="cipher-method-select" className="w-full">
                      <SelectValue placeholder="Select cipher method" />
                    </SelectTrigger>
                    <SelectContent>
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
                  {(state === "processing" || state === "done") && (
                    <>
                      <div className="flex justify-between items-center gap-3 text-xs text-muted-foreground">
                        <span className="truncate">{progressStatus}</span>
                        <span className="tabular-nums shrink-0">
                          {progress}%
                        </span>
                      </div>
                      <ProgressBar
                        label={progressStatus || "Attack progress"}
                        value={progress}
                        tone={state === "done" ? "success" : "primary"}
                        striped={state === "processing"}
                      />
                    </>
                  )}
                </div>
              </div>
            </div>

            <WorkspaceActions
              state={state}
              disabled={!file || !cipherMethod}
              idleLabel="ATTACK"
              idleIcon={<IconSkull className="size-4" aria-hidden="true" />}
              processingLabel="ATTACKING..."
              doneLabel="ATTACKED"
              onSubmit={handleAttack}
              onReset={handleClear}
            />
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
