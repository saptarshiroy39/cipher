"use client";

import { useCallback, useState } from "react";
import {
  IconClipboard,
  IconDice5,
  IconDownload,
  IconFileDescription,
  IconLoader,
  IconLock,
  IconLockOpen2,
} from "@tabler/icons-react";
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
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import type { GooeyNavItem } from "@/components/ui/gooey-nav";
import type { State } from "@/components/FileSelector";
import { useInputMode } from "@/hooks/use-input-mode";
import DirectTextInput from "@/components/DirectTextInput";
import FileSelector from "@/components/FileSelector";
import ResultPreview from "@/components/ResultPreview";
import CipherParams from "@/components/CipherParams";
import WorkspaceToolbar from "@/components/WorkspaceToolbar";
import WorkspaceActions from "@/components/WorkspaceActions";
import DownloadSummary from "@/components/DownloadSummary";
import { API_URL } from "@/lib/config";
import {
  ALGO_SUFFIX_MAP,
  buildKeyDownloadText,
  CIPHER_METHODS,
  createTextInputFile,
  formatCipherKey,
  inferHexKeyParams,
  makeDownloadFile,
  serializeHillKey,
  type DownloadFile,
} from "@/lib/cipher";

const INITIAL_FORM_STATE = {
  file: null as File | null,
  method: null as string | null,
  key: "",
  aesSize: "128",
  rc5W: "32",
  rc5R: 12,
  rc5B: 16,
};

const COPY = {
  encrypt: {
    header: "ENCRYPTION",
    tab: "ENCRYPT",
    fileTitle: "Add Plaintext File",
    fileLabel: "PLAINTEXT",
    textTitle: "Plaintext",
    textPlaceholder: "Type or paste plaintext to encrypt...",
    inputFilename: "plaintext.txt",
    methodLabel: "Encryption Method",
    methodPlaceholder: "Select encryption method",
    keyLabel: "Encryption Key",
    outputTitle: "ENCRYPTED CIPHERTEXT",
    summaryKeyLabel: "ENCRYPTION KEY",
    processing: "ENCRYPTING...",
    done: "ENCRYPTED",
    reset: "ENCRYPT AGAIN",
    error:
      "An error occurred during encryption. Please check your inputs and try again.",
    responseField: "ciphertext",
    downloadLabel: "Encrypted",
  },
  decrypt: {
    header: "DECRYPTION",
    tab: "DECRYPT",
    fileTitle: "Add Ciphertext File",
    fileLabel: "CIPHERTEXT",
    textTitle: "Ciphertext",
    textPlaceholder: "Type or paste ciphertext to decrypt...",
    inputFilename: "ciphertext.txt",
    methodLabel: "Decryption Method",
    methodPlaceholder: "Select decryption method",
    keyLabel: "Decryption Key",
    outputTitle: "DECRYPTED PLAINTEXT",
    summaryKeyLabel: "DECRYPTION KEY",
    processing: "DECRYPTING...",
    done: "DECRYPTED",
    reset: "DECRYPT AGAIN",
    error:
      "An error occurred during decryption. Please check your inputs and try again.",
    responseField: "plaintext",
    downloadLabel: "Decrypted",
  },
} as const;

export default function CipherWorkspace({
  mode,
}: {
  mode: "encrypt" | "decrypt";
}) {
  const isEncrypt = mode === "encrypt";
  const copy = COPY[mode];

  const [state, setState] = useState<State>("idle");
  const [formState, setFormState] = useState(INITIAL_FORM_STATE);
  const [activeTab, setActiveTab] = useState(0);
  const [rawText, setRawText] = useState("");
  const [downloadFiles, setDownloadFiles] = useState<DownloadFile[]>([]);
  const [outputText, setOutputText] = useState<string | null>(null);
  const [timeTaken, setTimeTaken] = useState<number | null>(null);
  const [isGeneratingKey, setIsGeneratingKey] = useState(false);

  const isLocked = state === "processing" || state === "done";

  const handleFileChange = useCallback((file: File | null) => {
    setFormState((prev) => ({ ...prev, file }));
  }, []);

  const clearInputs = useCallback(() => {
    setRawText("");
    setFormState((prev) => ({ ...prev, file: null }));
  }, []);

  const clearResult = useCallback(() => {
    setState("idle");
    setActiveTab(0);
    setDownloadFiles([]);
    setOutputText(null);
    setTimeTaken(null);
  }, []);

  const { inputMode, handleModeChange } = useInputMode(
    state,
    clearInputs,
    clearResult,
  );

  const handleTextChange = useCallback(
    (text: string) => {
      setRawText(text);
      setFormState((prev) => ({
        ...prev,
        file: createTextInputFile(text, copy.inputFilename),
      }));
    },
    [copy.inputFilename],
  );

  const handleClear = useCallback(() => {
    setRawText("");
    setState("idle");
    setActiveTab(0);
    setFormState(INITIAL_FORM_STATE);
    setDownloadFiles([]);
    setOutputText(null);
    setTimeTaken(null);
  }, []);

  const updateKey = useCallback(
    (key: string) => {
      const inferred = isEncrypt ? {} : inferHexKeyParams(key);
      setFormState((prev) => ({
        ...prev,
        key,
        ...(inferred.aesSize ? { aesSize: inferred.aesSize } : {}),
        ...(inferred.rc5B !== undefined ? { rc5B: inferred.rc5B } : {}),
      }));
    },
    [isEncrypt],
  );

  const handleGenerateRandomKey = async () => {
    if (!formState.method) return;
    setIsGeneratingKey(true);
    try {
      let endpoint = `${API_URL}/${formState.method}/key`;
      if (formState.method === "aes") endpoint += `?bits=${formState.aesSize}`;
      else if (formState.method === "rc5") endpoint += `?b=${formState.rc5B}`;

      const res = await fetch(endpoint);
      if (!res.ok) throw new Error("Failed to generate key");
      const data = (await res.json()) as { key?: unknown; matrix?: unknown };
      const key =
        formState.method === "hill"
          ? JSON.stringify(data.matrix)
          : formatCipherKey(data.key ?? "");
      setFormState((prev) => ({ ...prev, key }));
      toast.add({ title: "Random key generated", type: "success" });
    } catch {
      toast.add({ title: "Failed to generate key", type: "error" });
    } finally {
      setIsGeneratingKey(false);
    }
  };

  const handleSubmit = async () => {
    if (!formState.file || !formState.method || !formState.key) return;
    setState("processing");
    const startTime = performance.now();

    try {
      const formData = new FormData();
      formData.append("file", formState.file);
      formData.append(
        "key",
        formState.method === "hill"
          ? serializeHillKey(formState.key)
          : formState.key,
      );
      if (formState.method === "rc5") {
        formData.append("w", formState.rc5W);
        formData.append("r", formState.rc5R.toString());
      }

      const res = await fetch(`${API_URL}/${formState.method}/${mode}`, {
        method: "POST",
        body: formData,
      });
      if (!res.ok) throw new Error(`${mode} request failed`);
      const data = (await res.json()) as Record<string, unknown>;

      const baseName = formState.file.name.replace(/\.[^.]+$/, "") || "file";
      const suffix = isEncrypt
        ? ALGO_SUFFIX_MAP[formState.method] || ""
        : "";
      const resultText = String(data[copy.responseField] ?? "");
      const files: DownloadFile[] = [
        makeDownloadFile(
          resultText,
          `${baseName}_${copy.downloadLabel}${suffix}.txt`,
          copy.downloadLabel,
        ),
      ];

      if (data.key !== undefined && data.key !== null) {
        files.push(
          makeDownloadFile(
            buildKeyDownloadText({
              method: formState.method,
              rawKey: data.key,
              aesSize: formState.aesSize,
              rc5W: formState.rc5W,
              rc5R: formState.rc5R,
              rc5B: formState.rc5B,
            }),
            `${baseName}_Key${suffix}.txt`,
            "Key",
          ),
        );
      }

      setOutputText(resultText);
      setDownloadFiles(files);
      setTimeTaken((performance.now() - startTime) / 1000);
      setState("done");
      setActiveTab(2);
      toast.add({
        title: isEncrypt ? "Encryption complete" : "Decryption complete",
        type: "success",
      });
    } catch (err) {
      const description =
        err instanceof Error && err.message.startsWith("Invalid Hill")
          ? err.message
          : copy.error;
      setState("idle");
      toast.add({
        title: isEncrypt ? "Encryption failed" : "Decryption failed",
        description,
        type: "error",
      });
    }
  };

  const ActionIcon = isEncrypt ? IconLock : IconLockOpen2;

  const tabs: GooeyNavItem[] = [
    { label: copy.tab, icon: <ActionIcon aria-hidden="true" /> },
    {
      label: "OUTPUT",
      icon: <IconFileDescription aria-hidden="true" />,
      disabled: state !== "done" || !outputText,
    },
    {
      label: "DOWNLOAD",
      icon: <IconDownload aria-hidden="true" />,
      disabled: state !== "done" || downloadFiles.length === 0,
    },
  ];

  return (
    <>
      <Header backButton titleText={copy.header} />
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
                  titleText={copy.fileTitle}
                  label={copy.fileLabel}
                  file={formState.file}
                  onFileChange={handleFileChange}
                  state={state}
                  className="w-full"
                />
              ) : (
                <DirectTextInput
                  title={copy.textTitle}
                  value={rawText}
                  onChange={handleTextChange}
                  placeholder={copy.textPlaceholder}
                  disabled={isLocked}
                />
              )}

              <div className="flex flex-col justify-center items-center gap-6 w-full">
                <Field>
                  <FieldLabel htmlFor={`${mode}-method-select`}>
                    {copy.methodLabel}
                  </FieldLabel>
                  <Select
                    value={formState.method || ""}
                    onValueChange={(method) => {
                      setFormState((prev) => ({
                        ...INITIAL_FORM_STATE,
                        file: prev.file,
                        method,
                      }));
                    }}
                    disabled={isLocked}
                  >
                    <SelectTrigger id={`${mode}-method-select`} className="w-full">
                      <SelectValue placeholder={copy.methodPlaceholder} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {CIPHER_METHODS.map((cipher) => (
                          <SelectItem key={cipher.value} value={cipher.value}>
                            {cipher.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>

                <CipherParams
                  method={formState.method}
                  aesSize={formState.aesSize}
                  rc5W={formState.rc5W}
                  rc5R={formState.rc5R}
                  rc5B={formState.rc5B}
                  disabled={isLocked}
                  onAesSizeChange={(aesSize) =>
                    setFormState((prev) => ({ ...prev, aesSize }))
                  }
                  onRc5WChange={(rc5W) =>
                    setFormState((prev) => ({ ...prev, rc5W }))
                  }
                  onRc5RChange={(rc5R) =>
                    setFormState((prev) => ({ ...prev, rc5R }))
                  }
                  onRc5BChange={(rc5B) =>
                    setFormState((prev) => ({ ...prev, rc5B }))
                  }
                />

                <Field>
                  <FieldLabel htmlFor={`${mode}-key`}>{copy.keyLabel}</FieldLabel>
                  <div className="flex w-full items-center gap-2">
                    <Input
                      id={`${mode}-key`}
                      placeholder="Enter Key"
                      value={formState.key}
                      onChange={(e) => updateKey(e.target.value)}
                      disabled={isLocked}
                      className="flex-1"
                    />
                    {isEncrypt ? (
                      <Button
                        type="button"
                        variant="outline"
                        className="min-w-24 sm:w-32 leading-none shrink-0 px-3"
                        disabled={
                          isLocked || !formState.method || isGeneratingKey
                        }
                        onClick={handleGenerateRandomKey}
                      >
                        {isGeneratingKey ? (
                          <IconLoader
                            className="size-4 animate-spin"
                            aria-hidden="true"
                          />
                        ) : (
                          <IconDice5 className="size-4" aria-hidden="true" />
                        )}
                        RANDOM
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        className="min-w-24 sm:w-32 leading-none shrink-0 px-3"
                        disabled={isLocked}
                        onClick={async () => {
                          try {
                            updateKey(await navigator.clipboard.readText());
                            toast.add({ title: "Key pasted", type: "info" });
                          } catch {
                            toast.add({
                              title: "Clipboard access denied",
                              type: "error",
                            });
                          }
                        }}
                      >
                        <IconClipboard className="size-4" aria-hidden="true" />
                        PASTE
                      </Button>
                    )}
                  </div>
                </Field>
              </div>
            </div>

            <WorkspaceActions
              state={state}
              disabled={!formState.file || !formState.method || !formState.key}
              idleLabel={copy.tab}
              idleIcon={<ActionIcon className="size-4" aria-hidden="true" />}
              processingLabel={copy.processing}
              doneLabel={copy.done}
              onSubmit={handleSubmit}
              onReset={handleClear}
            />
          </div>
        )}

        {activeTab === 1 && outputText && (
          <ResultPreview title={copy.outputTitle} content={outputText} />
        )}

        {activeTab === 2 && downloadFiles.length > 0 && (
          <DownloadSummary
            keyLabel={copy.summaryKeyLabel}
            keyValue={formState.key}
            timeTaken={timeTaken}
            downloadFiles={downloadFiles}
            resetLabel={copy.reset}
            onReset={handleClear}
          />
        )}
      </main>
    </>
  );
}
