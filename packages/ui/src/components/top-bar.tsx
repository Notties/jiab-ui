"use client";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "../lib/cn";
import { langOf } from "../lib/lang";
import { turn, useJump } from "../lib/use-jump";

export interface TopBarProps extends Omit<ComponentProps<"div">, "title"> {
  /** A name, such as the party. */
  title: string;
  /** One small line, such as "Gift chain, 2 of 6". */
  text?: ReactNode;
  /** Avatar or picture on the left. */
  start?: ReactNode;
  /** One or two icon buttons on the right. */
  end?: ReactNode;
}

/** Who you are and where you are, on top of a phone screen. */
export function TopBar({ title, text, start, end, className, ...props }: TopBarProps) {
  const line = useJump<HTMLSpanElement>(typeof text === "string" && text, turn);
  return (
    <div data-jiab="top-bar" className={cn("surface-panel flex min-h-16.5 w-full flex-none flex-wrap items-center gap-2.5 raised rounded-3xl p-2", className)} {...props}>
      {start}
      <div className="min-w-24 flex-1 px-1">
        <b lang={langOf(title)} className="block text-label leading-[1.45] font-bold wrap-break-word">{title}</b>
        {text && <span ref={line} className="block text-note leading-tight font-semibold text-ink-soft">{text}</span>}
      </div>
      {end && <div className="flex flex-none items-center gap-2">{end}</div>}
    </div>
  );
}
