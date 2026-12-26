"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { HyperText } from "@/components/ui/hyper-text";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { IconArrowLeft } from "@tabler/icons-react";

export default function Header({
  titleText,
  backButton = false,
  animation = false,
}: {
  titleText?: string;
  backButton?: boolean;
  animation?: boolean;
}) {
  const router = useRouter();

  const handleBackClick = () => {
    try {
      if (
        document.referrer &&
        new URL(document.referrer).origin === window.location.origin &&
        window.history.length > 1
      ) {
        router.back();
        return;
      }
    } catch {
      // Fall back to home if referrer URL is invalid
    }
    router.push("/");
  };

  return (
    <header className="flex justify-center items-center px-4 sm:px-6 py-4 w-full">
      <div className="relative flex justify-between items-center w-full max-w-6xl">
        <span className="flex justify-center items-center gap-2 text-base sm:text-lg md:text-xl font-bold leading-none font-mono tracking-tight max-w-[calc(100%-60px)] sm:max-w-none truncate">
          {backButton ? (
            <button
              className="size-8 p-0 border rounded-full bg-accent hover:bg-accent/70 flex items-center justify-center border-border cursor-pointer transition-colors shrink-0"
              onClick={handleBackClick}
              aria-label="Go back"
            >
              <IconArrowLeft className="size-4.5" aria-hidden="true" />
            </button>
          ) : (
            <Image
              src="/logo.png"
              alt="Cipher Logo"
              width={32}
              height={32}
              className="object-contain shrink-0"
            />
          )}
          {animation ? (
            <HyperText as="span">{titleText || "CIPHER"}</HyperText>
          ) : (
            <span className="truncate">{titleText || "CIPHER"}</span>
          )}
        </span>

        <div className="hidden sm:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 justify-center items-center gap-1 text-sm text-muted-foreground font-mono">
          <a
            href="https://hirishi.in"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-foreground transition-colors px-1.5 py-1 -my-1"
          >
            SR
          </a>
          <span className="select-none">•</span>
          <a
            href="https://itskdhere.com"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-foreground transition-colors px-1.5 py-1 -my-1"
          >
            KD
          </a>
        </div>

        <ThemeToggle className="shrink-0 aspect-square" title="Toggle theme" />
      </div>
    </header>
  );
}
