"use client";
import { useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { CheckIcon } from "../icons";
import { cn } from "../lib/cn";
import { shareOf } from "../lib/game";
import { langOf } from "../lib/lang";
import { useSoundWhen } from "../lib/sound";
import { count, swell, thump, useJump, type Move } from "../lib/use-jump";
import { Button } from "./button";
import { rowArt } from "./list";

export interface Quest {
  /** Tells the quests apart. */
  id: string;
  /** What to do, such as "Feed five goldfish". */
  title: string;
  /** Its picture. */
  art?: ReactNode;
  /** How far it is. */
  value: number;
  /** When it is done. */
  max: number;
  /** What you get for it. */
  reward?: { art: ReactNode; text: string };
  /** The reward is taken. */
  claimed?: boolean;
}

const defaultLabels = {
  claim: "Claim",
  claimOf: (quest: string) => `Claim the reward for ${quest}`,
  claimed: "Done",
  progress: (value: number, max: number) => `${value} of ${max}`,
  total: (done: number, all: number) => `${done} of ${all} done`,
  reward: (reward: string) => `Reward: ${reward}`,
};

export interface QuestListProps {
  /** Name of the list, such as "Today". */
  label: ReactNode;
  /** The quests, in the order they show. */
  quests: readonly Quest[];
  /** Called when somebody takes a reward. Set `claimed` then. */
  onClaim?: (id: string) => void;
  /** Every word it says, to translate it. */
  labels?: Partial<typeof defaultLabels>;
  className?: string;
}

/** What there is to do, how far it is, and what you get for it. */
export function QuestList({ label, quests, onClaim, labels, className }: QuestListProps) {
  const id = useId();
  const words = { ...defaultLabels, ...labels };
  const done = quests.filter((quest) => quest.claimed).length;
  const total = useJump<HTMLSpanElement, number>(done, swell);
  return (
    <div data-jiab="quest-list" className={cn("@container surface-panel raised w-full rounded-[1.625rem] p-3.5", className)}>
      <div className="mb-3 flex items-center justify-between gap-3 px-1">
        <b id={id} lang={langOf(label)} className="text-title leading-tight">{label}</b>
        <span ref={total} className={cn("flex-none rounded-full px-3 py-1 text-note leading-tight font-bold tabular-nums", done === quests.length ? "bg-go text-on-tone" : "bg-panel-deep text-ink")}>{words.total(done, quests.length)}</span>
      </div>
      <ul aria-labelledby={id} className="grid gap-2.5">
        {quests.map((quest) => <Row key={quest.id} quest={quest} words={words} onClaim={() => onClaim?.(quest.id)} />)}
      </ul>
    </div>
  );
}

const hop: Move<boolean> = (ready) => ready && [{ translate: "0 0" }, { translate: "0 -7px", offset: 0.35 }, { translate: "0 2px", offset: 0.7 }, { translate: "0 0" }];

function Row({ quest, words, onClaim }: { quest: Quest; words: typeof defaultLabels; onClaim: () => void }) {
  const { title, art, value, max, reward, claimed = false } = quest;
  const ready = value >= max && !claimed;
  const text = words.progress(Math.min(value, max), max);
  const row = useJump<HTMLLIElement, boolean>(ready, hop, 460);
  const number = useJump<HTMLSpanElement, number>(value, count);
  const mark = useJump<HTMLSpanElement, boolean>(claimed, thump, 460);
  const name = useRef<HTMLElement>(null);
  const [flying, setFlying] = useState(0);
  useSoundWhen(ready, "done");
  return (
    <li
      ref={row}
      className={cn(
        "relative flex flex-wrap items-center gap-x-3 gap-y-2.5 rounded-[1.25rem] border-3 border-transparent px-2 py-2 text-ink contrast-line moving:transition-colors moving:duration-300",
        claimed ? "bg-panel-soft" : ready ? "border-coin bg-[color-mix(in_oklab,var(--jiab-coin)_26%,var(--jiab-paper))]" : "bg-paper",
      )}
    >
      {art && <span aria-hidden="true" className={cn(rowArt, "size-14 [&>img]:w-11 color-icon:size-11", ready && "bg-paper", claimed && "opacity-55 grayscale-50")}>{art}</span>}
      <div className="min-w-32 flex-1 basis-0">
        {/* the button goes away with the reward, so the keyboard waits here */}
        <b ref={name} tabIndex={-1} lang={langOf(title)} className={cn("block rounded-md text-lead leading-tight font-bold text-pretty outline-none focus-visible:focus-ring", claimed && "text-ink-soft")}>{title}</b>
        {!claimed && (
          <span className="mt-1.5 flex items-center gap-2.5">
            <span role="progressbar" aria-label={title} aria-valuenow={Math.min(value, max)} aria-valuemin={0} aria-valuemax={max} aria-valuetext={text} className="h-4 min-w-0 flex-1 overflow-hidden rounded-full bg-panel-deep contrast-more:outline-2 contrast-more:outline-outline">
              <span className={cn("block h-full rounded-full forced-colors:bg-[Highlight] moving:transition-[width] moving:duration-500 moving:ease-glide", ready ? "bg-go" : "bg-main")} style={{ width: `${shareOf(value, max) * 100}%` }} />
            </span>
            <span aria-hidden="true" className="flex-none overflow-hidden text-note leading-tight font-bold tabular-nums"><span ref={number} className="block">{text}</span></span>
          </span>
        )}
      </div>
      {(reward || claimed) && (
        <div className={cn("relative flex flex-none items-center gap-2.5", ready && "@max-md:w-full @max-md:justify-between @max-md:pl-1")}>
          {reward && (
            <span className={cn("relative grid min-w-16 justify-items-center gap-0.5 text-center text-note leading-tight font-bold", claimed && "opacity-55 grayscale-50 @max-md:hidden", ready && "@max-md:flex @max-md:items-center @max-md:gap-2")}>
              <span aria-hidden="true" className="grid size-9 place-items-center [&>*]:size-full [&>*]:object-contain">{reward.art}</span>
              <span className="sr-only">{words.reward(reward.text)}</span>
              <span aria-hidden="true">{reward.text}</span>
            </span>
          )}
          {ready && (
            <Button
              size="sm"
              variant="coin"
              sound="claim"
              aria-label={words.claimOf(title)}
              className="moving:animate-pop"
              onClick={() => {
                setFlying(flying + 1);
                onClaim();
                name.current?.focus({ preventScroll: true });
              }}
            >
              {words.claim}
            </Button>
          )}
          {claimed && (
            <span ref={mark} className="grid size-10 -rotate-12 place-items-center rounded-full border-3 border-edge bg-go text-on-tone shadow-[0_3px_0_color-mix(in_oklab,var(--jiab-go),var(--jiab-on-tone)_38%)]">
              <CheckIcon className="size-5.5" />
              <span className="sr-only">{words.claimed}</span>
            </span>
          )}
          {/* the reward jumps out of the row on its way to you */}
          {flying > 0 && reward && (
            <span key={flying} aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-2 hidden justify-center moving:flex">
              {[-26, 4, 30].map((drift, i) => <span key={drift} className="absolute size-9 animate-float [&>*]:size-full [&>*]:object-contain" style={{ "--drift": `${drift}px`, "--turn": `${drift}deg`, animationDelay: `${i * 70}ms` } as CSSProperties}>{reward.art}</span>)}
            </span>
          )}
        </div>
      )}
    </li>
  );
}
