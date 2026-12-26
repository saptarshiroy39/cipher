"use client";

import { useEffect, useState } from "react";
import { motion, type MotionProps } from "motion/react";

import { cn } from "@/lib/cn";

type CharacterSet = string[] | readonly string[];

interface HyperTextProps extends MotionProps {
  /** The text content to be animated */
  children: string;
  /** Optional className for styling */
  className?: string;
  /** Duration of the animation in milliseconds */
  duration?: number;
  /** Component to render as - defaults to div */
  as?: React.ElementType;
  /** Custom character set for scramble effect. Defaults to uppercase alphabet */
  characterSet?: CharacterSet;
}

const DEFAULT_CHARACTER_SET = Object.freeze(
  "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""),
) as readonly string[];

const getRandomInt = (max: number): number => Math.floor(Math.random() * max);

export function HyperText({
  children,
  className,
  duration = 300,
  as: Component = "div",
  characterSet = DEFAULT_CHARACTER_SET,
  ...props
}: HyperTextProps) {
  const MotionComponent = (
    typeof Component === "string" && Component in motion
      ? motion[Component as keyof typeof motion]
      : motion.div
  ) as typeof motion.div;

  const [displayText, setDisplayText] = useState<string[]>(() =>
    children.split(""),
  );
  const [isAnimating, setIsAnimating] = useState(true);

  const handleAnimationTrigger = () => {
    if (!isAnimating) {
      setIsAnimating(true);
    }
  };

  useEffect(() => {
    if (!isAnimating) return;

    const startTime = performance.now();
    let animationFrameId: number;

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      if (progress < 1) {
        // All letters scramble randomly for the full duration
        setDisplayText(
          children
            .split("")
            .map((letter) =>
              letter === " "
                ? letter
                : (characterSet[getRandomInt(characterSet.length)] ?? letter),
            ),
        );
        animationFrameId = requestAnimationFrame(animate);
      } else {
        // Snap all letters to correct value at the very end
        setDisplayText(children.split(""));
        setIsAnimating(false);
      }
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animationFrameId);
  }, [children, duration, isAnimating, characterSet]);

  return (
    <MotionComponent
      className={cn("overflow-hidden", className)}
      onMouseEnter={handleAnimationTrigger}
      {...props}
    >
      {displayText.map((letter, index) => (
        <motion.span key={index} className={cn(letter === " " ? "w-3" : "")}>
          {letter}
        </motion.span>
      ))}
    </MotionComponent>
  );
}
