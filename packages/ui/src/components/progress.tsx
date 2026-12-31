"use client";
import { Progress as BaseProgress } from "@base-ui/react/progress";
import type { ReactNode } from "react";
import { CheckIcon } from "../icons";
import { cn } from "../lib/cn";
import { langOf } from "../lib/lang";
import { useSoundWhen } from "../lib/sound";
import { count, swell, useJump, type Move } from "../lib/use-jump";

export interface ProgressProps {
  label: ReactNode;
  /** How far it is. `null` when nobody knows. */
  value: number | null;
  /** The value when it is done. */
  max?: number;
  /** What is shown and read, such as "3 of 5 gifts". A percentage by default. */
  valueText?: string;
  /** Shown instead of the value while it is not known. */
  waitingText?: string;
  className?: string;
}

type Value = number | null;
const roll: Move<Value> = (now, before, node) => now !== null && before !== null && count(now, before, node);
/** The stripes run forward while the bar grows, and back when it gets shorter. */
const run: Move<Value> = (now, before) => {
  const frames = [{ backgroundPosition: "-4.8534rem 0" }, { backgroundPosition: "0 0" }];
  return (now ?? 0) < (before ?? 0) ? frames.reverse() : frames;
};
const cheer: Move<boolean> = (done, was, node) => done && swell(done, was, node);

/** How far something has come. */
export function Progress({ label, value, max = 100, valueText, waitingText = "Working", className }: ProgressProps) {
  const text = value === null ? waitingText : (valueText ?? `${Math.round((value / max) * 100)}%`);
  const done = value !== null && value >= max;
  useSoundWhen(done, "done");
  const chip = useJump<HTMLSpanElement, boolean>(done, cheer);
  const number = useJump<HTMLSpanElement, Value>(value, roll);
  const bar = useJump<HTMLDivElement, Value>(value, run, 500);
  return (
    <BaseProgress.Root value={value} max={max} getAriaValueText={() => text} className={cn("w-full", className)}>
      <div className="mb-2.5 flex items-center justify-between gap-3">
        <BaseProgress.Label className="text-label font-bold">{label}</BaseProgress.Label>
        <BaseProgress.Value ref={chip} lang={langOf(text)} className={cn("flex flex-none items-center gap-1 rounded-full px-3 py-1 text-note font-bold tabular-nums moving:transition-colors moving:duration-300", done ? "bg-go pl-2 text-on-tone" : "bg-panel-soft text-ink")}>
          {() => (
            <>
              {done && <CheckIcon className="size-4.5" />}
              <span ref={number}>{text}</span>
            </>
          )}
        </BaseProgress.Value>
      </div>
      <BaseProgress.Track data-jiab="progress" className="h-6.5 overflow-hidden rounded-full border-3 border-edge bg-panel-deep shadow-[0_4px_0_var(--jiab-lip),0_0_0_var(--jiab-line,0px)_var(--jiab-lip)]">
        <BaseProgress.Indicator
          ref={bar}
          className={cn(
            "h-full! rounded-full candy forced-colors:bg-[Highlight] data-indeterminate:w-full data-indeterminate:opacity-65 moving:data-indeterminate:animate-candy moving:transition-[width] moving:duration-500 moving:ease-glide",
            done && "[--art:var(--jiab-go)]",
          )}
        />
      </BaseProgress.Track>
    </BaseProgress.Root>
  );
}
