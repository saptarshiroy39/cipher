import Link from "next/link";
import Github from "@thesvg/react/github";
import FlickeringGrid from "@/components/FlickeringGrid";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { Badge } from "@/components/ui/badge";
import { InteractiveHoverButton } from "@/components/ui/interactive-hover-button";
import { SUPPORTED_CIPHERS } from "@/lib/cipher";

export default function Home() {
  return (
    <>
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
              analysis attacks, and modern block encryption.
            </p>
          </div>

          <div className="flex w-full flex-wrap justify-center gap-2">
            {SUPPORTED_CIPHERS.map((cipher) => (
              <Badge key={cipher}>{cipher}</Badge>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link href="/playground">
              <InteractiveHoverButton>Open Playground</InteractiveHoverButton>
            </Link>
            <a
              href="https://github.com/saptarshiroy39/cipher"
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
