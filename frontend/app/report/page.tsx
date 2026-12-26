"use client";

import axios from "axios";
import { useCallback, useEffect, useRef, useState } from "react";
import Header from "@/components/Header";
import { API_URL } from "@/lib/config";
import { Button } from "@/components/ui/button";
import type { GooeyNavItem } from "@/components/ui/gooey-nav";
import { formatBytes } from "@/hooks/use-file-upload";
import type { State } from "@/components/FileSelector";
import FileSelector from "@/components/FileSelector";
import DirectTextInput from "@/components/DirectTextInput";
import DownloadSummary, {
  type SummaryMetric,
} from "@/components/DownloadSummary";
import ResultPreview from "@/components/ResultPreview";
import WorkspaceToolbar from "@/components/WorkspaceToolbar";
import ErrorBanner from "@/components/ErrorBanner";
import { useInputMode } from "@/hooks/use-input-mode";
import { createTextInputFile, type DownloadFile } from "@/lib/cipher";
import {
  IconCheck,
  IconClock,
  IconDownload,
  IconFileDescription,
  IconFileInfo,
  IconLoader,
  IconReload,
  IconPercentage,
  IconAbc,
  IconLineHeight,
  IconLetterCase,
  IconRuler2,
  IconMessageReport,
  IconClipboardList,
  IconX,
} from "@tabler/icons-react";

interface ReportStats {
  overallAccuracy: string;
  lengthDifference: string;
  alphabetAccuracy: string;
  wordAccuracy: string;
  lineAccuracy: string;
  verdict: string;
}

function parseReportStats(reportText: string): ReportStats {
  const lines = reportText.split("\n");
  const get = (prefix: string) =>
    lines
      .find((l) => l.startsWith(prefix))
      ?.replace(prefix, "")
      .trim() ?? "N/A";

  return {
    overallAccuracy: get("Overall accuracy:"),
    lengthDifference: get("Length difference:"),
    alphabetAccuracy: get("Alphabet accuracy:"),
    wordAccuracy: get("Word accuracy:"),
    lineAccuracy: get("Line accuracy:"),
    verdict: get("VERDICT:"),
  };
}

export default function Report() {
  const [state, setState] = useState<State>("idle");
  const [activeTab, setActiveTab] = useState(0);
  const [originalRawText, setOriginalRawText] = useState("");
  const [attackedRawText, setAttackedRawText] = useState("");
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [attackedFile, setAttackedFile] = useState<File | null>(null);
  const [reportFile, setReportFile] = useState<DownloadFile | null>(null);
  const [reportStats, setReportStats] = useState<ReportStats | null>(null);
  const [reportContent, setReportContent] = useState<string | null>(null);
  const [timeTaken, setTimeTaken] = useState<number | null>(null);
  const clearOriginalRef = useRef<(() => void) | null>(null);
  const clearAttackedRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const url = reportFile?.url;
    return () => {
      if (url) window.URL.revokeObjectURL(url);
    };
  }, [reportFile]);

  const isLocked = state === "processing" || state === "done";

  const clearError = useCallback(() => {
    setState((prev) => (prev === "error" ? "idle" : prev));
  }, []);

  const handleOriginalFileChange = useCallback(
    (file: File | null) => {
      setOriginalFile(file);
      clearError();
    },
    [clearError],
  );

  const handleAttackedFileChange = useCallback(
    (file: File | null) => {
      setAttackedFile(file);
      clearError();
    },
    [clearError],
  );

  const clearInputs = useCallback(() => {
    clearOriginalRef.current?.();
    clearAttackedRef.current?.();
    setOriginalRawText("");
    setAttackedRawText("");
    setOriginalFile(null);
    setAttackedFile(null);
  }, []);

  const clearResult = useCallback(() => {
    setState("idle");
    setActiveTab(0);
    setReportFile(null);
    setReportStats(null);
    setReportContent(null);
    setTimeTaken(null);
  }, []);

  const { inputMode, handleModeChange } = useInputMode(
    state,
    clearInputs,
    clearResult,
  );

  const handleOriginalTextChange = useCallback(
    (text: string) => {
      setOriginalRawText(text);
      setOriginalFile(createTextInputFile(text, "original.txt"));
      clearError();
    },
    [clearError],
  );

  const handleAttackedTextChange = useCallback(
    (text: string) => {
      setAttackedRawText(text);
      setAttackedFile(createTextInputFile(text, "recovered.txt"));
      clearError();
    },
    [clearError],
  );

  const handleSetClearOriginal = useCallback((clearFn: () => void) => {
    clearOriginalRef.current = clearFn;
  }, []);

  const handleSetClearAttacked = useCallback((clearFn: () => void) => {
    clearAttackedRef.current = clearFn;
  }, []);

  const handleClear = useCallback(() => {
    clearOriginalRef.current?.();
    clearAttackedRef.current?.();
    setOriginalRawText("");
    setAttackedRawText("");
    setState("idle");
    setActiveTab(0);
    setOriginalFile(null);
    setAttackedFile(null);
    setReportFile(null);
    setReportStats(null);
    setReportContent(null);
    setTimeTaken(null);
  }, []);

  const handleGenerateReport = async () => {
    if (!originalFile || !attackedFile) return;

    const formData = new FormData();
    formData.append("original", originalFile);
    formData.append("recovered", attackedFile);

    setState("processing");
    const startTime = performance.now();

    try {
      const response = await axios.post(`${API_URL}/report`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
        responseType: "blob",
      });

      const blob = new Blob([response.data]);
      const url = window.URL.createObjectURL(blob);

      const contentDisposition = response.headers["content-disposition"];
      const headerFilename = contentDisposition?.match(
        /filename="?([^";]+)"?/,
      )?.[1];
      const filename =
        headerFilename ||
        `${originalFile.name.replace(/\.[^.]+$/, "")}_Report.txt`;

      const reportText = await blob.text();
      setReportContent(reportText);
      setReportStats(parseReportStats(reportText));
      setReportFile({ url, filename, size: blob.size, label: "Report" });
      setTimeTaken((performance.now() - startTime) / 1000);
      setState("done");
      setActiveTab(2);
    } catch (error) {
      console.error("Report generation error:", error);
      setState("error");
    }
  };

  const tabs: GooeyNavItem[] = [
    { label: "REPORT", icon: <IconClipboardList aria-hidden="true" /> },
    {
      label: "OUTPUT",
      icon: <IconFileDescription aria-hidden="true" />,
      disabled: state !== "done" || !reportContent,
    },
    {
      label: "DOWNLOAD",
      icon: <IconDownload aria-hidden="true" />,
      disabled: state !== "done" || !reportStats,
    },
  ];

  const leftMetrics: SummaryMetric[] = reportStats
    ? [
        ...(reportFile
          ? [
              {
                label: "FILE SIZE",
                value: formatBytes(reportFile.size),
                Icon: IconFileInfo,
              },
            ]
          : []),
        ...(timeTaken !== null
          ? [
              {
                label: "TIME TAKEN",
                value: `${timeTaken.toFixed(2)}s`,
                Icon: IconClock,
              },
            ]
          : []),
        {
          label: "VERDICT",
          value: reportStats.verdict,
          Icon: IconMessageReport,
        },
        {
          label: "LENGTH DIFFERENCE",
          value: reportStats.lengthDifference,
          Icon: IconRuler2,
        },
      ]
    : [];

  const rightMetrics: SummaryMetric[] = reportStats
    ? [
        {
          label: "OVERALL ACCURACY",
          value: reportStats.overallAccuracy,
          Icon: IconPercentage,
        },
        {
          label: "LINE ACCURACY",
          value: reportStats.lineAccuracy,
          Icon: IconLineHeight,
        },
        {
          label: "WORD ACCURACY",
          value: reportStats.wordAccuracy,
          Icon: IconAbc,
        },
        {
          label: "ALPHABET ACCURACY",
          value: reportStats.alphabetAccuracy,
          Icon: IconLetterCase,
        },
      ]
    : [];

  return (
    <>
      <Header backButton animation titleText="COMPARISON" />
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
                <>
                  <FileSelector
                    titleText="Add Original File"
                    label="ORIGINAL"
                    setFile={handleOriginalFileChange}
                    state={state}
                    className="w-full"
                    onClearFilesReady={handleSetClearOriginal}
                  />
                  <FileSelector
                    titleText="Add Recovered File"
                    label="RECOVERED"
                    setFile={handleAttackedFileChange}
                    state={state}
                    className="w-full"
                    onClearFilesReady={handleSetClearAttacked}
                  />
                </>
              ) : (
                <>
                  <DirectTextInput
                    title="ORIGINAL"
                    value={originalRawText}
                    onChange={handleOriginalTextChange}
                    placeholder="Type or paste original text..."
                    disabled={isLocked}
                  />
                  <DirectTextInput
                    title="RECOVERED"
                    value={attackedRawText}
                    onChange={handleAttackedTextChange}
                    placeholder="Type or paste recovered text..."
                    disabled={isLocked}
                  />
                </>
              )}
            </div>

            {state === "error" && (
              <ErrorBanner
                message="An error occurred while generating the report. Please check your files and try again."
                onRetry={() => setState("idle")}
              />
            )}

            <div className="grid grid-cols-2 gap-4 w-full">
              <Button
                type="button"
                className="w-full leading-none"
                disabled={state !== "idle" || !originalFile || !attackedFile}
                onClick={handleGenerateReport}
              >
                {state === "processing" ? (
                  <>
                    <IconLoader
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                    COMPARING...
                  </>
                ) : state === "done" ? (
                  <>
                    <IconCheck className="size-4" aria-hidden="true" />
                    GENERATED
                  </>
                ) : state === "error" ? (
                  <>
                    <IconX className="size-4" aria-hidden="true" />
                    FAILED
                  </>
                ) : (
                  <>
                    <IconClipboardList className="size-4" aria-hidden="true" />
                    COMPARE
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

        {activeTab === 1 && reportContent && (
          <ResultPreview
            title="COMPARISON REPORT"
            content={reportContent}
            defaultWrap={false}
          />
        )}

        {activeTab === 2 && reportStats && (
          <DownloadSummary
            metricColumns={[leftMetrics, rightMetrics]}
            downloadFiles={reportFile ? [reportFile] : []}
            resetLabel="GENERATE AGAIN"
            onReset={handleClear}
          />
        )}
      </main>
    </>
  );
}
