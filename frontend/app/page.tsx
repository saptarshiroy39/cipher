import type { Metadata } from "next";
import Link from "next/link";
import Github from "@thesvg/react/github";
import FlickeringGrid from "@/components/FlickeringGrid";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { Badge } from "@/components/ui/badge";
import { InteractiveHoverButton } from "@/components/ui/interactive-hover-button";
import { SUPPORTED_CIPHERS } from "@/lib/cipher";
import { KD_URL, MCP_URL, REPO_URL, SR_URL } from "@/lib/config";
import { SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  alternates: { canonical: SITE_URL },
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Cipher",
  url: SITE_URL,
  applicationCategory: "SecurityApplication",
  operatingSystem: "Any",
  description:
    "A minimal cryptography toolkit for classical ciphers, frequency analysis attacks, modern block encryption, and an MCP server for AI apps.",
  featureList: [
    "Caesar, Permutation, Vigenère, Playfair (8x8), Hill (2x2), DES, AES, and RC5 encryption and decryption",
    "Frequency analysis attacks with live progress streaming",
    "Comparison accuracy reports",
    `Model Context Protocol (MCP) server at ${MCP_URL}`,
  ],
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  author: [
    { "@type": "Person", name: "Saptarshi Roy", url: SR_URL },
    { "@type": "Person", name: "Krishnendu Das", url: KD_URL },
  ],
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
      <FlickeringGrid />
      <div className="relative z-10 flex flex-1 flex-col">
        <Header />

        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center gap-6 sm:gap-8 px-4 sm:px-6 py-6 text-center">
          <div className="flex w-full flex-col items-center gap-4">
            <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-normal tracking-tight leading-[1.06]">
              Encrypt, decrypt, attack & compare ciphers.
            </h1>
            <p className="max-w-3xl font-sans text-sm sm:text-base font-bold text-muted-foreground leading-relaxed">
              A minimal cryptography toolkit for classical ciphers, frequency
              analysis attacks, modern block encryption, and an MCP server.
            </p>
          </div>

          <div className="flex w-full flex-wrap justify-center gap-2">
            {SUPPORTED_CIPHERS.map((cipher) => (
              <Badge key={cipher}>{cipher}</Badge>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link href="/playground">
              <InteractiveHoverButton>Playground</InteractiveHoverButton>
            </Link>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-transparent bg-foreground/10 px-6 py-2 text-xs sm:text-sm font-semibold backdrop-blur-md transition-colors hover:bg-foreground/15"
            >
              <Github variant="mono" className="size-4 shrink-0" />
              GitHub
            </a>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
}
