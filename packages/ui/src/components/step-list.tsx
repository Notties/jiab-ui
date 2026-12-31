"use client";
import { useEffect, useEffectEvent, useRef, type ReactNode } from "react";
import { CheckIcon } from "../icons";
import { cn } from "../lib/cn";
import { useSound } from "../lib/sound";
import { useMarker } from "../lib/use-marker";

export interface StepItem {
  /** What happens. */
  title: ReactNode;
  /** A second line. */
  note?: ReactNode;
  /** Done, happening now, or still to come. */
  state: "todo" | "now" | "done";
}

export interface StepListProps {
  /** The steps, in order. */
  steps: readonly StepItem[];
  /** Name of the list, read before it. */
  label: string;
  /** Read after a finished step. @default "done" */
  doneLabel?: string;
  /** A note for every step, a little higher each time. */
  sound?: boolean;
  className?: string;
}

// The line between two steps is made of two halves, one in each row, because rows can have different heights.
// It fills from top to bottom: first the half under the step that is done, then the one above the next
const line = "absolute left-5.75 -z-2 w-1 bg-panel-deep bg-[linear-gradient(var(--jiab-go),var(--jiab-go))] bg-no-repeat moving:transition-[background-size] moving:duration-160 moving:ease-linear forced-colors:hidden";
const filled = (on: boolean) => (on ? "bg-size-[100%_100%]" : "bg-size-[100%_0%]");

/** What happens tonight, in order. The white key slides to the step that is happening now. */
export function StepList({ steps, label, doneLabel = "done", sound = true, className }: StepListProps) {
  const now = steps.findIndex((s) => s.state === "now");
  const list = useMarker<HTMLOListElement>(now);
  const play = useSound();
  const before = useRef(now);
  const moved = useEffectEvent(() => {
    if (!sound) return;
    if (now >= 0) play("step", now);
    else if (steps.every((s) => s.state === "done")) play("done");
  });
  useEffect(() => {
    if (before.current === now) return;
    before.current = now;
    moved();
  }, [now]);
  return (
    <ol ref={list} data-jiab="step-list" aria-label={label} className={cn("group/steps relative isolate grid gap-2 forced-colors:border-0", className)}>
      <li aria-hidden="true" className="glider -z-1 rounded-[1.125rem] border-3 picked forced-colors:hidden" />
      {steps.map(({ title, note, state }, i) => (
        <li key={i} aria-current={state === "now" ? "step" : undefined} className={cn("relative flex min-h-13.5 items-center gap-2.5 rounded-[1.125rem] border-3 border-transparent py-1.5 pr-4 pl-1.5 leading-tight font-semibold forced-colors:not-aria-[current=step]:border-[Canvas]", state === "now" && "group-not-data-marked/steps:picked")}>
          {i > 0 && <span aria-hidden="true" className={cn(line, "-top-1.75 bottom-1/2 moving:delay-160", filled(steps[i - 1]!.state === "done"))} />}
          {i < steps.length - 1 && <span aria-hidden="true" className={cn(line, "top-1/2 -bottom-1.75", filled(state === "done"))} />}
          <span aria-hidden="true" className={cn("grid size-9.5 flex-none place-items-center rounded-full font-bold *:[grid-area:1/1] moving:springing", state === "done" ? "bg-go text-on-tone" : state === "now" ? "bg-main text-label text-on-main" : "bg-panel-deep text-ink")}>
            <span className={state === "done" ? "scale-0 moving:gentle" : "moving:springing"}>{i + 1}</span>
            <CheckIcon className={cn("size-5.5 moving:transition-[clip-path] moving:duration-240", state === "done" ? "[clip-path:inset(0)] moving:delay-100" : "[clip-path:inset(0_100%_0_0)]")} />
          </span>
          <span className="min-w-0">
            {title}
            {note && <small className="block text-[0.9375rem] font-medium text-ink-soft">{note}</small>}
            {state === "done" && <span className="sr-only">, {doneLabel}</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}
