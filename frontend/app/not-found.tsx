"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { MorphingText } from "@/components/ui/morphing-text";
import { IconHome } from "@tabler/icons-react";

export default function NotFound() {
  return (
    <main
      id="main"
      className="flex flex-col items-center justify-center gap-12 min-h-screen p-4 text-center bg-background"
    >
      <div className="w-full max-w-xl py-6">
        <MorphingText texts={["404", "Not Found"]} className="text-primary" />
      </div>
      <Button
        size="lg"
        variant="default"
        className="mt-6 text-sm md:text-base"
        asChild
      >
        <Link href="/">
          <IconHome className="size-5" aria-hidden="true" />
          RETURN HOME
        </Link>
      </Button>
    </main>
  );
}
