import type { Metadata } from "next";
import ReportWorkspace from "@/components/ReportWorkspace";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Generate Report",
  description:
    "Compare original and recovered text to compute character, word, line, and overall accuracy metrics with a downloadable report.",
  path: "/report",
});

export default function ReportPage() {
  return <ReportWorkspace />;
}
