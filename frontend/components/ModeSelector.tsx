"use client";

import { IconCloudUpload, IconTextSize } from "@tabler/icons-react";
import { GooeyNav, type GooeyNavItem } from "@/components/ui/gooey-nav";

export type InputMode = "file" | "text";

export default function ModeSelector({
  mode,
  onModeChange,
  disabled = false,
}: {
  mode: InputMode;
  onModeChange: (mode: InputMode) => void;
  disabled?: boolean;
}) {
  const items: GooeyNavItem[] = [
    {
      label: "FILE",
      icon: <IconCloudUpload aria-hidden="true" />,
      disabled,
    },
    {
      label: "TEXT",
      icon: <IconTextSize aria-hidden="true" />,
      disabled,
    },
  ];

  return (
    <GooeyNav
      items={items}
      value={mode === "file" ? 0 : 1}
      onChange={(index) => onModeChange(index === 0 ? "file" : "text")}
      activeColor="var(--primary)"
      activeLabelColor="var(--primary-foreground)"
      aria-label="Input mode"
    />
  );
}
