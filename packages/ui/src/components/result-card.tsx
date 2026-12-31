"use client";
import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { StarColorIcon } from "../color-icons";
import { cn } from "../lib/cn";
import { langOf } from "../lib/lang";
import { prefersReducedMotion } from "../lib/motion";
import { useSound } from "../lib/sound";
import { Confetti } from "./confetti";

export interface ResultCardProps {
  /** How it went, such as "You did it!". */
  title: ReactNode;
  /** Heading level, so it fits the page around it. */
  as?: "h1" | "h2" | "h3" | "p";
  /** How many stars. None for a round that was lost. */
  stars: number;
  /** How many there can be. */
  max?: number;
  /** How the stars are read. @default (n, max) => `${n} of ${max} stars` */
  starsLabel?: (stars: number, max: number) => string;
  /** Who played, under the stars. */
  art?: ReactNode;
  /** The points. They count up. */
  score?: number;
  /** What the points are called. */
  scoreLabel?: ReactNode;
  /** How points are written. @default (n) => n.toLocaleString("en-US") */
  formatScore?: (score: number) => string;
  /** A small word for something special, such as "New record". */
  badge?: ReactNode;
  /** More about the round, such as the time and the coins. */
  facts?: readonly { label: string; value: ReactNode; icon?: ReactNode }[];
  /** One line to cheer, or a hint for the next try. */
  children?: ReactNode;
  /** What to do now: again, or on to the next one. */
  actions?: ReactNode;
  /** A sound for every star, and one for all of them. */
  sound?: boolean;
  className?: string;
}

const FIRST = 350;
const EACH = 420;
/** The points run up while the stars land. */
const RUN = 1300;
const plain = (n: number) => n.toLocaleString("en-US");

/** The end of a round: stars land one by one, the points count up, and the next step is right there. */
export function ResultCard({ title, as: As = "h2", stars, max = 3, starsLabel = (n, of) => `${n} of ${of} stars`, art, score, scoreLabel = "Points", formatScore = plain, badge, facts, children, actions, sound = true, className }: ResultCardProps) {
  const play = useSound();
  const won = Math.min(max, Math.max(0, stars));
  const all = won === max;
  const star = useEffectEvent((i: number) => sound && play("star", i));
  // the paper bits wait for the last star
  const [party, setParty] = useState(false);
  const end = useEffectEvent(() => {
    if (sound) play(all ? "tada" : "done");
    setParty(all);
  });
  useEffect(() => {
    if (!won) return;
    const quick = prefersReducedMotion();
    const timers = quick ? [] : Array.from({ length: won }, (_, i) => setTimeout(() => star(i), FIRST + i * EACH + 180));
    timers.push(setTimeout(end, quick ? 0 : FIRST + won * EACH + 250));
    return () => timers.forEach(clearTimeout);
  }, [won]);
  const middle = (max - 1) / 2;
  return (
    <section data-jiab="result-card" className={cn("surface-panel raised relative w-full max-w-md rounded-[1.875rem] text-center", className)}>
      {/* the stars stand over the edge of the card. What lands starts out larger than a phone, and must not widen the page */}
      <div className={cn("relative overflow-x-clip rounded-t-[1.625rem] px-4 pt-6 pb-5", won ? "surface-bold pattern-rays [--pattern-at:50%_45%]" : "bg-panel-deep")}>
        <span className="sr-only">{starsLabel(won, max)}</span>
        <div aria-hidden="true" className="-mt-14 mb-1 flex items-end justify-center">
          {Array.from({ length: max }, (_, i) => {
            const off = i - middle;
            return (
              <span key={i} className={cn("grid *:[grid-area:1/1] *:size-full [&_svg]:size-full", max > 3 ? "size-15" : off ? "size-20" : "z-1 size-26")} style={{ rotate: `${off * 13}deg`, translate: `0 ${off * off * 9}px` }}>
                <span className="opacity-90 brightness-90 grayscale"><StarColorIcon look="sticker" /></span>
                {i < won && <span className="relative moving:animate-land" style={{ animationDelay: `${FIRST + i * EACH}ms` }}><StarColorIcon look="sticker" /></span>}
              </span>
            );
          })}
        </div>
        <As lang={langOf(title)} className="text-[1.875rem] leading-tight font-bold text-balance">{title}</As>
      </div>
      <div className="relative grid justify-items-center gap-4 overflow-x-clip px-4 pt-4 pb-5">
        {art && <span aria-hidden="true" className={cn("flex h-28 items-end justify-center [&>*]:h-full [&>*]:w-auto", !won && "grayscale-30")}>{art}</span>}
        {score !== undefined && (
          <div className="relative grid justify-items-center">
            <span lang={langOf(scoreLabel)} className="text-body font-bold text-ink-soft">{scoreLabel}</span>
            <Points score={score} write={formatScore} still={!won} />
            {badge && <span lang={langOf(badge)} className="mt-1.5 -rotate-2 rounded-full border-3 border-edge bg-coin px-3.5 py-0.5 text-body font-bold text-on-tone moving:animate-land" style={{ animationDelay: `${FIRST + RUN}ms` }}>{badge}</span>}
          </div>
        )}
        {facts && (
          <dl className="flex w-full flex-wrap justify-center gap-2">
            {facts.map(({ label, value, icon }) => (
              <div key={label} className="flex min-w-20 flex-1 flex-col-reverse items-center justify-end rounded-[1.125rem] bg-paper px-1.5 py-2.5 text-ink contrast-line">
                <dt lang={langOf(label)} className="text-note leading-tight text-ink-soft">{label}</dt>
                <dd className="flex items-center gap-1.5 text-label font-bold tabular-nums color-icon:size-7">{icon}{value}</dd>
              </div>
            ))}
          </dl>
        )}
        {children && <div className="max-w-sm text-lead text-balance">{children}</div>}
        {actions && <div className="flex w-full flex-wrap justify-center gap-3 *:flex-1">{actions}</div>}
      </div>
      {party && all && <Confetti pieces={36} sound={false} className="rounded-[1.625rem]" />}
    </section>
  );
}

function Points({ score, write, still }: { score: number; write: (score: number) => string; still: boolean }) {
  const node = useRef<HTMLSpanElement>(null);
  const show = useEffectEvent((n: number) => {
    // only the words inside change, so React finds its own text node again
    const words = node.current?.firstChild;
    if (words) words.nodeValue = write(n);
  });
  useLayoutEffect(() => {
    if (still || prefersReducedMotion()) return;
    let frame = 0;
    const start = performance.now() + FIRST;
    const run = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / RUN));
      show(t < 1 ? Math.round(score * (1 - (1 - t) ** 3)) : score);
      if (t < 1) frame = requestAnimationFrame(run);
    };
    show(0);
    frame = requestAnimationFrame(run);
    return () => {
      cancelAnimationFrame(frame);
      show(score);
    };
  }, [score, still]);
  return (
    <>
      <span className="sr-only">{write(score)}</span>
      <span ref={node} aria-hidden="true" className="text-[3rem] leading-none font-bold tabular-nums">{write(score)}</span>
    </>
  );
}
