import type { Metadata } from "next";
import ReportWorkspace from "@/components/ReportWorkspace";

export const metadata: Metadata = {
  title: "Generate Report | Cipher",
};

export default function ReportPage() {
  return <ReportWorkspace />;
}
