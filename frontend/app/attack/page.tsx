import type { Metadata } from "next";
import AttackWorkspace from "@/components/AttackWorkspace";

export const metadata: Metadata = {
  title: "Frequency Analysis Attack | Cipher",
};

export default function AttackPage() {
  return <AttackWorkspace />;
}
