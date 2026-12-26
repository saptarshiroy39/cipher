"use client";

import { useCallback, useState } from "react";
import type { State } from "@/components/FileSelector";
import type { InputMode } from "@/components/ModeSelector";

/**
 * Shared input mode switcher (file vs direct text) that clears active inputs
 * and resets prior output/error state across all workflow pages.
 */
export function useInputMode(
  state: State,
  onClearInputs: () => void,
  onClearResult: () => void,
) {
  const [inputMode, setInputMode] = useState<InputMode>("file");

  const handleModeChange = useCallback(
    (newMode: InputMode) => {
      if (state === "processing" || newMode === inputMode) return;
      setInputMode(newMode);
      onClearInputs();
      if (state === "done" || state === "error") {
        onClearResult();
      }
    },
    [inputMode, state, onClearInputs, onClearResult],
  );

  return { inputMode, handleModeChange };
}
