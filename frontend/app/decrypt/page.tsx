import type { Metadata } from "next";
import CipherWorkspace from "@/components/CipherWorkspace";

export const metadata: Metadata = {
  title: "Decrypt | Cipher",
};

export default function DecryptPage() {
  return <CipherWorkspace mode="decrypt" />;
}
