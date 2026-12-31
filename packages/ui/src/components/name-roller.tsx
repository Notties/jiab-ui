"use client";
import { useEffect, useEffectEvent, useRef } from "react";
import { cn } from "../lib/cn";
import { dropOf, langOf } from "../lib/lang";
import { prefersReducedMotion } from "../lib/motion";
import { useSound } from "../lib/sound";

const ROWS = 24;
/** The row that ends up in the middle. */
const LAST = ROWS - 3;
const TICKS = 20;

export interface NameRollerProps {
  /** Everybody who can win. */
  names: readonly string[];
  /** Who it stops on. Decide it before rolling: the roller only shows it. */
  winner?: string | null;
  /** Starts the roll. Set it back to false in `onDone`. */
  rolling?: boolean;
  /** Called once when it lands. To stop early, set `rolling` to false. */
  onDone?: () => void;
  /** Milliseconds. @default 3400 */
  duration?: number;
  /** What a screen reader hears when it lands. `false` when the page says it already. */
  announce?: ((winner: string) => string) | false;
  /** Little ticks while it rolls. */
  sound?: boolean;
  className?: string;
}

/** Names run by and one stays. */
export function NameRoller({ names, winner, rolling = false, onDone, duration = 3400, announce = (name) => name, sound = true, className }: NameRollerProps) {
  const list = useRef<HTMLOListElement>(null);
  const play = useSound();
  const tick = useEffectEvent((i: number) => {
    if (sound) play("spin", i);
  });
  const done = useEffectEvent(() => onDone?.());
  const landed = Boolean(winner) && !rolling;

  useEffect(() => {
    const el = list.current;
    if (!rolling || !el) return;
    let open = true;
    const finish = () => {
      if (!open) return;
      open = false;
      done();
    };
    if (prefersReducedMotion()) {
      const soon = setTimeout(finish);
      return () => clearTimeout(soon);
    }
    const run = el.animate([{ transform: "translateY(0)" }, { transform: `translateY(calc(var(--row) * ${1 - LAST}))` }], { duration, easing: "cubic-bezier(.12,.62,.12,1)", fill: "forwards" });
    const clocks = Array.from({ length: TICKS }, (_, i) => setTimeout(() => tick(i), duration * (i / TICKS) ** 2.1));
    // a page in the background gets no animation events, so the clock ends it too
    clocks.push(setTimeout(finish, duration + 60));
    return () => {
      open = false;
      clocks.forEach(clearTimeout);
      run.cancel();
    };
  }, [rolling, duration]);

  const count = names.length;
  const from = winner ? names.indexOf(winner) - LAST : 0;
  const rows = Array.from({ length: ROWS }, (_, i) => (count ? names[(((from + i) % count) + count) % count]! : ""));

  return (
    <div data-jiab="name-roller" className={cn("relative h-[calc(var(--row)*3)] w-full overflow-hidden rounded-[1.25rem] bg-paper text-ink contrast-line [--row:4.625rem]", className)}>
      <div className={cn("absolute inset-x-2 top-(--row) h-(--row) rounded-2xl", landed ? "bg-main shadow-[0_4px_0_var(--jiab-main-lip)] moving:animate-pop" : "bg-panel-soft")} />
      <ol ref={list} aria-hidden="true" className="absolute inset-x-0 top-0" style={{ transform: landed ? `translateY(calc(var(--row) * ${1 - LAST}))` : undefined }}>
        {rows.map((name, i) => {
          const won = landed && i === LAST;
          return (
            <li key={i} className={cn("flex h-(--row) items-center justify-center px-5", won && "relative z-2 text-on-main")}>
              {/* a cut line also cuts what stands above it, so it has room for two Thai marks */}
              <span lang={langOf(name)} className={cn("truncate text-3xl leading-relaxed font-bold", won && "text-4xl leading-relaxed")} style={{ translate: `0 ${dropOf(name)}em` }}>{name}</span>
            </li>
          );
        })}
      </ol>
      <div className="pointer-events-none absolute inset-x-0 top-0 z-1 h-[calc(var(--row)*0.96)] bg-linear-to-b from-paper from-14% to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-1 h-[calc(var(--row)*0.96)] bg-linear-to-t from-paper from-14% to-transparent" />
      {announce && <p aria-live="polite" className="sr-only">{landed && winner ? announce(winner) : ""}</p>}
    </div>
  );
}
