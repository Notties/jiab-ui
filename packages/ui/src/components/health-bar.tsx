"use client";
import { useEffect, useEffectEvent, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { BoltColorIcon, HeartColorIcon, PotionColorIcon } from "../color-icons";
import { cn } from "../lib/cn";
import { shareOf } from "../lib/game";
import { langOf } from "../lib/lang";
import { useSound } from "../lib/sound";
import { count, swell, useJump, type Move } from "../lib/use-jump";

const heartSizes = { sm: "size-7", md: "size-10", lg: "size-14" } as const;

export interface HeartsProps {
  /** Whose hearts they are, such as "Your hearts". Read out. */
  label: string;
  /** How many are left. Halves work too. */
  value: number;
  /** How many there can be. */
  max?: number;
  /** Another picture than a heart. */
  icon?: ReactNode;
  /** 28, 40 or 56 px for one heart. */
  size?: keyof typeof heartSizes;
  /** How the number is read. @default (n, max) => `${n} of ${max}` */
  countLabel?: (value: number, max: number) => string;
  /** The sounds of losing one and getting one back. */
  sound?: boolean;
  className?: string;
}

/** It gives way to the hit. */
const hit: Move<number> = (now, before) => now < before && [{ translate: "0 0" }, { translate: "-6px 0", offset: 0.2 }, { translate: "6px 0", offset: 0.45 }, { translate: "-3px 0", offset: 0.7 }, { translate: "0 0" }];
/** A lost heart swells, tips over and falls out of the row. */
const fall: Move<number> = (now, before) => now < before && [{ opacity: 1, scale: 1 }, { opacity: 1, scale: 1.3, rotate: "-8deg", offset: 0.25 }, { opacity: 0, scale: 0.8, rotate: "38deg", translate: "14% 120%" }];
const gain: Move<number> = (now, before, node) => now > before && swell(now, before, node);

/** Plays one sound for less and another one for more. */
function useMoreOrLess(value: number, less: () => void, more: () => void) {
  const before = useRef(value);
  const changed = useEffectEvent((was: number) => (value < was ? less() : more()));
  useEffect(() => {
    const was = before.current;
    before.current = value;
    if (was !== value) changed(was);
  }, [value]);
}

/** How many tries are left. A lost heart falls out of the row, and the last one beats. */
export function Hearts({ label, value, max = 5, icon = <HeartColorIcon />, size = "md", countLabel = (n, of) => `${n} of ${of}`, sound = true, className }: HeartsProps) {
  const play = useSound();
  const now = Math.min(max, Math.max(0, value));
  const row = useJump<HTMLDivElement, number>(now, hit, 420);
  useMoreOrLess(now, () => sound && play(now ? "no" : "warning"), () => sound && play("heart", now));
  return (
    <div data-jiab="hearts" role="img" aria-label={`${label}, ${countLabel(now, max)}`} className={cn("w-fit", className)}>
      <div ref={row} aria-hidden="true" className="flex flex-wrap gap-1">
        {Array.from({ length: max }, (_, i) => <Heart key={i} full={shareOf(now - i, 1)} last={now <= 1 && i === 0 && now > 0} icon={icon} className={heartSizes[size]} />)}
      </div>
    </div>
  );
}

function Heart({ full, last, icon, className }: { full: number; last: boolean; icon: ReactNode; className: string }) {
  const lost = useJump<HTMLSpanElement, number>(full, fall, 620);
  const got = useJump<HTMLSpanElement, number>(full, gain, 420);
  return (
    <span className={cn("grid place-items-center *:size-full *:[grid-area:1/1] [&_svg]:size-full", className)}>
      <span className="opacity-30 grayscale">{icon}</span>
      <span ref={got}>
        <span className={cn("block size-full", last && "moving:animate-beat")} style={{ clipPath: full < 1 ? `inset(0 ${(1 - full) * 100}% 0 0)` : undefined }}>{icon}</span>
      </span>
      <span ref={lost} className="opacity-0">{icon}</span>
    </span>
  );
}

const kinds = {
  health: { color: "var(--jiab-stop)", icon: <HeartColorIcon /> },
  energy: { color: "var(--jiab-coin)", icon: <BoltColorIcon /> },
  magic: { color: "var(--jiab-common)", icon: <PotionColorIcon /> },
} as const;

export interface HealthBarProps {
  /** What it measures, such as "Health". */
  label: ReactNode;
  /** Only reads the label out. The picture says what it is. */
  labelHidden?: boolean;
  /** How much is left. */
  value: number;
  /** The value when it is full. */
  max?: number;
  /** Brings its own color and picture. */
  kind?: keyof typeof kinds;
  /** Another picture at the start. */
  icon?: ReactNode;
  /** Another color. Any CSS color. */
  color?: string;
  /** From which share on the picture beats, to warn. */
  low?: number;
  /** What is shown and read. "72 / 100" by default. */
  valueText?: string;
  /** The sounds of less and more. */
  sound?: boolean;
  className?: string;
}

/** Health, energy or magic. After a hit the lost part stays a moment, so you see how much it was. */
export function HealthBar({ label, labelHidden = false, value, max = 100, kind = "health", icon = kinds[kind].icon, color = kinds[kind].color, low = 0.25, valueText, sound = true, className }: HealthBarProps) {
  const play = useSound();
  const now = Math.min(max, Math.max(0, value));
  const [last, setLast] = useState({ now, more: false });
  if (last.now !== now) setLast({ now, more: now > last.now });
  const share = shareOf(now, max);
  const text = valueText ?? `${now} / ${max}`;
  const bar = useJump<HTMLDivElement, number>(now, hit, 420);
  const number = useJump<HTMLSpanElement, number>(now, count);
  const name = typeof label === "string" ? label : undefined;
  useMoreOrLess(now, () => sound && play(now ? "drop" : "warning"), () => sound && play("bubble", 3));
  const fill = "absolute inset-y-0 left-0 rounded-full moving:transition-[width] moving:ease-glide";
  return (
    <div data-jiab="health-bar" className={cn("w-full forced-colors:border-0", className)} style={{ "--art": color } as CSSProperties}>
      {!labelHidden && <span aria-hidden={name ? true : undefined} lang={langOf(label)} className="mb-1 ml-13 block text-body leading-tight font-bold">{label}</span>}
      <div ref={bar} role="meter" aria-label={name} aria-valuenow={now} aria-valuemin={0} aria-valuemax={max} aria-valuetext={text} className="relative flex h-12 items-center">
        <div className="ml-6 h-7.5 flex-1 overflow-hidden rounded-full border-3 border-edge bg-panel-deep shadow-[0_4px_0_var(--jiab-lip),0_0_0_var(--jiab-line,0px)_var(--jiab-lip)]">
          {/* the number at the end lies on the bar, so the fill gets the room between the two */}
          <div className="relative h-full">
            <span className={cn(fill, "bg-white/75", last.more ? "moving:duration-200" : "moving:delay-350 moving:duration-500")} style={{ width: `${share * 100}%` }} />
            <span className={cn(fill, "overflow-hidden bg-(--art) shadow-[inset_0_-5px_0_rgb(18_15_38/0.14)] forced-colors:bg-[Highlight]", last.more ? "moving:delay-150 moving:duration-500" : "moving:duration-150")} style={{ width: `${share * 100}%` }}>
              <span className="absolute inset-x-3 top-1 h-1.5 rounded-full bg-white/45" />
            </span>
          </div>
        </div>
        <span aria-hidden="true" className={cn("absolute left-0 grid size-12 place-items-center [&>*]:size-full", share > 0 && share <= low && "moving:animate-beat", !now && "opacity-60 grayscale")}>{icon}</span>
        <span aria-hidden="true" lang={langOf(text)} className="absolute right-1.5 grid h-5.5 place-items-center overflow-hidden rounded-full bg-white px-2 text-note leading-none font-bold text-dark tabular-nums"><span ref={number}>{text}</span></span>
      </div>
    </div>
  );
}
