import type { Metadata } from "next";
import CipherWorkspace from "@/components/CipherWorkspace";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Encrypt",
  description:
    "Encrypt text or .txt files using Caesar, Permutation, Playfair, Hill, Vigenère, DES, AES, or RC5 with custom or randomly generated keys.",
  path: "/encrypt",
});

export default function EncryptPage() {
  return <CipherWorkspace mode="encrypt" />;
}
