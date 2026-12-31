"use client";
import { useId, type ReactNode } from "react";
import { CrownColorIcon } from "../color-icons";
import { ChevronDownIcon } from "../icons";
import { cn } from "../lib/cn";
import { ranked } from "../lib/game";
import { langOf } from "../lib/lang";
import { useGlide } from "../lib/use-glide";
import { arriveFrom, count, swell, useJump } from "../lib/use-jump";
import { Avatar } from "./avatar";

export interface Player {
  /** Tells the players apart. */
  id: string;
  /** Their name. */
  name: string;
  /** Their picture. */
  art: ReactNode;
  /** Background of the circle. Any CSS color. */
  color?: string;
  /** Their points. The list is sorted by them. */
  score: number;
  /** The one who is looking. */
  you?: boolean;
  /** How many places they went up, or down with a minus. */
  moved?: number;
}

const defaultLabels = {
  you: "You",
  place: (rank: number) => `Place ${rank}`,
  up: (by: number) => `up ${by}`,
  down: (by: number) => `down ${by}`,
};

export interface LeaderboardProps {
  /** Name of the list, such as "This week". */
  label: ReactNode;
  /** Everybody, in any order. */
  players: readonly Player[];
  /** How many rows under the first three. If you are further down, your row comes last. */
  rows?: number;
  /** Turn it off for a plain list from the first place on. */
  podium?: boolean;
  /** How points are written. @default (n) => n.toLocaleString("en-US") */
  scoreLabel?: (score: number) => string;
  /** Every word it says, to translate it. */
  labels?: Partial<typeof defaultLabels>;
  className?: string;
}

type Placed = Player & { rank: number };
interface Shared {
  player: Placed;
  words: typeof defaultLabels;
  score: string;
}

/** Who has the most points. The first three stand on steps, and rows change places when the points do. */
export function Leaderboard({ label, players, rows = 5, podium = true, scoreLabel = (n) => n.toLocaleString("en-US"), labels, className }: LeaderboardProps) {
  const id = useId();
  const words = { ...defaultLabels, ...labels };
  const all = ranked(players);
  const top = podium && all.length >= 3 ? all.slice(0, 3) : [];
  const rest = all.slice(top.length, top.length + rows);
  const me = all.slice(top.length + rows).find((player) => player.you);
  const { list } = useGlide<HTMLOListElement>([...rest, me].map((player) => player?.id).join("\n"));
  const row = (player: Placed) => <Row key={player.id} {...{ player, words }} score={scoreLabel(player.score)} />;
  return (
    <section data-jiab="leaderboard" aria-labelledby={id} className={cn("@container surface-panel raised w-full overflow-hidden rounded-[1.625rem]", className)}>
      <div className="surface-bold px-3 pt-4 pattern-rays [--pattern-at:50%_58%]">
        <b id={id} lang={langOf(label)} className="block pb-4 text-center text-title leading-tight text-balance">{label}</b>
        {top.length > 0 && (
          <ol className="mx-auto grid max-w-md grid-cols-3 items-end gap-1.5">
            {top.map((player, step) => <Step key={step} {...{ player, words, step }} score={scoreLabel(player.score)} />)}
          </ol>
        )}
      </div>
      {rest.length + (me ? 1 : 0) > 0 && (
        // the browser counts on from here, the way it would with one long list
        <ol ref={list} start={top.length + 1} className="relative grid gap-2 border-t-3 border-edge p-3">
          {rest.map(row)}
          {me && row(me)}
        </ol>
      )}
    </section>
  );
}

const steps = [
  { order: "order-2", height: "h-28", face: "bg-coin text-on-tone", avatar: "size-19 @md:size-22" },
  { order: "order-1", height: "h-22", face: "bg-white text-dark", avatar: "size-15 @md:size-18" },
  { order: "order-3", height: "h-18", face: "bg-common text-on-tone", avatar: "size-15 @md:size-18" },
] as const;

function Step({ player, words, score, step }: Shared & { step: number }) {
  const { order, height, face, avatar } = steps[step]!;
  const who = useJump<HTMLSpanElement, string>(player.id, arriveFrom, 420);
  const points = useJump<HTMLSpanElement, number>(player.score, count);
  return (
    <li className={cn("grid min-w-0 justify-items-center text-center", order)}>
      <span className="sr-only">{words.place(player.rank)}</span>
      <span ref={who} className="relative grid max-w-full origin-bottom justify-items-center">
        {step === 0 && <CrownColorIcon look="sticker" className="relative z-1 -mb-3 size-11 -rotate-6" />}
        <Avatar color={player.color} className={avatar}>{player.art}</Avatar>
        <b lang={langOf(player.name)} className="mt-1 mb-2 max-w-full text-body leading-tight wrap-anywhere">{player.you ? words.you : player.name}</b>
      </span>
      <span className={cn("grid w-full content-start justify-items-center overflow-hidden rounded-t-[1.125rem] border-3 border-b-0 border-edge pt-1.5", height, face)}>
        <span ref={points} className="text-body leading-tight font-bold tabular-nums">{score}</span>
        <span aria-hidden="true" className="text-[2.25rem] leading-none font-bold opacity-75">{player.rank}</span>
      </span>
    </li>
  );
}

function Row({ player, words, score }: Shared) {
  const { name, art, color, rank, you, moved = 0 } = player;
  const place = useJump<HTMLSpanElement, number>(rank, swell);
  const points = useJump<HTMLSpanElement, number>(player.score, count);
  return (
    <li value={rank} className={cn("relative flex min-w-0 list-none items-center gap-2.5 rounded-[1.125rem] border-3 border-transparent bg-paper py-1 pr-3.5 pl-2 text-ink contrast-line", you && "border-main bg-yours")}>
      <span ref={place} aria-hidden="true" className="min-w-8 flex-none text-center text-label font-bold text-ink-soft tabular-nums">{rank}</span>
      <span className="sr-only">{words.place(rank)}</span>
      <Avatar color={color} className="size-12">{art}</Avatar>
      <b lang={langOf(name)} className="min-w-0 flex-1 text-lead leading-tight wrap-anywhere">{you ? words.you : name}</b>
      {moved !== 0 && (
        <span className={cn("flex flex-none items-center gap-0.5 rounded-full py-0.5 pr-2 pl-1 text-note leading-tight font-bold text-on-tone tabular-nums", moved > 0 ? "bg-go" : "bg-stop")}>
          <ChevronDownIcon className={cn("size-4.5", moved > 0 && "rotate-180")} />
          <span aria-hidden="true">{Math.abs(moved)}</span>
          <span className="sr-only">{moved > 0 ? words.up(moved) : words.down(-moved)}</span>
        </span>
      )}
      <span className="flex-none overflow-hidden text-lead font-bold tabular-nums"><span ref={points} className="block">{score}</span></span>
    </li>
  );
}
