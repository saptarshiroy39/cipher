"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  AvatarGroup,
  AvatarGroupTooltip,
  AvatarGroupTooltipArrow,
} from "@animate-ui/react/primitives/avatar-group";
import McpPopover from "@/components/McpPopover";
import { HyperText } from "@/components/ui/hyper-text";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { IconArrowLeft } from "@tabler/icons-react";
import { KD_URL, SR_URL } from "@/lib/config";

const AUTHORS = [
  {
    initials: "SR",
    name: "Saptarshi Roy",
    href: SR_URL,
    className: "bg-success text-primary-foreground",
  },
  {
    initials: "KD",
    name: "Krishnendu Das",
    href: KD_URL,
    className: "bg-primary text-primary-foreground",
  },
] as const;

export default function Header({
  titleText,
  backButton = false,
}: {
  titleText?: string;
  backButton?: boolean;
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
            <Tooltip>
              <TooltipTrigger>
                <button
                  className="size-8 p-0 rounded-full bg-foreground/10 hover:bg-foreground/15 backdrop-blur-md flex items-center justify-center cursor-pointer transition-colors shrink-0"
                  onClick={handleBackClick}
                  aria-label="Go back"
                >
                  <IconArrowLeft className="size-4.5" aria-hidden="true" />
                </button>
              </TooltipTrigger>
              <TooltipContent>Go back</TooltipContent>
            </Tooltip>
          ) : (
            <Image
              src="/logo.svg"
              alt="Cipher Logo"
              width={32}
              height={32}
              className="object-contain shrink-0"
            />
          )}
          <HyperText>{titleText || "CIPHER"}</HyperText>
        </span>

        <AvatarGroup
          className="hidden sm:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 -space-x-2"
          invertOverlap
          side="bottom"
          sideOffset={8}
        >
          {AUTHORS.map((author) => (
            <a
              key={author.initials}
              href={author.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={author.name}
              className={`flex size-8 items-center justify-center rounded-full border-2 border-background font-mono text-[11px] font-semibold ${author.className}`}
            >
              {author.initials}
              <AvatarGroupTooltip className="z-50 rounded-md bg-popover/95 px-3 py-1.5 text-xs text-popover-foreground shadow-md ring-1 ring-foreground/5 backdrop-blur-md">
                <AvatarGroupTooltipArrow className="fill-popover/95" />
                {author.name}
              </AvatarGroupTooltip>
            </a>
          ))}
        </AvatarGroup>

        <div className="flex items-center gap-2">
          <McpPopover />
          <Tooltip>
            <TooltipTrigger>
              <ThemeToggle />
            </TooltipTrigger>
            <TooltipContent>Toggle theme</TooltipContent>
          </Tooltip>
        </div>
      </div>
    </header>
  );
}
