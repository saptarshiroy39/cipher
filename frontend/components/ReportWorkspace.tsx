"use client";

import { useCallback, useState } from "react";
import {
  IconAbc,
  IconClipboardList,
  IconClock,
  IconDownload,
  IconFileDescription,
  IconFileInfo,
  IconLetterCase,
  IconLineHeight,
  IconMessageReport,
  IconPercentage,
  IconRuler2,
} from "@tabler/icons-react";
import Header from "@/components/Header";
import { toast } from "@/components/ui/toast";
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
import WorkspaceActions from "@/components/WorkspaceActions";
import { useInputMode } from "@/hooks/use-input-mode";
import { API_URL } from "@/lib/config";
import {
  createTextInputFile,
  makeDownloadFile,
  type DownloadFile,
} from "@/lib/cipher";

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

export default function ReportWorkspace() {
  const [state, setState] = useState<State>("idle");
  const [activeTab, setActiveTab] = useState(0);
  const [originalRawText, setOriginalRawText] = useState("");
  const [attackedRawText, setAttackedRawText] = useState("");
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [attackedFile, setAttackedFile] = useState<File | null>(null);
  const [reportFile, setReportFile] = useState<DownloadFile | null>(null);
  const [reportStats, setReportStats] = useState<ReportStats | null>(null);
  const [timeTaken, setTimeTaken] = useState<number | null>(null);

  const isLocked = state === "processing" || state === "done";

  const handleOriginalFileChange = useCallback((file: File | null) => {
    setOriginalFile(file);
  }, []);

  const handleAttackedFileChange = useCallback((file: File | null) => {
    setAttackedFile(file);
  }, []);

  const clearInputs = useCallback(() => {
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
    setTimeTaken(null);
  }, []);

  const { inputMode, handleModeChange } = useInputMode(
    state,
    clearInputs,
    clearResult,
  );

  const handleOriginalTextChange = useCallback((text: string) => {
    setOriginalRawText(text);
    setOriginalFile(createTextInputFile(text, "original.txt"));
  }, []);

  const handleAttackedTextChange = useCallback((text: string) => {
    setAttackedRawText(text);
    setAttackedFile(createTextInputFile(text, "recovered.txt"));
  }, []);

  const handleClear = useCallback(() => {
    clearInputs();
    clearResult();
  }, [clearInputs, clearResult]);

  const handleGenerateReport = async () => {
    if (!originalFile || !attackedFile) return;

    const formData = new FormData();
    formData.append("original", originalFile);
    formData.append("recovered", attackedFile);

    setState("processing");
    const startTime = performance.now();

    try {
      const res = await fetch(`${API_URL}/report`, {
        method: "POST",
        body: formData,
      });
      if (!res.ok) throw new Error("Report request failed");

      const headerFilename = res.headers
        .get("content-disposition")
        ?.match(/filename="?([^";]+)"?/)?.[1];
      const filename =
        headerFilename ||
        `${originalFile.name.replace(/\.[^.]+$/, "")}_Report.txt`;

      const reportText = await res.text();
      setReportStats(parseReportStats(reportText));
      setReportFile(makeDownloadFile(reportText, filename, "Report"));
      setTimeTaken((performance.now() - startTime) / 1000);
      setState("done");
      setActiveTab(2);
      toast.add({ title: "Report generated", type: "success" });
    } catch {
      setState("idle");
      toast.add({
        title: "Report generation failed",
        description: "Please check your files and try again.",
        type: "error",
      });
    }
  };

  const tabs: GooeyNavItem[] = [
    { label: "REPORT", icon: <IconClipboardList aria-hidden="true" /> },
    {
      label: "OUTPUT",
      icon: <IconFileDescription aria-hidden="true" />,
      disabled: state !== "done" || !reportFile,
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
      <Header backButton titleText="COMPARISON" />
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
                    file={originalFile}
                    onFileChange={handleOriginalFileChange}
                    state={state}
                    className="w-full"
                  />
                  <FileSelector
                    titleText="Add Recovered File"
                    label="RECOVERED"
                    file={attackedFile}
                    onFileChange={handleAttackedFileChange}
                    state={state}
                    className="w-full"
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

            <WorkspaceActions
              state={state}
              disabled={!originalFile || !attackedFile}
              idleLabel="COMPARE"
              idleIcon={
                <IconClipboardList className="size-4" aria-hidden="true" />
              }
              processingLabel="COMPARING..."
              doneLabel="GENERATED"
              onSubmit={handleGenerateReport}
              onReset={handleClear}
            />
          </div>
        )}

        {activeTab === 1 && reportFile && (
          <ResultPreview
            title="COMPARISON REPORT"
            content={reportFile.content}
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
