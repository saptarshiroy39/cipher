import { cn } from "@/lib/cn";

export type BarTone = "primary" | "success" | "destructive";

const fills: Record<BarTone, string> = {
  primary: "bg-primary",
  success: "bg-success",
  destructive: "bg-destructive",
};

const STRIPES =
  "repeating-linear-gradient(-45deg, rgb(255 255 255 / 0.16) 0 3px, transparent 3px 7px)";

export type ProgressBarProps = Omit<React.ComponentProps<"div">, "role"> & {
  value: number;
  max?: number;
  tone?: BarTone;
  striped?: boolean;
  label: string;
};

export function ProgressBar({
  value,
  max = 100,
  tone = "primary",
  striped = false,
  label,
  className,
  ...props
}: ProgressBarProps) {
  const ratio = Math.min(Math.max(value / max, 0), 1);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={`${Math.round(ratio * 100)}%`}
      className={cn(
        "relative h-2 w-full overflow-hidden rounded-full bg-foreground/[0.07]",
        className,
      )}
      {...props}
    >
      <div
        className={cn(
          "absolute inset-0 rounded-full transition-[clip-path,background-color] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none [clip-path:inset(0_var(--progress-rest)_0_0_round_9999px)]",
          fills[tone],
        )}
        style={{
          ["--progress-rest" as string]: `${(1 - ratio) * 100}%`,
          backgroundImage: striped ? STRIPES : undefined,
        }}
      />
    </div>
  );
}
