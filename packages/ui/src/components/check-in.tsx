"use client";
import { useState, type ReactNode } from "react";
import { CheckIcon } from "../icons";
import { cn } from "../lib/cn";
import { useSound } from "../lib/sound";
import { thump, useJump } from "../lib/use-jump";
import { Confetti } from "./confetti";

export interface CheckInDay {
  /** What you get that day. */
  art: ReactNode;
  /** What it is, such as "20 coins". */
  reward: string;
  /** Another name than "Day 1". */
  name?: string;
}

export interface CheckInProps {
  /** Name of the calendar, read before it. */
  label: string;
  /** The days, in order. The last one is the big one and gets more room. */
  days: readonly CheckInDay[];
  /** How many days are done. */
  done: number;
  /** Whether the next day can be opened now. Turn it off until tomorrow. */
  open?: boolean;
  /** Called when somebody opens the next day. Add one to `done`. */
  onCheckIn?: (day: number) => void;
  /** How a day is written. @default (n) => `Day ${n}` */
  dayLabel?: (day: number) => string;
  /** Words on the day that can be opened. */
  openLabel?: string;
  /** Read after a day that is done. */
  doneLabel?: string;
  className?: string;
}

/** A small gift for every day somebody comes back. */
export function CheckIn({ label, days, done, open = true, onCheckIn, dayLabel = (n) => `Day ${n}`, openLabel = "Open", doneLabel = "done", className }: CheckInProps) {
  return (
    <div data-jiab="check-in" className={cn("@container w-full", className)}>
      <ol aria-label={label} className="grid grid-cols-3 gap-2.5 @sm:grid-cols-4">
        {days.map((day, i) => (
          <Day
            key={i}
            {...day}
            {...{ openLabel, doneLabel }}
            name={day.name ?? dayLabel(i + 1)}
            state={i < done ? "done" : i === done && open ? "open" : "later"}
            big={i === days.length - 1}
            // the big one fills what is left of its row
            span={i === days.length - 1 ? { few: 3 - (i % 3), many: 4 - (i % 4) } : undefined}
            onOpen={() => onCheckIn?.(i + 1)}
          />
        ))}
      </ol>
    </div>
  );
}

const spans = { few: ["", "", "col-span-2", "col-span-3"], many: ["", "@sm:col-span-1", "@sm:col-span-2", "@sm:col-span-3", "@sm:col-span-4"] } as const;

function Day({ art, reward, name, state, big, span, openLabel, doneLabel, onOpen }: CheckInDay & { name: string; state: "done" | "open" | "later"; big: boolean; span?: { few: number; many: number }; openLabel: string; doneLabel: string; onOpen: () => void }) {
  const play = useSound();
  const [party, setParty] = useState(false);
  const isDone = state === "done";
  const mark = useJump<HTMLSpanElement, boolean>(isDone, thump, 440);
  const canOpen = state === "open";
  const Box = canOpen ? "button" : "div";
  return (
    <li className={cn("relative grid", span && [spans.few[span.few], spans.many[span.many]])}>
      <Box
        {...(canOpen
          ? {
              type: "button" as const,
              onClick: () => {
                play(big ? "reward" : "claim");
                setParty(true);
                onOpen();
              },
            }
          : {})}
        className={cn(
          "group/day relative grid min-h-32 w-full content-center justify-items-center gap-1 rounded-[1.25rem] border-3 border-transparent px-1.5 py-2.5 text-center leading-tight",
          canOpen ? "cursor-pointer key springy lively bg-main text-on-main [--lip:var(--jiab-main-lip)] [--lip-size:5px] focus-visible:focus-ring" : isDone ? "bg-panel-soft" : big ? "bg-coin text-on-tone pattern-rays contrast-line" : "bg-paper contrast-line",
        )}
      >
        <span className={cn("text-note font-semibold", !canOpen && (isDone || !big) && "text-ink-soft")}>{name}</span>
        <span data-picture="" aria-hidden="true" className={cn("grid size-12 place-items-center [&>*]:size-full [&>*]:object-contain", big && "size-16", isDone && "opacity-50 grayscale-50")}>{art}</span>
        <b className="text-body">{reward}</b>
        {canOpen && <span className="rounded-full bg-white px-3 py-0.5 text-note font-bold text-dark">{openLabel}</span>}
        {isDone && (
          // it sits on the corner, clear of the name of the day
          <span ref={mark} className="absolute -top-2.5 -right-2.5 grid size-7.5 -rotate-12 place-items-center rounded-full border-3 border-edge bg-go text-on-tone shadow-[0_3px_0_color-mix(in_oklab,var(--jiab-go),var(--jiab-on-tone)_38%)]">
            <CheckIcon className="size-4.5" />
            <span className="sr-only">{doneLabel}</span>
          </span>
        )}
      </Box>
      {party && isDone && <Confetti pieces={big ? 40 : 14} sound={false} className="rounded-[1.25rem]" />}
    </li>
  );
}
