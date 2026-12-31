"use client";
import { useMemo, type ReactNode } from "react";
import { ChickColorIcon } from "../color-icons";
import { Walk, walkLabels } from "./walk";

export interface MapState {
  /** Links call it by this. */
  id: string;
  /** How it is now, in a word or two, such as Paid. */
  name: string;
  /** One or two sentences about it. */
  text?: ReactNode;
  /** Its picture. */
  icon?: ReactNode;
  /** A color, for a state that is good, bad or waiting. */
  color?: "go" | "stop" | "coin" | "common" | "rare" | "special";
  /** Column and row, counted from 0, when it goes to the right. When it goes down, the two change places. Left out, it finds its own place. */
  at?: readonly [column: number, row: number];
}

export interface MapMove {
  /** The id of the state before. */
  from: string;
  /** The id of the state after. */
  to: string;
  /** What has to happen for it, such as “The money comes in”. */
  text: string;
}

export interface StateMapProps {
  /** What has these states, such as “An order”. */
  label: string;
  /** One or two sentences, before the first move. */
  children?: ReactNode;
  /** Every state it can be in. */
  states: readonly MapState[];
  /** How it gets from one to another. */
  moves: readonly MapMove[];
  /** The id of the first state. By default the first in the list. */
  start?: string;
  /** Where it goes to. `auto` goes to the right, and down where that is too wide. */
  direction?: "auto" | "right" | "down";
  /** What the board is made of. */
  board?: "dots" | "plain";
  /** Who explains it. By default a chick. `null` for nobody. */
  guide?: ReactNode;
  /** Called with the id of the new state. */
  onMove?: (id: string) => void;
  /** Every word it says, to translate it. */
  labels?: Partial<typeof walkLabels>;
  /** A soft sound for each move. */
  sound?: boolean;
  className?: string;
}

const size = { width: 128, height: 118 };
const colors = { go: "bg-go text-on-tone", stop: "bg-stop text-on-tone", coin: "bg-coin text-on-tone", common: "bg-common text-on-tone", rare: "bg-rare text-on-tone", special: "bg-special text-on-tone" };

/** How something can be, and what brings it from one state to the next. The reader makes it happen. */
export function StateMap({ label, children, states, moves, start = states[0]?.id, direction = "auto", board = "dots", guide = <ChickColorIcon look="sticker" />, onMove, labels, sound = true, className }: StateMapProps) {
  const spots = useMemo(() => states.map(({ color, ...state }) => ({ ...state, className: color ? `rounded-[2.4em] ${colors[color]}` : "rounded-[2.4em]" })), [states]);
  return (
    <Walk name="state-map" label={label} spots={spots} ways={moves} start={start} size={size} direction={direction} trace={false} board={board} guide={guide} onMove={onMove} words={{ ...walkLabels, ...labels }} sound={sound} className={className}>
      {children}
    </Walk>
  );
}
