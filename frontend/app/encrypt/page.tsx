import type { Metadata } from "next";
import CipherWorkspace from "@/components/CipherWorkspace";

export const metadata: Metadata = {
  title: "Encrypt | Cipher",
};

export default function EncryptPage() {
  return <CipherWorkspace mode="encrypt" />;
}
