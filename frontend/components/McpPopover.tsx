"use client";

import { Popover } from "radix-ui";
import { IconCopy, IconMcp } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { MCP_URL } from "@/lib/config";

const MCP_CONFIG = JSON.stringify(
  { mcpServers: { cipher: { url: MCP_URL } } },
  null,
  2,
);

function CopyBlock({
  label,
  value,
  toastTitle,
}: {
  label: string;
  value: string;
  toastTitle: string;
}) {
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      toast.add({ title: toastTitle, type: "success" });
    } catch {
      toast.add({ title: "Failed to copy", type: "error" });
    }
  };

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
        <Button
          type="button"
          variant="outline"
          size="xs"
          onClick={handleCopy}
          className="px-3"
          aria-label={`Copy ${label}`}
        >
          <IconCopy className="size-3.5" aria-hidden="true" />
          COPY
        </Button>
      </div>
      <pre className="rounded-md bg-foreground/5 p-2.5 text-[11px] leading-relaxed whitespace-pre-wrap break-all sm:whitespace-pre">
        <code>{value}</code>
      </pre>
    </div>
  );
}

export default function McpPopover() {
  return (
    <Popover.Root>
      <Tooltip>
        <TooltipTrigger>
          <Popover.Trigger asChild>
            <button
              type="button"
              aria-label="MCP Server"
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-foreground/10 hover:bg-foreground/15 backdrop-blur-md transition-colors cursor-pointer"
            >
              <IconMcp size={18} aria-hidden="true" />
            </button>
          </Popover.Trigger>
        </TooltipTrigger>
        <TooltipContent>MCP Server</TooltipContent>
      </Tooltip>

      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={8}
          collisionPadding={16}
          className="z-50 flex w-[calc(100vw-2rem)] sm:w-fit flex-col gap-3 rounded-lg bg-popover/95 p-4 text-popover-foreground shadow-lg ring-1 ring-foreground/5 backdrop-blur-md outline-none"
        >
          <div className="flex items-center justify-between">
            <span className="font-heading text-sm tracking-wider">
              MCP SERVER
            </span>
            <span className="text-[11px] text-muted-foreground">
              Streamable HTTP
            </span>
          </div>
          <CopyBlock label="Endpoint" value={MCP_URL} toastTitle="MCP URL copied" />
          <CopyBlock label="Config" value={MCP_CONFIG} toastTitle="MCP config copied" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
