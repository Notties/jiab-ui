"use client";
import { useEffect, useEffectEvent, useId, useRef, useState, type ReactNode } from "react";
import type { Paint } from "../color-icons/icon";
import { cn } from "../lib/cn";
import type { CursorLook } from "../lib/cursor-art";
import { cursorNames } from "../lib/cursor-names";
import { prefersReducedMotion } from "../lib/motion";

const sizes = { sm: 26, md: 32, lg: 48 } as const;

export interface CursorProps {
  /** The part of the page that gets the cursors. Leave it out for the whole page. */
  children?: ReactNode;
  /** The color of the arrow and the hands. "main" follows the theme. */
  tone?: Paint;
  /** `chick` has a small face on the arrow, `plain` has none. */
  look?: CursorLook;
  /** 26, 32 or 48 px. Large helps on a big screen, and people who lose sight of a small one. */
  size?: keyof typeof sizes;
  /** A few stars jump out where you press. Off with reduced motion. */
  sparks?: boolean;
  /** For the box around the children. */
  className?: string;
}

/**
 * Cute cursors for all 34 kinds that CSS has. They are real cursors, so they never lag behind the hand.
 * Every component of the library uses the right one by itself. In your own markup, use the Tailwind classes such as cursor-grab.
 */
export function Cursor({ children, tone = "gold", look = "chick", size = "md", sparks = false, className }: CursorProps) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const [css, setCss] = useState("");
  const wholePage = children === undefined;
  const target = () => box.current ?? document.documentElement;

  useEffect(() => {
    if (!wholePage) return;
    const root = document.documentElement;
    root.dataset.cursors = id;
    return () => {
      if (root.dataset.cursors === id) delete root.dataset.cursors;
    };
  }, [wholePage, id]);

  // The pictures are a file of their own. It comes with the first move of a mouse, so a phone never loads it.
  useEffect(() => {
    let gone = false;
    let draw = () => {};
    const load = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      removeEventListener("pointermove", load);
      import("../lib/cursor-art")
        .then(({ cursorValue }) => {
          draw = () => {
            if (gone) return;
            const style = getComputedStyle(target());
            const options = { look, tone, read: (name: string) => style.getPropertyValue(name) };
            const lines = [...cursorNames, "pressed" as const].map((name) => `--jiab-cursor-${name}:${cursorValue(name, sizes[size], options)};`);
            // who picks high contrast colors in the system also picks the cursor there
            setCss(`@media (forced-colors: none){[data-cursors="${id}"]{${lines.join("")}}}`);
          };
          draw();
        })
        .catch(() => {});
    };
    addEventListener("pointermove", load, { passive: true });
    // another theme has another main color
    const themes = new MutationObserver(() => draw());
    themes.observe(document.documentElement, { attributeFilter: ["data-theme", "data-mode", "data-contrast"] });
    return () => {
      gone = true;
      removeEventListener("pointermove", load);
      themes.disconnect();
    };
  }, [id, look, tone, size]);

  const press = useEffectEvent((e: PointerEvent) => {
    if (e.pointerType === "mouse" && e.button === 0 && target().contains(e.target as Node)) spark(e.clientX, e.clientY);
  });
  useEffect(() => {
    if (!sparks) return;
    const listen = (e: PointerEvent) => press(e);
    addEventListener("pointerdown", listen, { passive: true });
    return () => removeEventListener("pointerdown", listen);
  }, [sparks]);

  const style = css && <style>{css}</style>;
  if (wholePage) return style || null;
  return <div ref={box} data-cursors={id} className={cn("contents", className)}>{style}{children}</div>;
}

const starShape = "polygon(50% 0, 64% 34%, 100% 38%, 72% 61%, 81% 97%, 50% 78%, 19% 97%, 28% 61%, 0 38%, 36% 34%)";
const sparkColors = ["coin", "special", "rare", "coin", "common", "go"];

/** Six small stars that fly out and are gone. */
function spark(x: number, y: number) {
  if (prefersReducedMotion()) return;
  const holder = document.createElement("div");
  holder.setAttribute("aria-hidden", "true");
  holder.style.cssText = `position:fixed;left:${x}px;top:${y}px;z-index:2147483647;pointer-events:none`;
  sparkColors.forEach((color, i) => {
    const star = document.createElement("i");
    const [angle, far, wide] = [((i * 60 - 80) * Math.PI) / 180, 24 + (i % 3) * 7, 11 - (i % 2) * 3];
    star.style.cssText = `position:absolute;width:${wide}px;height:${wide}px;margin:${-wide / 2}px;background:var(--jiab-${color});clip-path:${starShape}`;
    holder.append(star);
    const to = (part: number, scale: number, turn: number) => `translate(${Math.cos(angle) * far * part}px, ${Math.sin(angle) * far * part}px) scale(${scale}) rotate(${turn}deg)`;
    star.animate({ transform: [to(0.2, 0.3, 0), to(0.9, 1.15, 70), to(1.1, 0, 130)], easing: ["cubic-bezier(0.2, 0.9, 0.3, 1)", "ease-in"] }, { duration: 520, fill: "both" });
  });
  document.body.append(holder);
  setTimeout(() => holder.remove(), 560);
}
