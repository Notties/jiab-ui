"use client";
import { useMemo, type ReactNode } from "react";
import { ChickColorIcon } from "../color-icons";
import { diamondFor } from "../lib/words";
import { Walk, walkLabels } from "./walk";

export interface FlowStep {
  /** Links call it by this. */
  id: string;
  /** What is done, or what is asked. */
  name: string;
  /** What it is. A question has more than one way out. By default a step. */
  kind?: "start" | "step" | "question" | "end";
  /** One or two sentences about it. */
  text?: ReactNode;
  /** A small picture beside the name. Not on a question. */
  icon?: ReactNode;
  /** Column and row, counted from 0, when it goes to the right. When it goes down, the two change places. Left out, it finds its own place. */
  at?: readonly [column: number, row: number];
}

export interface FlowLink {
  /** The id of the step it starts from. */
  from: string;
  /** The id of the step it goes to. */
  to: string;
  /** The answer that leads this way, such as “Yes”. */
  text?: string;
}

export interface FlowchartProps {
  /** What is decided, such as “Can I bring this back?”. */
  label: string;
  /** One or two sentences, before the first step. */
  children?: ReactNode;
  /** What is done and what is asked. */
  steps: readonly FlowStep[];
  /** What comes after what. */
  links: readonly FlowLink[];
  /** The id of where to begin. By default the one that is a start, or else the first. */
  start?: string;
  /** Where it goes to. `auto` goes to the right, and down where that is too wide. */
  direction?: "auto" | "right" | "down";
  /** What the board is made of. */
  board?: "dots" | "plain";
  /** Who explains it. By default a chick. `null` for nobody. */
  guide?: ReactNode;
  /** Called with the id of the step that was reached. */
  onMove?: (id: string) => void;
  /** Every word it says, to translate it. */
  labels?: Partial<typeof walkLabels>;
  /** A soft sound for each move. */
  sound?: boolean;
  className?: string;
}

const size = { width: 156, height: 84 };
const colors = { start: "rounded-full bg-common text-on-tone", end: "rounded-full bg-go text-on-tone", step: undefined, question: undefined };

/** Questions and steps that lead to an answer. The reader walks through it and chooses at every question. */
export function Flowchart({ label, children, steps, links, start, direction = "down", board = "dots", guide = <ChickColorIcon look="sticker" />, onMove, labels, sound = true, className }: FlowchartProps) {
  const spots = useMemo(() => {
    const side = diamondFor(steps.flatMap((step) => (step.kind === "question" ? step.name : [])));
    const question = { shape: "question", size: { width: side, height: side }, pointed: true } as const;
    return steps.map(({ kind = "step", ...step }) => ({ ...step, ...(kind === "question" ? question : { shape: "row" as const, className: colors[kind] }) }));
  }, [steps]);
  const first = start ?? (steps.find((step) => step.kind === "start") ?? steps[0])?.id;
  return (
    <Walk name="flowchart" label={label} spots={spots} ways={links} start={first} size={size} direction={direction} trace board={board} guide={guide} onMove={onMove} words={{ ...walkLabels, ...labels }} sound={sound} className={className}>
      {children}
    </Walk>
  );
}
