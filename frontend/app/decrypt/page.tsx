import type { Metadata } from "next";
import CipherWorkspace from "@/components/CipherWorkspace";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Decrypt",
  description:
    "Decrypt ciphertext from text or .txt files across Caesar, Permutation, Playfair, Hill, Vigenère, DES, AES, and RC5 ciphers.",
  path: "/decrypt",
});

export default function DecryptPage() {
  return <CipherWorkspace mode="decrypt" />;
}
