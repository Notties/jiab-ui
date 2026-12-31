"use client";
import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import { useId, type ReactElement, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { Tail, tailSides } from "./tail";

export interface TooltipProps {
  /** The fact, in a word or two. */
  title: ReactNode;
  /** One more line. */
  text?: ReactNode;
  /** Where it opens. It flips by itself when there is no room. */
  side?: "top" | "bottom" | "left" | "right";
  /** The button it explains. */
  children: ReactElement<Record<string, unknown>>;
  className?: string;
}


/** One extra fact, on hover and on focus. Touch has no hover, so never put something here that people must know. */
export function Tooltip({ title, text, side = "top", children, className }: TooltipProps) {
  const id = useId();
  return (
    <BaseTooltip.Root>
      <BaseTooltip.Trigger render={children} aria-describedby={id} />
      {/* always in the page, so screen readers can read it without the popup being open */}
      <span id={id} hidden>
        {title} {text}
      </span>
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner side={side} sideOffset={18} collisionPadding={8} className="z-70">
          <BaseTooltip.Popup
            className={cn(
              "jiab surface-paper max-w-[240px] key rounded-[1.25rem] px-4 py-2 text-center text-note leading-tight font-semibold drop-shadow-[0_6px_10px_rgb(18_15_38/0.16)]",
              "origin-(--transform-origin) data-ending-style:opacity-0 data-starting-style:opacity-0 moving:transition-[scale,opacity] moving:duration-220 moving:ease-gentle moving:data-ending-style:scale-90 moving:data-ending-style:duration-120 moving:data-ending-style:ease-out moving:data-starting-style:scale-80",
              className,
            )}
          >
            <BaseTooltip.Arrow className={tailSides}>
              <Tail />
            </BaseTooltip.Arrow>
            <b className="block text-lead leading-snug">{title}</b>
            {text && <span className="block pb-0.5 text-ink-soft">{text}</span>}
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  );
}
