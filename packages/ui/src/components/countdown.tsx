"use client";
import { useEffect, useEffectEvent, useId, useRef, useState, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { countdownUnits, splitTime, unitWord, type CountdownUnit } from "../lib/countdown";
import { langOf } from "../lib/lang";
import { useSound } from "../lib/sound";

const tones = {
  paper: "surface-paper",
  main: "surface-bold [--lip:var(--jiab-main-lip)]",
} as const;

export interface CountdownProps {
  /** The moment it counts to. Write a time zone, such as "2027-01-01T00:00:00+07:00", or everybody gets their own midnight. */
  to: string | number | Date;
  /** What happens then. */
  label: ReactNode;
  /** Only reads the label out. */
  labelHidden?: boolean;
  /** What to count in. Leave out the days, and the hours go on past 24. */
  units?: readonly CountdownUnit[];
  /** Language of the words under the numbers. */
  locale?: string;
  /** The color of the numbers' cards. */
  tone?: keyof typeof tones;
  /** Shown in its place when the moment is there. */
  children?: ReactNode;
  /** Called once when it reaches zero while people are watching. */
  onDone?: () => void;
  /** Counts the last three seconds out loud. */
  sound?: boolean;
  className?: string;
}

/** How long until something starts. The cards flip one by one, like the board of an old station. */
export function Countdown({ to, label, labelHidden = false, units = countdownUnits, locale = "en-US", tone = "paper", children, onDone, sound = true, className }: CountdownProps) {
  const id = useId();
  const play = useSound();
  const end = +new Date(to);
  // the server does not know what time it is for the person who looks, so the first picture has empty cards
  const [left, setLeft] = useState<number | null>(null);
  const before = useRef<number>(null);
  const heard = useEffectEvent((seconds: number) => {
    const was = before.current;
    before.current = seconds;
    if (was === null || was === seconds) return;
    if (sound && seconds < 4) play(seconds ? "count" : "go", 3 - seconds);
    if (seconds === 0) onDone?.();
  });
  useEffect(() => {
    before.current = null;
    let timer = 0;
    const tick = () => {
      const ms = end - Date.now();
      const seconds = Math.max(0, Math.ceil(ms / 1000)) || 0;
      setLeft(seconds);
      heard(seconds);
      if (seconds > 0) timer = window.setTimeout(tick, (ms % 1000 || 1000) + 4);
    };
    timer = window.setTimeout(tick);
    return () => clearTimeout(timer);
  }, [end]);

  const over = left === 0 && children !== undefined;
  const times = splitTime(left ?? 0, units).map((t) => ({ ...t, word: unitWord(t.unit, t.count, locale) }));
  return (
    <div data-jiab="countdown" role="group" aria-labelledby={id} className={cn("@container w-full text-center", className)}>
      <p id={id} lang={langOf(label)} className={labelHidden ? "sr-only" : "mb-3 text-label font-bold text-balance"}>{label}</p>
      <div role="status">{over && <div className="moving:animate-pop">{children}</div>}</div>
      {!over && (
        <>
          {/* read when people come to it, not every second */}
          <p role="timer" lang={langOf(times[0]?.word)} className="sr-only">{left !== null && times.map((t) => `${t.count} ${t.word}`).join(" ")}</p>
          <div aria-hidden="true" className="flex justify-center gap-[2.4cqi] text-[clamp(1.5rem,9.4cqi,3.75rem)] @2xl:gap-4">
            {times.map(({ unit, count, word }) => {
              const digits = String(count).padStart(2, "0");
              return (
                <div key={unit} className="grid justify-items-center gap-[0.28em]">
                  <div className="flex gap-[0.08em]">
                    {/* counted from the right, so 100 days turn into 99 without moving the rest */}
                    {[...digits].map((digit, i) => <Flap key={digits.length - i} digit={left === null ? "" : digit} tone={tone} />)}
                  </div>
                  <span lang={langOf(word)} className="text-[clamp(0.8125rem,0.36em,1.125rem)] leading-normal font-semibold text-ink-soft">{word}</span>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

const face = "grid place-items-center rounded-[0.2em] font-bold leading-none tabular-nums";
/** Half of a card. Both halves turn around the line in the middle. */
const half = { top: "[clip-path:inset(0_0_50%_0)]", bottom: "[clip-path:inset(50%_0_0_0)]" } as const;

/** One card of the board. The upper half with the old number falls, and the new number is on its back. */
function Flap({ digit, tone }: { digit: string; tone: keyof typeof tones }) {
  const [shown, setShown] = useState({ now: digit, before: "" });
  if (shown.now !== digit) setShown({ now: digit, before: shown.now });
  const { now, before } = shown;
  const card = (value: string, look: string) => <span className={cn("absolute inset-0 hidden moving:grid", face, tones[tone], look)}>{value}</span>;
  return (
    <span className={cn("relative key h-[1.36em] w-[0.86em] rounded-[0.26em] [--lip-size:max(3px,0.07em)]", tones[tone])}>
      <span className={cn("absolute inset-0", face)}>{now}</span>
      {before !== "" && (
        <span key={`${before} ${now}`} className="contents">
          {card(before, half.bottom)}
          {card(before, cn(half.top, "moving:animate-flap-down"))}
          {card(now, cn(half.bottom, "moving:animate-flap-up"))}
        </span>
      )}
      <span className="absolute inset-x-0 top-1/2 h-[max(2px,0.035em)] -translate-y-1/2 bg-[color-mix(in_oklab,currentColor_16%,transparent)]" />
    </span>
  );
}
