"use client";

import axios from "axios";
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
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { GooeyNavItem } from "@/components/ui/gooey-nav";
import type { State } from "@/components/FileSelector";
import { useInputMode } from "@/hooks/use-input-mode";
import DirectTextInput from "@/components/DirectTextInput";
import FileSelector from "@/components/FileSelector";
import ResultPreview from "@/components/ResultPreview";
import CipherParams from "@/components/CipherParams";
import WorkspaceToolbar from "@/components/WorkspaceToolbar";
import ErrorBanner from "@/components/ErrorBanner";
import DownloadSummary from "@/components/DownloadSummary";
import {
  ALGO_SUFFIX_MAP,
  buildKeyDownloadText,
  CIPHER_METHODS,
  createTextInputFile,
  formatCipherKey,
  revokeDownloadUrls,
  type DownloadFile,
} from "@/lib/cipher";
import {
  IconCheck,
  IconDice5,
  IconDownload,
  IconFileDescription,
  IconLoader,
  IconLock,
  IconReload,
  IconX,
} from "@tabler/icons-react";

const INITIAL_FORM_STATE = {
  file: null as File | null,
  encryptionMethod: null as string | null,
  encryptionKey: null as string | null,
  aesSize: "128",
  rc5W: "32",
  rc5R: 12,
  rc5B: 16,
};

export default function Encrypt() {
  const [state, setState] = useState<State>("idle");
  const [formState, setFormState] = useState(INITIAL_FORM_STATE);
  const [activeTab, setActiveTab] = useState(0);
  const [rawText, setRawText] = useState("");
  const [downloadFiles, setDownloadFiles] = useState<DownloadFile[]>([]);
  const [outputText, setOutputText] = useState<string | null>(null);
  const [timeTaken, setTimeTaken] = useState<number | null>(null);
  const [isGeneratingKey, setIsGeneratingKey] = useState(false);
  const clearFilesRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => revokeDownloadUrls(downloadFiles);
  }, [downloadFiles]);

  const isLocked = state === "processing" || state === "done";

  const clearError = useCallback(() => {
    setState((prev) => (prev === "error" ? "idle" : prev));
  }, []);

  const handleFileChange = useCallback(
    (file: File | null) => {
      setFormState((prev) => ({ ...prev, file }));
      clearError();
    },
    [clearError],
  );

  const clearInputs = useCallback(() => {
    clearFilesRef.current?.();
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
        file: createTextInputFile(text, "plaintext.txt"),
      }));
      clearError();
    },
    [clearError],
  );

  const handleSetClear = useCallback((clearFn: () => void) => {
    clearFilesRef.current = clearFn;
  }, []);

  const handleClear = useCallback(() => {
    clearFilesRef.current?.();
    setRawText("");
    setState("idle");
    setActiveTab(0);
    setFormState(INITIAL_FORM_STATE);
    setDownloadFiles([]);
    setOutputText(null);
    setTimeTaken(null);
  }, []);

  const handleGenerateRandomKey = async () => {
    if (!formState.encryptionMethod) return;

    clearError();
    setIsGeneratingKey(true);
    try {
      let endpoint = `${API_URL}/${formState.encryptionMethod}/key`;
      if (formState.encryptionMethod === "aes") {
        endpoint = `${API_URL}/aes/key?bits=${formState.aesSize}`;
      } else if (formState.encryptionMethod === "rc5") {
        endpoint = `${API_URL}/rc5/key?b=${formState.rc5B}`;
      }

      const response = await axios.get(endpoint);
      if (response.data) {
        const key =
          formState.encryptionMethod === "hill"
            ? JSON.stringify(response.data.matrix)
            : formatCipherKey(response.data.key ?? "");
        setFormState((prev) => ({ ...prev, encryptionKey: key }));
      }
    } catch (error) {
      console.error("Key generation error:", error);
    } finally {
      setIsGeneratingKey(false);
    }
  };

  const handleEncrypt = async () => {
    setState("processing");
    const startTime = performance.now();

    try {
      const formData = new FormData();

      if (formState.file) {
        formData.append("file", formState.file);
      }
      if (formState.encryptionKey) {
        const key =
          formState.encryptionMethod === "hill"
            ? JSON.stringify({
                size: 2,
                matrix: JSON.parse(formState.encryptionKey),
              })
            : formState.encryptionKey;
        formData.append("key", key);
      }

      if (formState.encryptionMethod === "rc5") {
        formData.append("w", formState.rc5W);
        formData.append("r", formState.rc5R.toString());
      }

      const response = await axios.post(
        `${API_URL}/${formState.encryptionMethod}/encrypt`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } },
      );

      const files: DownloadFile[] = [];
      const baseName = formState.file?.name.replace(/\.[^.]+$/, "") || "file";
      const suffix = formState.encryptionMethod
        ? ALGO_SUFFIX_MAP[formState.encryptionMethod] || ""
        : "";

      const encText = response.data.ciphertext || "";
      setOutputText(encText);
      const encTextBlob = new Blob([encText], { type: "text/plain" });
      files.push({
        url: window.URL.createObjectURL(encTextBlob),
        filename: `${baseName}_Encrypted${suffix}.txt`,
        size: encTextBlob.size,
        label: "Encrypted",
      });

      if (response.data.key !== undefined && response.data.key !== null) {
        const keyStr = buildKeyDownloadText({
          method: formState.encryptionMethod,
          rawKey: response.data.key,
          aesSize: formState.aesSize,
          rc5W: formState.rc5W,
          rc5R: formState.rc5R,
          rc5B: formState.rc5B,
        });
        const keyBlob = new Blob([keyStr], { type: "text/plain" });
        files.push({
          url: window.URL.createObjectURL(keyBlob),
          filename: `${baseName}_Key${suffix}.txt`,
          size: keyBlob.size,
          label: "Key",
        });
      }

      setDownloadFiles(files);
      setTimeTaken((performance.now() - startTime) / 1000);
      setState("done");
      setActiveTab(2);
    } catch (error) {
      console.error("Encryption error:", error);
      setState("error");
    }
  };

  const tabs: GooeyNavItem[] = [
    { label: "ENCRYPT", icon: <IconLock aria-hidden="true" /> },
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
      <Header backButton animation titleText="ENCRYPTION" />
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
                  titleText="Add Plaintext File"
                  label="PLAINTEXT"
                  setFile={handleFileChange}
                  state={state}
                  className="w-full"
                  onClearFilesReady={handleSetClear}
                />
              ) : (
                <DirectTextInput
                  title="Plaintext"
                  value={rawText}
                  onChange={handleTextChange}
                  placeholder="Type or paste plaintext to encrypt..."
                  disabled={isLocked}
                />
              )}

              <div className="flex flex-col justify-center items-center gap-6 w-full">
                <Field>
                  <FieldLabel htmlFor="encryption-method-select">
                    Encryption Method
                  </FieldLabel>
                  <Select
                    value={formState.encryptionMethod || ""}
                    onValueChange={(value) => {
                      setFormState((prev) => ({
                        ...INITIAL_FORM_STATE,
                        file: prev.file,
                        encryptionMethod: value,
                      }));
                      clearError();
                    }}
                    disabled={isLocked}
                  >
                    <SelectTrigger
                      id="encryption-method-select"
                      className="w-full"
                    >
                      <SelectValue placeholder="Select encryption method" />
                    </SelectTrigger>
                    <SelectContent position="popper">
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
                  method={formState.encryptionMethod}
                  aesSize={formState.aesSize}
                  rc5W={formState.rc5W}
                  rc5R={formState.rc5R}
                  rc5B={formState.rc5B}
                  disabled={isLocked}
                  onAesSizeChange={(aesSize) => {
                    setFormState((prev) => ({ ...prev, aesSize }));
                    clearError();
                  }}
                  onRc5WChange={(rc5W) => {
                    setFormState((prev) => ({ ...prev, rc5W }));
                    clearError();
                  }}
                  onRc5RChange={(rc5R) => {
                    setFormState((prev) => ({ ...prev, rc5R }));
                    clearError();
                  }}
                  onRc5BChange={(rc5B) => {
                    setFormState((prev) => ({ ...prev, rc5B }));
                    clearError();
                  }}
                />

                <Field>
                  <FieldLabel htmlFor="encryption-key">
                    Encryption Key
                  </FieldLabel>
                  <div className="flex w-full items-center gap-2">
                    <Input
                      id="encryption-key"
                      placeholder="Enter Key"
                      value={formState.encryptionKey || ""}
                      onChange={(e) => {
                        setFormState((prev) => ({
                          ...prev,
                          encryptionKey: e.target.value,
                        }));
                        clearError();
                      }}
                      disabled={isLocked}
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      className="min-w-24 sm:w-32 leading-none shrink-0 px-3"
                      disabled={
                        isLocked ||
                        !formState.encryptionMethod ||
                        isGeneratingKey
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
                  </div>
                </Field>
              </div>
            </div>

            {state === "error" && (
              <ErrorBanner
                message="An error occurred during encryption. Please check your inputs and try again."
                onRetry={() => setState("idle")}
              />
            )}

            <div className="grid grid-cols-2 gap-4 w-full">
              <Button
                type="button"
                className="w-full leading-none"
                disabled={
                  state !== "idle" ||
                  !formState.file ||
                  !formState.encryptionMethod ||
                  !formState.encryptionKey
                }
                onClick={handleEncrypt}
              >
                {state === "processing" ? (
                  <>
                    <IconLoader
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                    ENCRYPTING...
                  </>
                ) : state === "done" ? (
                  <>
                    <IconCheck className="size-4" aria-hidden="true" />
                    ENCRYPTED
                  </>
                ) : state === "error" ? (
                  <>
                    <IconX className="size-4" aria-hidden="true" />
                    FAILED
                  </>
                ) : (
                  <>
                    <IconLock className="size-4" aria-hidden="true" /> ENCRYPT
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

        {activeTab === 1 && outputText && (
          <ResultPreview title="ENCRYPTED CIPHERTEXT" content={outputText} />
        )}

        {activeTab === 2 && downloadFiles.length > 0 && (
          <DownloadSummary
            keyLabel="ENCRYPTION KEY"
            keyValue={formState.encryptionKey}
            timeTaken={timeTaken}
            downloadFiles={downloadFiles}
            resetLabel="ENCRYPT AGAIN"
            onReset={handleClear}
          />
        )}
      </main>
    </>
  );
}
