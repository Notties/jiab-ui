"use client";
import { cn, prefersReducedMotion, useSound } from "@jiab-ui/react";
import { ChickColorIcon } from "@jiab-ui/react/icons";
import { themeNames, type ThemeName } from "@jiab-ui/tokens";
import { useLayoutEffect, useRef } from "react";
import { Hills } from "./hills";
import { setLook, themeTitles, useLook } from "./look";
import { useWords } from "./speak";

/** Every theme as a tiny scene. Pressing one changes the site, and the chick jumps over there. */
export function ThemeCards({ className }: { className?: string }) {
  const look = useLook();
  const play = useSound();
  const name = useWords<string>("Themes", "ธีม");
  const box = useRef<HTMLDivElement>(null);
  const jumper = useRef<HTMLSpanElement>(null);
  const before = useRef<ThemeName>(undefined);
  useLayoutEffect(() => {
    const from = before.current;
    before.current = look.theme;
    const spot = (name: ThemeName) => box.current!.querySelector(`[data-spot="${name}"]`)!.getBoundingClientRect();
    if (!from || from === look.theme || prefersReducedMotion()) return;
    const [a, b, ground] = [spot(from), spot(look.theme), box.current!.getBoundingClientRect()];
    const at = (r: DOMRect) => [r.x - ground.x, r.y - ground.y] as const;
    const [[x1, y1], [x2, y2]] = [at(a), at(b)];
    const far = Math.hypot(x2 - x1, y2 - y1);
    const duration = 380 + Math.min(260, far * 0.5);
    // up fast, over the top, and down on the other button. The real one waits under it
    const top = Math.min(y1, y2) - 44 - far * 0.12;
    jumper.current!.animate({ left: [`${x1}px`, `${x2}px`], opacity: [1, 1] }, { duration, easing: "linear" });
    jumper.current!.animate([{ top: `${y1}px`, easing: "cubic-bezier(0.2, 0.7, 0.5, 1)" }, { top: `${top}px`, offset: 0.45, easing: "cubic-bezier(0.5, 0, 0.8, 0.4)" }, { top: `${y2}px` }], { duration });
    jumper.current!.firstElementChild!.animate({ rotate: ["0deg", x2 < x1 ? "-14deg" : "14deg", "0deg"] }, { duration });
    box.current!.querySelector(`[data-spot="${look.theme}"] > svg`)?.animate([{ opacity: 0, offset: 0 }, { opacity: 0, offset: 1 }], { duration: duration - 10 });
    box.current!.querySelector(`[data-spot="${look.theme}"]`)?.animate([{ scale: "1.14 0.8" }, { scale: "0.95 1.08", offset: 0.5 }, { scale: "1 1" }], { duration: 300, delay: duration - 10, easing: "ease-out" });
  }, [look.theme]);
  return (
    <div ref={box} role="group" aria-label={name} className={cn("relative grid grid-cols-2 gap-x-3 gap-y-3.5 sm:grid-cols-3 sm:gap-x-4", className)}>
      {themeNames.map((name, i) => {
        const on = look.theme === name;
        return (
          <button
            key={name}
            type="button"
            aria-pressed={on}
            onClick={() => {
              play("pick", i);
              setLook({ theme: name });
            }}
            className="surface-paper key springy cursor-pointer rounded-[1.375rem] p-1.5 pb-2 text-body font-bold max-sm:last:col-span-2 focus-visible:focus-ring aria-pressed:picked"
          >
            <span data-theme={name} aria-hidden="true" className="surface-sky relative mb-1.5 block h-24 overflow-hidden lg:h-28 rounded-2xl">
              <Hills className="h-14" />
              <span data-spot={name} className="absolute bottom-8 left-1/2 -ml-6.5 size-13 origin-bottom">{on && <ChickColorIcon look="sticker" className="size-13" />}</span>
              <span className="absolute bottom-3 left-1/2 h-7 w-17 -translate-x-1/2 rounded-full border-3 border-edge bg-main shadow-[0_3px_0_var(--jiab-main-lip)]" />
            </span>
            {themeTitles[name]}
          </button>
        );
      })}
      <span ref={jumper} aria-hidden="true" className="pointer-events-none absolute top-0 left-0 z-5 opacity-0"><ChickColorIcon look="sticker" className="size-13" /></span>
    </div>
  );
}
