"use client";

import Link from "next/link";
import { InteractiveHoverButton } from "@/components/ui/interactive-hover-button";
import { MorphingText } from "@/components/ui/morphing-text";

export default function NotFound() {
  return (
    <main
      id="main"
      className="flex flex-col items-center justify-center gap-12 min-h-screen p-4 text-center bg-background"
    >
      <div className="w-full max-w-xl py-6">
        <MorphingText texts={["404", "Not Found"]} className="text-primary" />
      </div>
      <Link href="/" className="mt-6">
        <InteractiveHoverButton>Return Home</InteractiveHoverButton>
      </Link>
    </main>
  );
}
