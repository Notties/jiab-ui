"use client";
import { useEffect, useEffectEvent, type CSSProperties } from "react";
import { cn } from "../lib/cn";
import { useSound } from "../lib/sound";

const colors = ["bg-coin", "bg-special", "bg-rare", "bg-common", "bg-go", "bg-main"];

export interface ConfettiProps {
  /** How many bits of paper. */
  pieces?: number;
  /** The bang of the popper. */
  sound?: boolean;
  className?: string;
}

/** Paper bits that fall once, over the nearest positioned parent. Decoration only: hidden from screen readers and off with reduced motion. */
export function Confetti({ pieces = 30, sound = true, className }: ConfettiProps) {
  const play = useSound();
  const bang = useEffectEvent(() => {
    if (sound) play("confetti");
  });
  useEffect(() => bang(), []);
  return (
    <div aria-hidden="true" className={cn("@container-size pointer-events-none absolute inset-0 z-3 hidden overflow-hidden rounded-[inherit] moving:block", className)}>
      {Array.from({ length: pieces }, (_, i) => (
        <i
          key={i}
          className={cn("absolute -top-4 animate-confetti", colors[i % colors.length], i % 3 === 1 ? "size-3 rounded-full" : i % 3 === 2 ? "h-4 w-2 rounded-[3px]" : "size-3 rounded-[3px]")}
          style={{ left: `${(i * 61.8) % 100}%`, animationDelay: `${(i * 137) % 700}ms`, "--drift": `${((i * 47) % 90) - 45}px`, "--turn": `${i % 2 ? 540 : -480}deg` } as CSSProperties}
        />
      ))}
    </div>
  );
}
