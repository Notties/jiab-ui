"use client";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { StarIcon } from "../icons";
import { cn } from "../lib/cn";
import { gridStep, shuffled } from "../lib/game";
import { langOf } from "../lib/lang";
import { useSound } from "../lib/sound";
import { count as countUp, jump, useJump, type Move } from "../lib/use-jump";
import { Button } from "./button";
import { Confetti } from "./confetti";

export interface MemoryPair {
  /** Tells the pairs apart. */
  id: string;
  /** What is on the two cards. Read out when one is turned. */
  name: string;
  /** Its picture. */
  art: ReactNode;
}

const defaultLabels = {
  pairs: (found: number, all: number) => `${found} of ${all} pairs`,
  turns: (n: number) => (n === 1 ? "1 turn" : `${n} turns`),
  card: (n: number) => `Card ${n}`,
  found: "found",
  won: (turns: number) => `All found in ${turns} turns`,
  again: "Play again",
};

export interface MemoryGameProps {
  /** Name of the game. */
  label: ReactNode;
  /** What to look for. Every one of them becomes two cards. */
  pairs: readonly MemoryPair[];
  /** How many cards side by side, the same on every screen. */
  columns?: number;
  /** Called when all pairs are found, with how many turns it took. */
  onDone?: (turns: number) => void;
  /** Every word it says, to translate it. */
  labels?: Partial<typeof defaultLabels>;
  /** The cards, the pairs and the end. */
  sound?: boolean;
  className?: string;
}

const LOOK = 1000;
const cheer: Move<unknown> = () => [{ translate: "0 0" }, { translate: "0 -10px", rotate: "-4deg", offset: 0.35 }, { translate: "0 2px", rotate: "2deg", offset: 0.7 }, { translate: "0 0" }];

/** Turn two cards at a time, and find what belongs together. */
export function MemoryGame({ label, pairs, columns = 4, onDone, labels, sound = true, className }: MemoryGameProps) {
  const words = { ...defaultLabels, ...labels };
  const id = useId();
  const play = useSound();
  const size = pairs.length * 2;
  /** Which pair lies where. Nobody has looked yet while it is empty, so the cards are mixed at the first press. */
  const [order, setOrder] = useState<readonly number[]>([]);
  const [open, setOpen] = useState<readonly number[]>([]);
  const [found, setFound] = useState<readonly number[]>([]);
  const [turns, setTurns] = useState(0);
  const [at, setAt] = useState(0);
  const grid = useRef<HTMLDivElement>(null);
  const again = useRef<HTMLButtonElement>(null);
  const won = size > 0 && found.length === pairs.length;
  /** For a moment after "again" the cards are not mixed yet. */
  const mixing = useRef(false);
  const [party, setParty] = useState(false);
  const total = useJump<HTMLSpanElement, number>(found.length, countUp);

  // two that do not belong together turn back by themselves
  useEffect(() => {
    if (open.length < 2) return;
    const clock = setTimeout(() => setOpen([]), LOOK);
    return () => clearTimeout(clock);
  }, [open]);
  useEffect(() => {
    if (!won) return;
    const clock = setTimeout(() => {
      setParty(true);
      if (sound) play("tada");
    }, 650);
    return () => clearTimeout(clock);
  }, [won, sound, play]);
  useEffect(() => {
    if (party) again.current?.focus({ preventScroll: true });
  }, [party]);

  const turn = (i: number) => {
    setAt(i);
    if (mixing.current) return;
    const now = order.length === size ? order : shuffled(Array.from({ length: size }, (_, k) => k % pairs.length));
    if (now !== order) setOrder(now);
    if (open.includes(i) || found.includes(now[i]!)) return;
    const first = open.length === 1 ? open[0]! : undefined;
    if (sound) play("flip", i);
    if (first === undefined) return setOpen([i]);
    setTurns(turns + 1);
    if (now[first] !== now[i]) return setOpen([first, i]);
    setOpen([]);
    const all = [...found, now[i]!];
    setFound(all);
    // they cheer when the second one has turned
    setTimeout(() => {
      if (sound) play("star", all.length);
      for (const k of [first, i]) jump(grid.current?.children[k] ?? null, cheer(0, 0, grid.current!), 520);
    }, 260);
    if (all.length === pairs.length) onDone?.(turns + 1);
  };
  const walk = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!/^(Arrow|Home$|End$)/.test(event.key) || event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    const to = gridStep(event.key, at, size, columns);
    setAt(to);
    (grid.current?.children[to] as HTMLElement | undefined)?.focus();
  };
  const restart = () => {
    setParty(false);
    setFound([]);
    setOpen([]);
    setTurns(0);
    setAt(0);
    // the cards turn back first, and are mixed when nobody sees them
    mixing.current = true;
    setTimeout(() => {
      mixing.current = false;
      setOrder([]);
    }, 320);
    (grid.current?.children[0] as HTMLElement | undefined)?.focus({ preventScroll: true });
  };
  return (
    <section data-jiab="memory-game" aria-labelledby={id} className={cn("surface-panel raised relative w-full max-w-lg rounded-[1.625rem] p-3.5", className)}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 px-1">
        <b id={id} lang={langOf(label)} className="text-title leading-tight">{label}</b>
        <span className="flex gap-1.5 text-note leading-tight font-bold tabular-nums *:rounded-full *:px-3 *:py-1">
          <span className="bg-paper text-ink">{words.turns(turns)}</span>
          <span className={cn("overflow-hidden", won ? "bg-go text-on-tone" : "bg-panel-deep text-ink")}><span ref={total} className="block">{words.pairs(found.length, pairs.length)}</span></span>
        </span>
      </div>
      <div className="relative">
        <div ref={grid} role="group" aria-labelledby={id} onKeyDown={walk} className={cn("grid gap-2 perspective-distant", party && "opacity-40")} style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
          {Array.from({ length: size }, (_, i) => {
            const pair = order.length ? pairs[order[i]!] : undefined;
            const got = pair !== undefined && found.includes(order[i]!);
            const up = got || open.includes(i);
            return (
              <button
                key={i}
                type="button"
                tabIndex={i === at ? 0 : -1}
                aria-label={up && pair ? `${words.card(i + 1)}, ${pair.name}${got ? `, ${words.found}` : ""}` : words.card(i + 1)}
                onClick={() => turn(i)}
                className={cn("group/card relative aspect-[4/5] rounded-[1.125rem] focus-visible:focus-ring", up ? "cursor-default" : "cursor-pointer")}
              >
                <span aria-hidden="true" className={cn("absolute inset-0 block rounded-[inherit] transform-3d moving:transition-transform moving:duration-300 moving:ease-gentle", up ? "rotate-y-180" : "moving:group-hover/card:-translate-y-0.75 moving:group-active/card:scale-94")}>
                  <span className="surface-bold absolute inset-0 grid place-items-center rounded-[inherit] border-3 border-edge shadow-[0_3px_0_var(--jiab-main-lip)] backface-hidden pattern-dots [--pattern-size:1.375rem]"><StarIcon className="size-[42%] text-white/85" /></span>
                  <span className={cn("absolute inset-0 grid rotate-y-180 place-items-center rounded-[inherit] border-3 shadow-[0_3px_0_var(--jiab-lip)] backface-hidden [&>*]:size-[72%] [&>*]:object-contain", got ? "border-go bg-[color-mix(in_oklab,var(--jiab-go)_30%,var(--jiab-bright))]" : "border-edge bg-bright")}>{pair?.art}</span>
                </span>
              </button>
            );
          })}
        </div>
        {party && (
          <div className="absolute inset-0 z-4 grid place-content-center justify-items-center gap-3">
            <b lang={langOf(words.won(turns))} className="rounded-full border-3 border-edge bg-coin px-5 py-2 text-center text-title leading-tight text-balance text-on-tone shadow-[0_5px_0_var(--jiab-lip)] moving:animate-land">{words.won(turns)}</b>
            <Button ref={again} onClick={restart}>{words.again}</Button>
          </div>
        )}
      </div>
      {party && <Confetti pieces={34} sound={false} className="rounded-[1.625rem]" />}
      <p aria-live="polite" className="sr-only">{party ? words.won(turns) : turns ? words.pairs(found.length, pairs.length) : ""}</p>
    </section>
  );
}
