import type { Metadata } from "next";
import AttackWorkspace from "@/components/AttackWorkspace";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Frequency Analysis Attack",
  description:
    "Break Caesar, Permutation, Vigenère, and Hill ciphers using streaming frequency analysis with live progress and recovered plaintext.",
  path: "/attack",
});

export default function AttackPage() {
  return <AttackWorkspace />;
}
