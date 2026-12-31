import type { ReactNode } from "react";
import { ArrowLeftIcon } from "../icons";
import { cn } from "../lib/cn";
import { langOf } from "../lib/lang";
import { Avatar } from "./avatar";

export interface StagePerson {
  /** Their name. */
  name: string;
  /** Their picture. */
  art: ReactNode;
  /** Background of the circle. Any CSS color. */
  color?: string;
}

const defaultLabels = {
  draws: "Draws",
  gets: "Gets the gift",
  owner: "Owner",
  brings: "Brings it up",
  gives: "gives",
  who: "Who?",
  number: (n: string) => `No. ${n}`,
};

export interface StageCardProps {
  /** Who draws, on the left. */
  drawer: StagePerson;
  /** Whose gift it is. Leave it out while nobody knows. */
  owner?: StagePerson | null;
  /** Shown on the box, such as "05". */
  number?: string | null;
  /** The jar, then the box. */
  art: ReactNode;
  /** Rattles the picture in the middle. */
  shaking?: boolean;
  /** Every word it shows, to translate it. */
  labels?: Partial<typeof defaultLabels>;
  className?: string;
}

/** Who draws, whose gift it is, and who walks up. */
export function StageCard({ drawer, owner, number, art, shaking, labels, className }: StageCardProps) {
  const words = { ...defaultLabels, ...labels };
  return (
    <div data-jiab="stage-card" className={cn("@container w-full rounded-[1.25rem] bg-panel-soft text-ink contrast-line [--face-size:5.125rem]", owner && "pattern-rays [--pattern-at:50%_42%]", className)}>
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-x-1.5 px-1.5 pt-3.5 pb-3 text-center @max-[19.5rem]:[--face-size:4.125rem]">
        <Person key={drawer.name} person={drawer} note={owner ? words.gets : words.draws} />
        <div className="grid content-center justify-items-center gap-1">
          <span key={number ?? "jar"} className={cn("block w-(--face-size) origin-[50%_96%] [&>img]:w-full", shaking && "moving:animate-rattle", number && "moving:animate-pop")}>{art}</span>
          {number && (
            <b className="relative -mt-3.5 key rounded-full bg-paper px-3 text-body leading-[1.5] font-bold whitespace-nowrap [--lip-size:3px] moving:animate-pop">{words.number(number)}</b>
          )}
          {owner && (
            <span className="flex items-center gap-1 text-[0.9375rem] leading-tight font-semibold text-ink-soft">
              <ArrowLeftIcon className="size-5 text-ink" />
              {words.gives}
            </span>
          )}
        </div>
        {owner ? (
          <Person key={owner.name} person={owner} note={words.brings} />
        ) : (
          <div className="grid min-w-0 justify-items-center">
            <span aria-hidden="true" className="grid size-(--face-size) place-items-center rounded-full border-4 border-dashed border-panel-deep text-[2.125rem] font-bold text-ink-soft">?</span>
            <b className="mt-2 text-label leading-[1.4] font-bold">{number ? words.who : <span aria-hidden="true">...</span>}</b>
            <small className="text-[0.9375rem] leading-tight font-semibold text-ink-soft">{words.owner}</small>
          </div>
        )}
      </div>
    </div>
  );
}

function Person({ person, note }: { person: StagePerson; note: string }) {
  return (
    <div className="grid min-w-0 justify-items-center">
      <Avatar color={person.color} className="size-(--face-size) moving:animate-pop">{person.art}</Avatar>
      <b lang={langOf(person.name)} className="mt-2 max-w-full text-label leading-[1.4] font-bold wrap-anywhere">{person.name}</b>
      <small className="text-[0.9375rem] leading-tight font-semibold text-ink-soft">{note}</small>
    </div>
  );
}
