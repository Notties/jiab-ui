"use client";
import { useEffect, useEffectEvent, useLayoutEffect, useMemo, useState, type ReactNode } from "react";
import { ArrowLeftColorIcon, RefreshColorIcon } from "../color-icons";
import { planMap, type Size } from "../lib/map";
import { useSound } from "../lib/sound";
import { roomFor } from "../lib/words";
import { BoardCard, BoardFrame, boardLabels, RoadLayer, Roads, RoadSigns, SIGN, useBoard, useTight, type BoardCardProps } from "./board";
import { Button } from "./button";
import { IconButton } from "./icon-button";

/* A board that is walked by the reader: from one place to the next, and at a fork they choose. Flowchart and StateMap are both one. */

export const walkLabels = {
  ...boardLabels,
  here: "Here",
  next: "Next",
  back: "One step back",
  again: "Start again",
  /** Read aloud after each place. */
  goesTo: (names: string) => `Goes to ${names}`,
};

export interface WalkSpot {
  id: string;
  name: string;
  text?: ReactNode;
  icon?: ReactNode;
  at?: readonly [column: number, row: number];
  shape?: BoardCardProps["shape"];
  /** When it is not as large as the others. */
  size?: Size;
  pointed?: boolean;
  className?: string;
}
export interface WalkWay {
  from: string;
  to: string;
  text?: string;
}

export interface WalkProps {
  name: string;
  label: string;
  children?: ReactNode;
  spots: readonly WalkSpot[];
  ways: readonly WalkWay[];
  start: string | undefined;
  size: Size;
  direction: "auto" | "right" | "down";
  /** Keeps the whole way lit, not only the last piece of it. */
  trace: boolean;
  board: "dots" | "plain";
  guide: ReactNode;
  onMove?: (id: string) => void;
  words: typeof walkLabels;
  sound: boolean;
  className?: string;
}

/** The same board both ways, with room for the words on the roads. */
function usePlans(spots: readonly WalkSpot[], ways: readonly WalkWay[], size: Size) {
  const { width, height } = size;
  return useMemo(() => {
    const planOf = (direction: "right" | "down", most: number) => {
      const tags = ways.map(({ text }) => {
        if (!text) return undefined;
        const room = roomFor(text, most);
        return { width: room.width + SIGN.x, height: room.height + SIGN.y };
      });
      return planMap(spots, ways, { tags, size: { width, height }, direction });
    };
    return { right: planOf("right", SIGN.most), down: planOf("down", SIGN.down) };
  }, [spots, ways, width, height]);
}

export function Walk({ name, label, children, spots, ways, start, size, direction, trace, board: look, guide, onMove, words, sound, className }: WalkProps) {
  const play = useSound();
  const board = useBoard();
  // the ways that were taken, by their place in the list, and if an answer was pressed for the last one
  const [{ walked, answered }, setWalked] = useState<{ walked: readonly number[]; answered: boolean }>({ walked: [], answered: false });
  const plans = usePlans(spots, ways, size);
  const [tightRight, tightDown] = useTight(board.scroller, [plans.right.width, plans.down.width]);
  const goes = direction !== "auto" ? direction : tightRight && plans.down.width < plans.right.width ? "down" : "right";
  const plan = plans[goes];

  const last = ways[walked.at(-1) ?? -1];
  const here = last?.to ?? start;
  const nameOf = (id: string) => spots.find((spot) => spot.id === id)?.name ?? id;
  const outOf = (id: string | undefined) => ways.flatMap((way, i) => (way.from === id && plan.cards.has(way.to) ? [{ ...way, i }] : []));
  const roadOf = (way: number) => plan.roads.findIndex(({ links }) => links.includes(way));
  const lit = new Set((trace ? walked : walked.slice(-1)).map(roadOf));

  const land = useEffectEvent(() => {
    if (!last) return;
    board.reveal([last.from, last.to]);
    const road = roadOf(walked.at(-1)!);
    return road < 0 ? undefined : board.ride([{ road, forth: plan.roads[road]!.from === last.from }], last.to);
  });
  useLayoutEffect(() => land(), [walked]);
  // the answer that was pressed is gone, so the keyboard goes on with the next one
  useEffect(() => {
    if (answered) board.scroller.current?.closest("section")?.querySelector<HTMLElement>("[data-answers=now] button")?.focus({ preventScroll: true });
  }, [walked, answered, board.scroller]);

  const walk = (to: readonly number[], by: "answer" | "key") => {
    setWalked({ walked: to, answered: by === "answer" });
    const id = ways[to.at(-1) ?? -1]?.to ?? start;
    if (id !== undefined) onMove?.(id);
    if (sound) play(to.length < walked.length ? "fold" : id && !ways.some((way) => way.from === id) ? "done" : "step", to.length);
  };
  const answersFor = (id: string | undefined, now: boolean) => {
    const open = outOf(id);
    return (
      <span data-answers={now ? "now" : undefined} className="flex flex-wrap gap-2.5">
        {open.map(({ i, text }) => <Button key={i} size="sm" variant={open.length > 1 ? "quiet" : "primary"} sound={false} onClick={() => walk([...walked, i], "answer")}>{text ?? (open.length > 1 ? nameOf(ways[i]!.to) : words.next)}</Button>)}
        {!open.length && <Button size="sm" variant="quiet" icon={<RefreshColorIcon />} sound={false} onClick={() => walk([], "answer")}>{words.again}</Button>}
      </span>
    );
  };
  const intro = !walked.length && children !== undefined;
  return (
    <BoardFrame
      name={name}
      label={label}
      scroller={board.scroller}
      canvas={board.canvas}
      look={look}
      size={plan}
      tight={goes === "right" ? tightRight : tightDown}
      first={start}
      words={words}
      sound={sound}
      busy={ways.length > 0}
      guide={guide}
      notes={[
        { key: "start", title: label, text: children, answers: answersFor(start, intro) },
        ...spots.map((spot) => ({ key: `at ${spot.id}`, title: spot.name, text: spot.text, answers: answersFor(spot.id, !intro && spot.id === here) })),
      ]}
      shown={intro || here === undefined ? "start" : `at ${here}`}
      live={walked.length && here !== undefined ? nameOf(here) : ""}
      className={className}
      keys={
        <>
          <IconButton size="sm" label={words.back} icon={<ArrowLeftColorIcon />} sound={false} disabled={!walked.length} focusableWhenDisabled onClick={() => walk(walked.slice(0, -1), "key")} />
          <IconButton size="sm" label={words.again} icon={<RefreshColorIcon />} sound={false} disabled={!walked.length} focusableWhenDisabled onClick={() => walk([], "key")} />
        </>
      }
    >
      <RoadLayer width={plan.width} height={plan.height} parcel={board.parcel}>
        <Roads roads={plan.roads} look={(_, i) => ({ lit: lit.has(i) ? "on" : undefined })} />
      </RoadLayer>
      <ul>
        {spots.map(({ id, name: title, icon, shape, size: own = size, className: color }) => {
          const next = outOf(id).map(({ to, text }) => (text ? `${nameOf(to)} (${text})` : nameOf(to)));
          return <BoardCard key={id} id={id} name={title} icon={icon} shape={shape} className={color} size={own} at={plan.cards.get(id)!} chosen={id === here} badge={id === here ? { text: words.here, color: "bg-main text-on-main" } : undefined} more={next.length ? words.goesTo(next.join(", ")) : undefined} />;
        })}
      </ul>
      {plan.roads.map((road) => (
        <RoadSigns
          most={goes === "down" ? SIGN.down : SIGN.most}
          key={`${road.from} ${road.to}`}
          at={road.spot}
          signs={road.links.flatMap((i) => {
            const { text, from } = ways[i]!;
            return text ? [{ key: i, text, onPress: from === here ? () => walk([...walked, i], "answer") : undefined }] : [];
          })}
        />
      ))}
    </BoardFrame>
  );
}
