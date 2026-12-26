"use client";

import { GooeyNav, type GooeyNavItem } from "@/components/ui/gooey-nav";
import ModeSelector, { type InputMode } from "@/components/ModeSelector";

export default function WorkspaceToolbar({
  tabs,
  activeTab,
  onTabChange,
  inputMode,
  onModeChange,
  modeDisabled = false,
}: {
  tabs: GooeyNavItem[];
  activeTab: number;
  onTabChange: (index: number) => void;
  inputMode: InputMode;
  onModeChange: (mode: InputMode) => void;
  modeDisabled?: boolean;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 w-full border-b border-border/60 pb-5">
      <div className="flex items-center max-w-full overflow-x-auto">
        <GooeyNav
          items={tabs}
          value={activeTab}
          onChange={onTabChange}
          activeColor="var(--primary)"
          activeLabelColor="var(--primary-foreground)"
        />
      </div>
      {activeTab === 0 && (
        <ModeSelector
          mode={inputMode}
          onModeChange={onModeChange}
          disabled={modeDisabled}
        />
      )}
    </div>
  );
}
