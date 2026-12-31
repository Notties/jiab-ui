import type { ComponentProps, ReactNode } from "react";
import { cn } from "../lib/cn";

export interface TicketProps extends Omit<ComponentProps<"div">, "children"> {
  /** Picture on the stub. */
  art: ReactNode;
  /** What the number is for. */
  label: string;
  /** The number, as text, so 04 keeps its zero. */
  number: string;
  /** A Tag on the right, such as "In" or "Given". */
  tag?: ReactNode;
}

/** A number to keep, torn off a roll. The stub comes loose a little when you point at it. */
export function Ticket({ art, label, number, tag, className, ...props }: TicketProps) {
  return (
    <div data-jiab="ticket" className={cn("group/ticket grid min-h-25 w-full flex-none grid-cols-[5.25rem_minmax(0,1fr)] items-stretch rounded-[1.25rem] text-ink lifted", className)} {...props}>
      {/* two pieces, each with half of the bites. They overlap by a hair, so no line shows between them */}
      <span className="-mr-px grid origin-bottom-right place-items-center rounded-l-[1.25rem] bg-bright pl-1 notched [--notch:100%] [&>img]:w-14 moving:gentle moving:group-hover/ticket:-rotate-4 moving:*:gentle moving:group-hover/ticket:*:scale-110">{art}</span>
      <span className="grid min-w-0 rounded-r-[1.25rem] bg-bright py-4 notched [--notch:0%]">
        <span className="flex min-w-0 flex-wrap items-center justify-between gap-x-2.5 gap-y-1 border-l-3 border-dotted border-lip pr-4 pl-4">
          <span className="text-note leading-tight text-ink-soft">
            {label}
            <b className="block text-[2rem] leading-none font-bold tracking-wide text-ink tabular-nums">{number}</b>
          </span>
          {tag}
        </span>
      </span>
    </div>
  );
}
