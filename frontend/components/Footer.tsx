"use client";

import Link from "next/link";

const REPO_URL = "https://github.com/saptarshiroy39/cipher";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 border-t border-dotted border-border px-4 sm:px-6 py-4 sm:py-5 font-mono text-xs sm:text-sm text-muted-foreground sm:flex-row sm:gap-4">
      <p>
        © <span suppressHydrationWarning>{currentYear}</span>{" "}
        <a
          target="_blank"
          rel="noopener noreferrer"
          href="https://saptarshiroy.com"
          className="font-medium text-foreground underline underline-offset-4 transition-colors hover:text-primary"
        >
          SR
        </a>{" "}
        &{" "}
        <a
          target="_blank"
          rel="noopener noreferrer"
          href="https://itskdhere.com"
          className="font-medium text-foreground underline underline-offset-4 transition-colors hover:text-primary"
        >
          KD
        </a>
        . All rights reserved.
      </p>

      <nav
        aria-label="Footer links"
        className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1"
      >
        <Link
          href="/playground"
          className="transition-colors hover:text-foreground"
        >
          Playground
        </Link>
        <span aria-hidden="true">·</span>
        <a
          target="_blank"
          rel="noopener noreferrer"
          href={REPO_URL}
          className="transition-colors hover:text-foreground"
        >
          GitHub
        </a>
        <span aria-hidden="true">·</span>
        <a
          target="_blank"
          rel="noopener noreferrer"
          href="/llms.txt"
          className="transition-colors hover:text-foreground"
        >
          llms.txt
        </a>
        <span aria-hidden="true">·</span>
        <a
          target="_blank"
          rel="noopener noreferrer"
          href={`${REPO_URL}/blob/main/LICENSE`}
          className="transition-colors hover:text-foreground"
        >
          MIT
        </a>
      </nav>
    </footer>
  );
}
