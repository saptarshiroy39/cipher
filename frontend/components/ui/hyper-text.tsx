"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

const DEFAULT_CHARACTER_SET = Object.freeze("ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""));

export function HyperText({
  children,
  className,
  duration = 300,
  as: Component = "span",
}: {
  children: string;
  className?: string;
  duration?: number;
  as?: React.ElementType;
}) {
  const [displayText, setDisplayText] = useState<string[]>(() =>
    children.split(""),
  );
  const [isAnimating, setIsAnimating] = useState(true);

  useEffect(() => {
    if (!isAnimating) return;

    const startTime = performance.now();
    let animationFrameId: number;

    const animate = (currentTime: number) => {
      if (currentTime - startTime < duration) {
        setDisplayText(
          children
            .split("")
            .map((letter) =>
              letter === " "
                ? letter
                : (DEFAULT_CHARACTER_SET[
                    Math.floor(Math.random() * DEFAULT_CHARACTER_SET.length)
                  ] ?? letter),
            ),
        );
        animationFrameId = requestAnimationFrame(animate);
      } else {
        setDisplayText(children.split(""));
        setIsAnimating(false);
      }
    };

    animationFrameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrameId);
  }, [children, duration, isAnimating]);

  return (
    <Component
      className={cn("overflow-hidden", className)}
      onMouseEnter={() => {
        if (!isAnimating) setIsAnimating(true);
      }}
    >
      {displayText.map((letter, index) => (
        <span key={index} className={letter === " " ? "w-3 inline-block" : undefined}>
          {letter}
        </span>
      ))}
    </Component>
  );
}
