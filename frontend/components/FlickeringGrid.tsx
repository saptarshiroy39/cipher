"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";

const SQUARE = 18;
const STEP = SQUARE + 6;
const FLICKER_CHANCE = 0.28;

export default function FlickeringGrid() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const maxOpacity = resolvedTheme === "light" ? 0.14 : 0.2;
    const color = getComputedStyle(document.documentElement)
      .getPropertyValue("--primary")
      .trim();
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const rand = () => (Math.random() < 0.38 ? Math.random() * maxOpacity : 0);

    let cols = 0;
    let rows = 0;
    let squares = new Float32Array(0);
    let raf = 0;
    let last = 0;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = color;
      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          const opacity = squares[i * rows + j];
          if (opacity <= 0.005) continue;
          ctx.globalAlpha = opacity;
          ctx.fillRect(i * STEP, j * STEP, SQUARE, SQUARE);
        }
      }
      ctx.globalAlpha = 1;
    };

    const setup = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / STEP);
      rows = Math.ceil(h / STEP);
      squares = Float32Array.from({ length: cols * rows }, rand);
      draw();
    };

    const tick = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;
      if (dt > 0) {
        for (let i = 0; i < squares.length; i++) {
          if (Math.random() < FLICKER_CHANCE * dt) squares[i] = rand();
        }
        draw();
      }
      raf = requestAnimationFrame(tick);
    };

    setup();
    if (!reduce) raf = requestAnimationFrame(tick);
    window.addEventListener("resize", setup);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", setup);
    };
  }, [resolvedTheme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
