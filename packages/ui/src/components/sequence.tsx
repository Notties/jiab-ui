"use client";
import { useEffectEvent, useLayoutEffect, useMemo, useState, type ReactNode } from "react";
import { ChickColorIcon } from "../color-icons";
import { planSequence } from "../lib/sequence";
import { useSound } from "../lib/sound";
import { roomFor } from "../lib/words";
import { BoardCard, BoardFrame, BoardGround, boardLabels, DottedLegend, GroundName, RoadLayer, Roads, RoadSigns, SIGN, StoryKeys, storyLabels, useBoard, useStory, useTight } from "./board";

const defaultLabels = {
  ...storyLabels,
  ...boardLabels,
  answer: "An answer",
  fails: "It fails",
  /** Read aloud with each arrow. */
  says: (from: string, to: string) => (from === to ? from : `${from} to ${to}`),
};

export interface SequencePart {
  /** Calls say who they mean by this. */
  id: string;
  /** Its real name, such as Accounts. */
  name: string;
  /** What it is, such as Service or Person. */
  kind?: string;
  /** Its picture. */
  icon?: ReactNode;
  /** More about it. With this, the card can be pressed. */
  text?: ReactNode;
}

export interface SequenceCall {
  /** The id of who begins. */
  from: string;
  /** The id of who it is for. The same as `from` for something it does by itself. */
  to: string;
  /** What goes along the arrow, in a few words. */
  name: string;
  /** One or two sentences about it, for the one who explains. */
  text?: ReactNode;
  /** An answer to an earlier call. The arrow is dotted. */
  answer?: boolean;
  /** It goes wrong here. The arrow is red. */
  fail?: boolean;
  /** Calls in a row with the same words here get a frame around them, such as “Only the first time”. */
  block?: string;
}

export interface SequenceProps {
  /** What is told, such as “Signing in”. */
  label: string;
  /** One or two sentences, before the first call. */
  children?: ReactNode;
  /** Who takes part, from left to right. */
  parts: readonly SequencePart[];
  /** Who says what to whom, from first to last. */
  calls: readonly SequenceCall[];
  /** What the board is made of. */
  board?: "dots" | "plain";
  /** Who explains it. By default a chick. `null` for nobody. */
  guide?: ReactNode;
  /** Called with the number of the call, counted from 0, and -1 for the start. */
  onStep?: (step: number) => void;
  /** Every word it says, to translate it. */
  labels?: Partial<typeof defaultLabels>;
  /** A soft sound for each step. */
  sound?: boolean;
  className?: string;
}

/** Who says what to whom, one after the other from top to bottom. */
export function Sequence({ label, children, parts, calls, board: look = "dots", guide = <ChickColorIcon look="sticker" />, onStep, labels, sound = true, className }: SequenceProps) {
  const words = { ...defaultLabels, ...labels };
  const play = useSound();
  const board = useBoard();
  const plan = useMemo(() => planSequence(parts, calls, calls.map(({ name }) => {
    const { width, height } = roomFor(name, SIGN.most + 30);
    return { width: width + SIGN.x + SIGN.step, height: height + SIGN.y };
  })), [parts, calls]);
  const [tight] = useTight(board.scroller, [plan.width]);
  const [picked, setPicked] = useState<string>();
  const tales = calls.map(({ name, text, fail }) => ({ title: name, text, fail }));
  const story = useStory(tales, { sound, onStep });
  const { step } = story;
  const now = picked === undefined ? calls[step] : undefined;
  const nameOf = (id: string) => parts.find((part) => part.id === id)?.name ?? id;

  const land = useEffectEvent(() => {
    if (!now) return;
    board.reveal([now.from, now.to]);
    const road = plan.roads.findIndex(({ links }) => links[0] === step);
    return road < 0 ? undefined : board.ride([{ road, forth: true }], now.to, now.fail);
  });
  useLayoutEffect(() => land(), [step, picked]);

  return (
    <BoardFrame
      name="sequence"
      label={label}
      scroller={board.scroller}
      canvas={board.canvas}
      look={look}
      size={plan}
      tight={tight}
      words={words}
      sound={sound}
      busy={calls.length > 0}
      guide={guide}
      notes={[
        { key: "start", title: label, text: children },
        ...calls.map(({ name, text, fail }, n) => ({ key: `call ${n}`, title: name, text, n, fail })),
        ...parts.flatMap(({ id, name, text }) => (text === undefined ? [] : { key: `part ${id}`, title: name, text })),
      ]}
      shown={picked !== undefined ? `part ${picked}` : now ? `call ${step}` : "start"}
      live={now ? `${words.step(step + 1, calls.length)}: ${words.says(nameOf(now.from), nameOf(now.to))}. ${now.name}${now.fail ? `. ${words.fails}` : ""}` : ""}
      className={className}
      legend={calls.some((call) => call.answer) && <DottedLegend>{words.answer}</DottedLegend>}
      keys={calls.length > 0 && <StoryKeys story={story} total={calls.length} words={words} before={() => setPicked(undefined)} />}
    >
      {plan.blocks.map((block) => <BoardGround key={`${block.name} ${block.y}`} {...block} />)}
      <RoadLayer width={plan.width} height={plan.height} parcel={board.parcel}>
        {[...plan.heads].map(([id, [x]]) => (
          <g key={id} className="stroke-(--jiab-lip) night:stroke-edge" strokeWidth="5">
            <path d={`M${x} ${plan.lines[0]}V${plan.lines[1]}`} strokeDasharray="10 11" />
            <path d={`M${x - 14} ${plan.lines[1]}H${x + 14}`} />
          </g>
        ))}
        <Roads
          roads={plan.roads}
          look={({ links: [call] }) => {
            const { answer, fail } = calls[call!]!;
            return { lit: picked === undefined && call! <= step ? (fail ? "fail" : "on") : undefined, dotted: answer, broken: fail };
          }}
        />
      </RoadLayer>
      {plan.blocks.map(({ name, x, y, width }) => <GroundName key={`${name} ${y}`} x={x + width / 2} y={y}>{name}</GroundName>)}
      <ul>
        {parts.map(({ id, name, kind, icon, text }) => (
          <BoardCard
            key={id}
            id={id}
            name={name}
            kind={kind}
            icon={icon}
            at={plan.heads.get(id)!}
            chosen={(picked ?? now?.to) === id}
            pressed={picked === id}
            onPress={text === undefined ? undefined : () => {
              story.setPlaying(false);
              setPicked(picked === id ? undefined : id);
              if (sound) play(picked === id ? "off" : "pick");
            }}
          />
        ))}
      </ul>
      {plan.roads.map(({ spot, links: [call], from, to }) => {
        const n = call!;
        const { name, fail } = calls[n]!;
        const state = picked !== undefined || n > step ? undefined : n === step ? "now" as const : "done" as const;
        return (
          <RoadSigns
            key={n}
            at={spot}
            most={SIGN.most + 30}
            signs={[{ key: n, text: name, tone: fail ? "fail" : undefined, steps: [{ n, label: `${words.step(n + 1, calls.length)}: ${words.says(nameOf(from), nameOf(to))}`, state, fail, onPress: () => {
              setPicked(undefined);
              story.stop(n);
            } }] }]}
          />
        );
      })}
    </BoardFrame>
  );
}
