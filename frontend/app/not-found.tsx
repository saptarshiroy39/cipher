"use client";

import Link from "next/link";
import FlickeringGrid from "@/components/FlickeringGrid";
import { InteractiveHoverButton } from "@/components/ui/interactive-hover-button";
import { MorphingText } from "@/components/ui/morphing-text";

export default function NotFound() {
  return (
    <>
      <FlickeringGrid />
      <main
        id="main"
        className="relative z-10 flex flex-col items-center justify-center gap-12 min-h-screen p-4 text-center"
      >
        <div className="w-full max-w-xl py-6">
          <MorphingText texts={["404", "Not Found"]} className="text-primary" />
        </div>
        <Link href="/" className="mt-6">
          <InteractiveHoverButton>Home</InteractiveHoverButton>
        </Link>
      </main>
    </>
  );
}
