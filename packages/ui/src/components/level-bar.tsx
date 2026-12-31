"use client";
import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from "react";
import { StarColorIcon } from "../color-icons";
import { cn } from "../lib/cn";
import { levelFrames, shareOf } from "../lib/game";
import { langOf } from "../lib/lang";
import { useSound } from "../lib/sound";
import { count, jump, useJump, type Move } from "../lib/use-jump";

export interface LevelBarProps {
  /** The level now. */
  level: number;
  /** Points in this level. */
  xp: number;
  /** Points until the next level. */
  max: number;
  /** Whose level it is, or what it is called. Shown over the bar. */
  label?: ReactNode;
  /** What waits at the next level, such as a small picture. */
  next?: ReactNode;
  /** How the points are written. @default (xp, max) => `${xp} / ${max} XP` */
  valueLabel?: (xp: number, max: number) => string;
  /** How points that come in are written. @default (n) => `+${n}` */
  gainLabel?: (gained: number) => string;
  /** How the level is read. @default (n) => `Level ${n}` */
  levelLabel?: (level: number) => string;
  /** Said for a moment when there is a new level. */
  upLabel?: string;
  /** The sounds of points and of a new level. */
  sound?: boolean;
  className?: string;
}

const grow: Move<number> = (at, was) => levelFrames(at, was).map((frame) => ({ ...frame, easing: "ease-out" }));
const cheer: Move<number> = (now, before) => now > before && [{ scale: 1, rotate: "0deg" }, { scale: 1, offset: 0.4 }, { scale: 1.5, rotate: "-16deg", offset: 0.6 }, { scale: 0.92, rotate: "6deg", offset: 0.82 }, { scale: 1, rotate: "0deg" }];

/** Points that lead to the next level. The bar fills up, the star jumps, and it starts again. */
export function LevelBar({ level, xp, max, label, next, valueLabel = (n, of) => `${n} / ${of} XP`, gainLabel = (n) => `+${n}`, levelLabel = (n) => `Level ${n}`, upLabel = "Level up!", sound = true, className }: LevelBarProps) {
  const play = useSound();
  const share = shareOf(xp, max);
  // a full bar is still this level, until the next one comes
  const at = level + Math.min(share, 0.999);
  const text = valueLabel(xp, max);
  const [last, setLast] = useState({ level, xp, max, gained: 0, up: false, key: 0 });
  if (last.level !== level || last.xp !== xp || last.max !== max) {
    const up = level > last.level;
    const gained = up ? last.max - last.xp + xp : level === last.level ? xp - last.xp : 0;
    setLast({ level, xp, max, gained: Math.max(0, gained), up, key: last.key + 1 });
  }
  const badge = useJump<HTMLSpanElement, number>(level, cheer, 900);
  const bar = useJump<HTMLSpanElement, number>(at, grow, 800);
  const number = useJump<HTMLSpanElement, number>(at, count);
  const sparks = useRef<HTMLSpanElement>(null);
  const before = useRef(at);
  const changed = useEffectEvent((was: number) => {
    const up = Math.floor(at) > Math.floor(was);
    if (sound && at > was) play(up ? "level" : "coin");
    if (up) [...sparks.current!.children].forEach((spark, i, all) => {
      const way = (i / all.length) * 2 * Math.PI;
      const [x, y] = [Math.cos(way) * 2.9, Math.sin(way) * 2.9];
      jump(spark, [{ opacity: 0, scale: 0 }, { opacity: 0, scale: 0.3, offset: 0.45 }, { opacity: 1, scale: 1.1, translate: `${x * 0.8}rem ${y * 0.8}rem`, offset: 0.7 }, { opacity: 0, scale: 0.4, translate: `${x}rem ${y}rem`, rotate: "90deg" }], 1100);
    });
  });
  useEffect(() => {
    const was = before.current;
    before.current = at;
    if (was !== at) changed(was);
  }, [at]);
  // what came in is news for a moment
  useEffect(() => {
    if (!last.key) return;
    const timer = setTimeout(() => setLast((now) => (now.key === last.key ? { ...now, gained: 0, up: false } : now)), 2200);
    return () => clearTimeout(timer);
  }, [last.key]);
  const name = levelLabel(level);
  return (
    <div data-jiab="level-bar" className={cn("flex w-full items-center gap-0 forced-colors:border-0", className)}>
      <span aria-hidden="true" className="relative z-1 grid size-16 flex-none place-items-center *:[grid-area:1/1]">
        <span ref={sparks} className="grid place-items-center *:[grid-area:1/1]">
          {Array.from({ length: 7 }, (_, i) => <span key={i} className="size-6 opacity-0"><StarColorIcon look="plain" className="size-full" /></span>)}
        </span>
        <span ref={badge} className="relative grid size-full place-items-center *:[grid-area:1/1]">
          <Star />
          <b className={cn("relative mt-0.5 leading-none font-bold text-on-main tabular-nums", level > 99 ? "text-lead" : "text-title")}>{level}</b>
        </span>
      </span>
      <div className="-ml-3 min-w-0 flex-1">
        <div className="mb-1 flex min-h-7 items-end justify-between gap-2 pr-1 pl-5">
          <span className="min-w-0 truncate text-body font-bold" lang={langOf(label)}>{label ?? name}</span>
          <span aria-hidden="true" className="relative flex-none">
            {last.up ? (
              <b lang={langOf(upLabel)} className="block rounded-full bg-coin px-3 py-0.5 text-note text-on-tone moving:animate-pop">{upLabel}</b>
            ) : (
              last.gained > 0 && <b key={last.key} className="block rounded-full bg-go px-2.5 py-0.5 text-note text-on-tone moving:animate-pop">{gainLabel(last.gained)}</b>
            )}
          </span>
        </div>
        <div role="progressbar" aria-label={name} aria-valuenow={xp} aria-valuemin={0} aria-valuemax={max} aria-valuetext={text} className="relative flex h-7.5 items-center">
          <span className="h-full flex-1 overflow-hidden rounded-r-full border-3 border-l-0 border-edge bg-panel-deep shadow-[0_4px_0_var(--jiab-lip),0_0_0_var(--jiab-line,0px)_var(--jiab-lip)]">
            <span ref={bar} className="block h-full rounded-r-full candy forced-colors:bg-[Highlight]" style={{ width: `${share * 100}%` }} />
          </span>
          <span aria-hidden="true" lang={langOf(text)} className={cn("absolute right-1.5 grid h-5.5 place-items-center overflow-hidden rounded-full bg-white px-2 text-note leading-none font-bold text-dark tabular-nums", next && "right-11")}><span ref={number}>{text}</span></span>
          {next && <span aria-hidden="true" className="absolute -right-1 grid size-11 place-items-center rounded-full border-3 border-edge bg-coin [&>*]:size-7 [&>*]:object-contain">{next}</span>}
        </div>
      </div>
      <span role="status" className="sr-only">{last.up && `${upLabel} ${name}`}</span>
    </div>
  );
}

/** A soft star with a lip, like everything you can win. */
const star = "M32 5C35 5 37 7 38.500 10.500L42.500 19.500L52.500 20.800C60 21.800 62 28 56.500 33L49.500 39.500L51.300 49C52.800 56.500 47.500 60.500 41 57L32 52L23 57C16.500 60.500 11.200 56.500 12.700 49L14.500 39.500L7.500 33C2 28 4 21.800 11.500 20.800L21.500 19.500L25.500 10.500C27 7 29 5 32 5z";
const Star = () => (
  <svg viewBox="0 0 64 66" className="size-full overflow-visible">
    <path d={star} transform="translate(0 4)" fill="var(--jiab-main-lip)" stroke="var(--jiab-main-lip)" strokeWidth={6} strokeLinejoin="round" />
    <path d={star} fill="var(--jiab-main)" stroke="var(--jiab-edge)" strokeWidth={6} strokeLinejoin="round" />
    <path d={star} fill="var(--jiab-main)" />
  </svg>
);
