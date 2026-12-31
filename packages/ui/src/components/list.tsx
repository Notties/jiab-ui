"use client";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import type { ComponentProps, MouseEvent, ReactNode } from "react";
import { ChevronRightIcon } from "../icons";
import { cn } from "../lib/cn";
import { langOf } from "../lib/lang";
import { useSound } from "../lib/sound";

/** The square a picture stands on. An Avatar brings its own circle, so the square steps back. */
export const rowArt = "grid size-13 flex-none place-items-center overflow-hidden rounded-xl bg-panel-soft [&>img]:w-10 [&>svg]:size-6 color-icon:size-10 has-[[data-jiab=avatar]]:overflow-visible has-[[data-jiab=avatar]]:bg-transparent [&>[data-jiab=avatar]]:size-13";

/** In a row you can press, the picture leans over under the pointer. */
const leaning =
  "moving:*:gentle moving:group-press-over/row:*:-rotate-8 moving:group-press-over/row:*:scale-112 moving:group-press-down/row:*:scale-95";

/** People, prizes, orders: rows with a picture, a name and one thing at the end. */
export function List({ className, ...props }: ComponentProps<"ul">) {
  return <ul data-jiab="list" className={cn("@container grid w-full grid-cols-1 gap-2 forced-colors:border-0", className)} {...props} />;
}

export interface ListRowProps extends Omit<useRender.ComponentProps<"button">, "title" | "className" | "children"> {
  /** Picture on the left: an icon, a small drawing or an Avatar. */
  art?: ReactNode;
  /** The name. */
  title: string;
  /** A second line. */
  text?: ReactNode;
  /** A number, a Tag, an Avatar or a small button on the right. */
  end?: ReactNode;
  /** More under the two lines, such as who won it. */
  children?: ReactNode;
  /** The row that is about the reader. */
  yours?: boolean;
  /** `lg` is for a few big choices, such as two ways to start. */
  size?: "md" | "lg";
  /** Makes the whole row a button. */
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  className?: string;
}

/** One row. With `onClick`, or a link as `render`, the whole row can be pressed. */
export function ListRow({ art, title, text, end, children, yours, size = "md", onClick, render, className, ...props }: ListRowProps) {
  const play = useSound();
  const press = Boolean(onClick || render);
  const large = size === "lg";
  const button = useRender({
    defaultTagName: "button",
    render,
    enabled: press,
    // so only the row itself moves when you press it, not when you press a button at its end
    state: { press: true },
    props: mergeProps<"button">(
      { ...(render ? {} : { type: "button" as const }), onClick: () => play("tap", large ? 0 : 0.7) },
      props,
      // the button covers the row, so other buttons in the row can lie on top of it
      { onClick, className: cn("cursor-pointer text-left outline-none key-area focus-visible:after:focus-ring", large ? "after:rounded-3xl" : "after:rounded-[1.125rem]"), children: title },
    ),
  });
  return (
    <li
      data-jiab="list-row"
      className={cn(
        "relative flex min-w-0 items-center gap-3 rounded-[1.125rem] bg-paper py-1 pr-3 pl-1.5 text-ink [--ring:var(--jiab-accent)]",
        large && "gap-4 rounded-3xl py-2.5 pr-4 pl-3 @max-[19rem]:gap-3 @max-[19rem]:pr-3 @max-[19rem]:pl-2.5",
        press ? "group/row key springy-holder cursor-pointer [--lip-size:3px]" : "border-3 border-transparent contrast-line",
        yours && "bg-yours",
        children && "items-start",
        className,
      )}
    >
      {art && <span className={cn(rowArt, large && "size-19 rounded-2xl [&>img]:w-15 color-icon:size-15 @max-[19rem]:size-15 @max-[19rem]:[&>img]:w-12 @max-[19rem]:color-icon:size-12", yours && "bg-paper", press && leaning)}>{art}</span>}
      <div className={cn("min-w-0 flex-1 py-1", children && "pt-1.5")}>
        <b lang={langOf(title)} className={cn("block font-bold wrap-anywhere", large ? "text-title @max-[19rem]:text-label" : "text-lead leading-tight")}>{press ? button : title}</b>
        {text && <span className="block text-body leading-tight text-ink-soft">{text}</span>}
        {children}
      </div>
      {end && <div className="relative z-1 flex flex-none items-center gap-2 self-center [&>[data-jiab=avatar]]:size-11">{end}</div>}
      {press && !end && (
        <span className="grid size-8.5 flex-none place-items-center self-center rounded-full bg-panel-soft text-accent group-press-over/row:bg-main group-press-over/row:text-on-main moving:gentle moving:group-press-over/row:translate-x-0.75">
          <ChevronRightIcon className="size-5" />
        </span>
      )}
    </li>
  );
}
