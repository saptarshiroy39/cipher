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
  buildKeyDownloadText,
  CIPHER_METHODS,
  createTextInputFile,
  inferHexKeyParams,
  revokeDownloadUrls,
  type DownloadFile,
} from "@/lib/cipher";
import {
  IconCheck,
  IconClipboard,
  IconDownload,
  IconFileDescription,
  IconLoader,
  IconLockOpen2,
  IconReload,
  IconX,
} from "@tabler/icons-react";

const INITIAL_FORM_STATE = {
  file: null as File | null,
  decryptionMethod: null as string | null,
  decryptionKey: null as string | null,
  aesSize: "128",
  rc5W: "32",
  rc5R: 12,
  rc5B: 16,
};

export default function Decrypt() {
  const [state, setState] = useState<State>("idle");
  const [formState, setFormState] = useState(INITIAL_FORM_STATE);
  const [activeTab, setActiveTab] = useState(0);
  const [rawText, setRawText] = useState("");
  const [downloadFiles, setDownloadFiles] = useState<DownloadFile[]>([]);
  const [outputText, setOutputText] = useState<string | null>(null);
  const [timeTaken, setTimeTaken] = useState<number | null>(null);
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
        file: createTextInputFile(text, "ciphertext.txt"),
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

  const updateDecryptionKey = useCallback(
    (decryptionKey: string) => {
      const inferred = inferHexKeyParams(decryptionKey);
      setFormState((prev) => ({
        ...prev,
        decryptionKey,
        ...(inferred.aesSize ? { aesSize: inferred.aesSize } : {}),
        ...(inferred.rc5B !== undefined ? { rc5B: inferred.rc5B } : {}),
      }));
      clearError();
    },
    [clearError],
  );

  const handleDecrypt = async () => {
    setState("processing");
    const startTime = performance.now();

    try {
      const formData = new FormData();

      if (formState.file) {
        formData.append("file", formState.file);
      }
      if (formState.decryptionKey) {
        const key =
          formState.decryptionMethod === "hill"
            ? JSON.stringify({
                size: 2,
                matrix: JSON.parse(formState.decryptionKey),
              })
            : formState.decryptionKey;
        formData.append("key", key);
      }

      if (formState.decryptionMethod === "rc5") {
        formData.append("w", formState.rc5W);
        formData.append("r", formState.rc5R.toString());
      }

      const response = await axios.post(
        `${API_URL}/${formState.decryptionMethod}/decrypt`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } },
      );

      const files: DownloadFile[] = [];
      const baseName = formState.file?.name.replace(/\.[^.]+$/, "") || "file";

      const decText = response.data.plaintext || "";
      setOutputText(decText);
      const decTextBlob = new Blob([decText], { type: "text/plain" });
      files.push({
        url: window.URL.createObjectURL(decTextBlob),
        filename: `${baseName}_Decrypted.txt`,
        size: decTextBlob.size,
        label: "Decrypted",
      });

      if (response.data.key !== undefined && response.data.key !== null) {
        const keyStr = buildKeyDownloadText({
          method: formState.decryptionMethod,
          rawKey: response.data.key,
          aesSize: formState.aesSize,
          rc5W: formState.rc5W,
          rc5R: formState.rc5R,
          rc5B: formState.rc5B,
        });
        const keyBlob = new Blob([keyStr], { type: "text/plain" });
        files.push({
          url: window.URL.createObjectURL(keyBlob),
          filename: `${baseName}_Key.txt`,
          size: keyBlob.size,
          label: "Key",
        });
      }

      setDownloadFiles(files);
      setTimeTaken((performance.now() - startTime) / 1000);
      setState("done");
      setActiveTab(2);
    } catch (error) {
      console.error("Decryption error:", error);
      setState("error");
    }
  };

  const tabs: GooeyNavItem[] = [
    { label: "DECRYPT", icon: <IconLockOpen2 aria-hidden="true" /> },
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
      <Header backButton animation titleText="DECRYPTION" />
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
                  placeholder="Type or paste ciphertext to decrypt..."
                  disabled={isLocked}
                />
              )}

              <div className="flex flex-col justify-center items-center gap-6 w-full">
                <Field>
                  <FieldLabel htmlFor="decryption-method-select">
                    Decryption Method
                  </FieldLabel>
                  <Select
                    value={formState.decryptionMethod || ""}
                    onValueChange={(value) => {
                      setFormState((prev) => ({
                        ...INITIAL_FORM_STATE,
                        file: prev.file,
                        decryptionMethod: value,
                      }));
                      clearError();
                    }}
                    disabled={isLocked}
                  >
                    <SelectTrigger
                      id="decryption-method-select"
                      className="w-full"
                    >
                      <SelectValue placeholder="Select decryption method" />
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
                  method={formState.decryptionMethod}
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
                  <FieldLabel htmlFor="decryption-key">
                    Decryption Key
                  </FieldLabel>
                  <div className="flex w-full items-center gap-2">
                    <Input
                      id="decryption-key"
                      placeholder="Enter Key"
                      value={formState.decryptionKey || ""}
                      onChange={(e) => updateDecryptionKey(e.target.value)}
                      disabled={isLocked}
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      className="min-w-24 sm:w-32 leading-none shrink-0 px-3"
                      disabled={isLocked}
                      onClick={async () => {
                        try {
                          const text = await navigator.clipboard.readText();
                          updateDecryptionKey(text);
                        } catch {
                          // Ignore clipboard read denials cleanly
                        }
                      }}
                    >
                      <IconClipboard className="size-4" aria-hidden="true" />
                      PASTE
                    </Button>
                  </div>
                </Field>
              </div>
            </div>

            {state === "error" && (
              <ErrorBanner
                message="An error occurred during decryption. Please check your inputs and try again."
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
                  !formState.decryptionMethod ||
                  !formState.decryptionKey
                }
                onClick={handleDecrypt}
              >
                {state === "processing" ? (
                  <>
                    <IconLoader
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                    DECRYPTING...
                  </>
                ) : state === "done" ? (
                  <>
                    <IconCheck className="size-4" aria-hidden="true" />
                    DECRYPTED
                  </>
                ) : state === "error" ? (
                  <>
                    <IconX className="size-4" aria-hidden="true" />
                    FAILED
                  </>
                ) : (
                  <>
                    <IconLockOpen2 className="size-4" aria-hidden="true" />{" "}
                    DECRYPT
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
          <ResultPreview title="DECRYPTED PLAINTEXT" content={outputText} />
        )}

        {activeTab === 2 && downloadFiles.length > 0 && (
          <DownloadSummary
            keyLabel="DECRYPTION KEY"
            keyValue={formState.decryptionKey}
            timeTaken={timeTaken}
            downloadFiles={downloadFiles}
            resetLabel="DECRYPT AGAIN"
            onReset={handleClear}
          />
        )}
      </main>
    </>
  );
}
