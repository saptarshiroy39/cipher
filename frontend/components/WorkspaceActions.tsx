"use client";

import type { ReactNode } from "react";
import { IconCheck, IconLoader, IconReload } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import type { State } from "@/components/FileSelector";

export default function WorkspaceActions({
  state,
  disabled,
  idleLabel,
  idleIcon,
  processingLabel,
  doneLabel,
  onSubmit,
  onReset,
}: {
  state: State;
  disabled: boolean;
  idleLabel: string;
  idleIcon: ReactNode;
  processingLabel: string;
  doneLabel: string;
  onSubmit: () => void;
  onReset: () => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-4 w-full">
      <Button
        type="button"
        className="w-full leading-none"
        disabled={state !== "idle" || disabled}
        onClick={onSubmit}
      >
        {state === "processing" ? (
          <>
            <IconLoader className="size-4 animate-spin" aria-hidden="true" />
            {processingLabel}
          </>
        ) : state === "done" ? (
          <>
            <IconCheck className="size-4" aria-hidden="true" />
            {doneLabel}
          </>
        ) : (
          <>
            {idleIcon}
            {idleLabel}
          </>
        )}
      </Button>
      <Button
        type="button"
        className="w-full leading-none"
        variant="destructive"
        disabled={state === "processing"}
        onClick={onReset}
      >
        <IconReload className="size-4" aria-hidden="true" />
        RESET
      </Button>
    </div>
  );
}
