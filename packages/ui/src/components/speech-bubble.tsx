"use client";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "../lib/cn";
import { langOf } from "../lib/lang";
import { arriveFrom, useJump } from "../lib/use-jump";
import { Tail } from "./tail";

const sides = {
  left: { row: "flex-row", tail: "top-1/2 -left-5.75 -translate-y-1/2 rotate-90", origin: "origin-left" },
  right: { row: "flex-row-reverse", tail: "top-1/2 -right-5.75 -translate-y-1/2 -rotate-90", origin: "origin-right" },
  below: { row: "flex-col-reverse", tail: "-bottom-4.5 left-1/2 -translate-x-1/2", origin: "origin-bottom" },
} as const;

export interface SpeechBubbleProps extends ComponentProps<"div"> {
  /** What is said. New words jump in. */
  children?: ReactNode;
  /** Who says it: a picture, or an Avatar. */
  art?: ReactNode;
  /** The name of who says it. */
  from?: ReactNode;
  /** Where the speaker stands. */
  side?: keyof typeof sides;
  /** Paper for others, the main color for you or for the one thing to notice. */
  tone?: "paper" | "main";
  /** Shows three dots until the words come. Pass what a screen reader hears, such as "Jiab is typing". */
  typing?: string | false;
}

/** Somebody says something: a mascot that helps, a line in a story, a message in a chat. */
export function SpeechBubble({ children, art, from, side = "left", tone = "paper", typing = false, className, ...props }: SpeechBubbleProps) {
  const { row, tail, origin } = sides[side];
  const said = typing ? "…" : typeof children === "string" ? children : "words";
  const bubble = useJump<HTMLDivElement>(said, arriveFrom);
  const speaker = useJump<HTMLSpanElement>(said, nod);
  return (
    <div data-jiab="speech-bubble" className={cn("flex w-fit max-w-full items-center gap-6", row, side === "below" && "gap-5", className)} {...props}>
      {art && <span ref={speaker} className="grid flex-none origin-bottom place-items-center [&>img]:w-20 [&>svg]:size-20">{art}</span>}
      <div
        ref={bubble}
        className={cn("relative isolate min-w-16 key rounded-[1.375rem] px-4.5 py-3 text-lead leading-snug font-semibold", origin, tone === "main" ? "surface-bold [--lip:var(--jiab-main-lip)]" : "surface-paper")}
      >
        {/* only below does the tail hang over the lip */}
        <span aria-hidden="true" className={cn("absolute forced-colors:hidden", tail, side !== "below" && "[&_[data-lip]]:hidden", tone === "main" && "[&_path:last-child]:fill-bold")}><Tail tone={tone} /></span>
        {from && <b className={cn("mb-0.5 block text-note leading-tight", tone === "main" ? "opacity-90" : "text-accent")}>{from}</b>}
        <span aria-live="polite" lang={langOf(children)} className="block text-pretty wrap-anywhere">
          {typing ? (
            <>
              <span className="sr-only">{typing}</span>
              <span aria-hidden="true" className="flex h-6.5 items-center gap-1.5">
                {[0, 1, 2].map((i) => <i key={i} className="size-2.5 rounded-full bg-current opacity-70 moving:animate-dot" style={{ animationDelay: `${i * 140}ms` }} />)}
              </span>
            </>
          ) : (
            children
          )}
        </span>
      </div>
    </div>
  );
}

const nod = () => [{ rotate: "0deg" }, { rotate: "-6deg", translate: "0 -6%", offset: 0.4 }, { rotate: "3deg", offset: 0.75 }, { rotate: "0deg" }] satisfies Keyframe[];
