"use client";
import { useEffect, useEffectEvent, useRef, type ReactNode } from "react";
import { PawColorIcon } from "../color-icons";
import { cn } from "../lib/cn";
import { useSound } from "../lib/sound";
import { thump, useJump, type Move } from "../lib/use-jump";

export interface StampCardProps {
  /** Whose card it is, or what the stamps are for. */
  title: ReactNode;
  /** How many stamps are on it. */
  stamps: number;
  /** How many fit. */
  max?: number;
  /** The picture on a stamp. */
  stamp?: ReactNode;
  /** What waits in the last place, such as a gift. */
  reward?: ReactNode;
  /** One line about the reward. */
  note?: ReactNode;
  /** How many side by side. */
  columns?: number;
  /** Shown under a full card, such as a button that takes the reward. */
  action?: ReactNode;
  /** How the count is written. @default (n, max) => `${n} of ${max}` */
  countLabel?: (stamps: number, max: number) => string;
  /** The sound of a stamp. */
  sound?: boolean;
  className?: string;
}

/** The card gives way when a stamp comes down on it. */
const jolt: Move<number> = (now, before) => now > before && [{ translate: "0 0" }, { translate: "0 0", offset: 0.45 }, { translate: "0 5px", rotate: "-0.6deg", offset: 0.55 }, { translate: "0 -2px", offset: 0.8 }, { translate: "0 0" }];

/** A stamp for every visit, and something nice when it is full. */
export function StampCard({ title, stamps, max = 10, stamp = <PawColorIcon look="plain" />, reward, note, columns = 5, action, countLabel = (n, of) => `${n} of ${of}`, sound = true, className }: StampCardProps) {
  const play = useSound();
  const now = Math.min(max, Math.max(0, stamps));
  const full = now === max;
  const card = useJump<HTMLDivElement, number>(now, jolt, 480);
  const before = useRef(now);
  const landed = useEffectEvent(() => {
    if (sound) play(full ? "reward" : "drop", now);
  });
  useEffect(() => {
    const was = before.current;
    before.current = now;
    if (now > was) landed();
  }, [now]);
  return (
    <div ref={card} data-jiab="stamp-card" className={cn("surface-panel raised w-full overflow-hidden rounded-[1.625rem]", className)}>
      <div className="surface-bold flex items-center justify-between gap-3 px-4.5 py-3 pattern-dots">
        <b className="text-label leading-tight text-balance">{title}</b>
        <span className="flex-none rounded-full bg-white px-3 py-1 text-note leading-tight font-bold text-dark tabular-nums" aria-live="polite">{countLabel(now, max)}</span>
      </div>
      <div className="grid gap-3.5 p-4">
        <div aria-hidden="true" className="grid gap-2.5" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
          {Array.from({ length: max }, (_, i) => <Place key={i} number={i + 1} on={i < now} stamp={stamp} reward={i === max - 1 ? reward : undefined} />)}
        </div>
        {note && <p className="text-center text-body text-pretty text-ink-soft">{note}</p>}
        {full && action && <div className="grid moving:animate-pop">{action}</div>}
      </div>
    </div>
  );
}

function Place({ number, on, stamp, reward }: { number: number; on: boolean; stamp: ReactNode; reward?: ReactNode }) {
  const mark = useJump<HTMLSpanElement, boolean>(on, thump, 480);
  return (
    <span className={cn("relative grid aspect-square place-items-center rounded-full slot text-label font-bold text-ink-soft *:[grid-area:1/1]", reward && "bg-[color-mix(in_oklab,var(--jiab-coin),var(--jiab-panel)_55%)]")}>
      {reward ? <span className={cn("grid size-[72%] place-items-center [&>*]:size-full [&>*]:object-contain", on && "moving:animate-pop")}>{reward}</span> : <span>{number}</span>}
      {on && (
        // nobody stamps quite straight, or twice the same way
        <span ref={mark} className={cn("relative grid size-full place-items-center rounded-full border-3 border-main bg-bright text-main", reward && "size-[52%] place-self-end -m-1")} style={{ rotate: `${((number * 47) % 30) - 15}deg` }}>
          <span className="absolute inset-[7%] rounded-full border-2 border-dashed border-main/60" />
          <span className="grid size-[62%] place-items-center [&>*]:size-full">{stamp}</span>
        </span>
      )}
    </span>
  );
}
