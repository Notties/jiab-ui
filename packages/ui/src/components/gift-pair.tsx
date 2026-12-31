"use client";
import type { ReactNode } from "react";
import { cn } from "../lib/cn";
import { langOf } from "../lib/lang";
import { useSound } from "../lib/sound";
import { Avatar } from "./avatar";
import type { StagePerson } from "./stage-card";

export interface GiftPairProps {
  /** Who gives. */
  from: StagePerson;
  /** Who gets it. */
  to: StagePerson;
  /** What is given, such as a small GiftBox. */
  gift: ReactNode;
  /** Words on top, such as "You got". */
  title?: ReactNode;
  /** The pair that is about the reader. */
  yours?: boolean;
  /** Makes it a button, for example to read the wish. */
  onClick?: () => void;
  /** How it is read. @default (from, to) => `${from} gave ${to} a gift` */
  label?: (from: string, to: string) => string;
  className?: string;
}

/** Who gave to whom, with the gift on its way. Two fit side by side on a phone. */
export function GiftPair({ from, to, gift, title, yours, onClick, label = (a, b) => `${a} gave ${b} a gift`, className }: GiftPairProps) {
  const play = useSound();
  const Box = onClick ? "button" : "div";
  return (
    <Box
      data-jiab="gift-pair"
      {...(onClick ? { type: "button" as const, onClick: () => { play("tap"); onClick(); } } : {})}
      className={cn(
        "group/pair @container block w-full min-w-0 rounded-[1.375rem] bg-paper px-2 pt-2.5 pb-2 text-center text-ink [--ring:var(--jiab-accent)]",
        yours && "bg-yours",
        onClick ? "key springy cursor-pointer [--lip-size:3px] focus-visible:focus-ring" : "border-3 border-transparent contrast-line",
        className,
      )}
    >
      {title && <span className="mb-1.5 block text-lead font-bold">{title}</span>}
      <span className="sr-only">{label(from.name, to.name)}</span>
      <span aria-hidden="true" className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1fr)] items-start @max-[13rem]:mx-0.5 @max-[13rem]:grid-cols-[minmax(2.5rem,1fr)_minmax(0,1.3fr)_minmax(2.5rem,1fr)]">
        <Person person={from} className="moving:group-hover/pair:rotate-8" />
        <span className="relative mt-5 flex h-4 items-center @max-[13rem]:mt-3.5">
          <span className="ml-1 h-3 flex-1 rounded-l-full bg-main shadow-[0_3px_0_var(--jiab-main-lip)]" />
          <svg viewBox="0 0 24 30" className="-ml-1 h-8 flex-none overflow-visible @max-[13rem]:h-6"><path d="M4 7L18 15L4 23z" transform="translate(0 3)" fill="var(--jiab-main-lip)" stroke="var(--jiab-main-lip)" strokeWidth={6} strokeLinejoin="round" /><path d="M4 7L18 15L4 23z" fill="var(--jiab-main)" stroke="var(--jiab-main)" strokeWidth={6} strokeLinejoin="round" /></svg>
          {/* point at the pair and the gift moves along the arrow */}
          <span className="absolute top-1/2 left-[44%] -translate-1/2">
            <span className="block [&>*]:w-15 @max-[13rem]:[&>*]:w-9.5 [&>svg]:size-13 @max-[13rem]:[&>svg]:size-9 moving:gentle moving:group-hover/pair:translate-x-3 moving:group-hover/pair:-translate-y-1 moving:group-hover/pair:rotate-8 @max-[13rem]:moving:group-hover/pair:translate-x-1.5">{gift}</span>
          </span>
        </span>
        <Person person={to} className="moving:group-hover/pair:-translate-y-1 moving:group-hover/pair:scale-108" />
      </span>
    </Box>
  );
}

function Person({ person, className }: { person: StagePerson; className: string }) {
  return (
    <span className="grid min-w-0 justify-items-center">
      <Avatar color={person.color} className={cn("@max-[13rem]:size-10 moving:gentle", className)}>{person.art}</Avatar>
      <b lang={langOf(person.name)} className="mt-1 max-w-full text-body leading-tight font-bold wrap-anywhere @max-[13rem]:-mx-2.5 @max-[13rem]:max-w-none @max-[13rem]:text-note @max-[13rem]:leading-tight">{person.name}</b>
    </span>
  );
}
