"use client";
import { useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { CheckColorIcon, ChickColorIcon, CrossColorIcon } from "../color-icons";
import { ArrowLeftIcon, ChevronRightIcon } from "../icons";
import { cn } from "../lib/cn";
import { langOf } from "../lib/lang";
import { planMap } from "../lib/map";
import { useSound } from "../lib/sound";
import { roomFor } from "../lib/words";
import { BoardCard, BoardFrame, BoardGround, boardLabels, DottedLegend, GroundName, RoadLayer, Roads, RoadSigns, SIGN, StoryKeys, storyLabels, useBoard, useStory, useTight, type BoardNote, type RoadSign, type Way } from "./board";
import { Button } from "./button";

const defaultLabels = {
  ...storyLabels,
  ...boardLabels,
  goesTo: (names: string) => `Goes to ${names}`,
  slow: "Slow",
  down: "Down",
  later: "Later, not right away",
  copies: (n: number) => `${n} of them`,
  inside: "Look inside",
  works: "It works",
  fails: "It fails",
};

export interface MapPart {
  /** Links and steps call it by this. */
  id: string;
  /** Its real name, such as Orders. */
  name: string;
  /** What it is, such as Service or Database. */
  kind?: string;
  /** Its picture. The color icons have a set for software. */
  icon?: ReactNode;
  /** More about it. With this, the card can be pressed. */
  text?: ReactNode;
  /** The id of the group it belongs to. */
  group?: string;
  /** Something is wrong with it. */
  status?: "slow" | "down";
  /** The same thing this many times, such as three servers. */
  count?: number;
  /** A map of its own. Pressing the card opens it. */
  inside?: MapInside;
  /** Column and row, counted from 0. Halves work too. When the map goes down, the two change places. Left out, it finds its own place. */
  at?: readonly [column: number, row: number];
}

export interface MapInside {
  /** The cards in it. */
  parts: readonly MapPart[];
  /** The roads between them. */
  links: readonly MapLink[];
  /** Parts that belong together. */
  groups?: readonly MapGroup[];
  /** A story of its own. */
  steps?: readonly MapStep[];
}

export interface MapLink {
  /** The id of the part it starts from. */
  from: string;
  /** The id of the part it goes to. */
  to: string;
  /** What goes along it, in a few words, such as “New order” or “HTTPS”. */
  text?: string;
  /** A dotted road, for what happens later or in the background. */
  later?: boolean;
}

export interface MapGroup {
  /** Parts call it by this. */
  id: string;
  /** The word on top of it. */
  name: string;
}

export interface MapStep {
  /** What happens, in a few words. */
  title: string;
  /** One or two sentences about it. */
  text?: ReactNode;
  /** The ids of the parts it goes through, in order. It can also go back along a road. */
  along: readonly string[];
  /** It goes wrong here: the road turns red and the ball bounces off. */
  fail?: boolean;
  /** The other way it can go: these steps come instead of this one and all after it. The reader chooses. */
  otherwise?: readonly MapStep[];
}

export interface SystemMapProps {
  /** What the map shows, such as “How an order travels”. */
  label: string;
  /** One or two sentences, before the first step. */
  children?: ReactNode;
  /** The cards. */
  parts: readonly MapPart[];
  /** The roads between them. */
  links: readonly MapLink[];
  /** Parts that belong together, on a ground of their own. */
  groups?: readonly MapGroup[];
  /** A story to play on the map, one step after the other. */
  steps?: readonly MapStep[];
  /** Where it goes to. `auto` goes to the right, and down where that is too wide, such as on a phone. */
  direction?: "auto" | "right" | "down";
  /** What the board is made of. */
  board?: "dots" | "plain";
  /** Who explains it. By default a chick. `null` for nobody. */
  guide?: ReactNode;
  /** Called with the number of the step, counted from 0, and -1 for the start. */
  onStep?: (step: number) => void;
  /** Every word it says, to translate it. */
  labels?: Partial<typeof defaultLabels>;
  /** A soft sound for each step. */
  sound?: boolean;
  className?: string;
}

/** Every step there is, also those that only come when something fails. */
const allSteps = (steps: readonly MapStep[]): MapStep[] => steps.flatMap((step) => [step, ...allSteps(step.otherwise ?? [])]);

/** The steps that are told, and where the reader can choose. `fails` are the places where the other way was taken. */
function runOf(steps: readonly MapStep[], fails: readonly number[]) {
  let run = [...steps];
  const forks = new Map<number, boolean>();
  for (let at = 0; at < run.length; at++) {
    const other = run[at]!.otherwise;
    if (!other?.length) continue;
    forks.set(at, fails.includes(at));
    if (fails.includes(at)) run = [...run.slice(0, at), ...other];
  }
  return { run, forks };
}

/** The same map both ways. Words on a road get room, with a place for the number of a step, so it stays the same whichever way is taken. */
function usePlans(parts: readonly MapPart[], links: readonly MapLink[], counts: string) {
  return useMemo(() => {
    const many = counts.split(" ").map(Number);
    const planOf = (direction: "right" | "down", most: number) => {
      const tags = links.map(({ text }, i) => {
        if (!text) return undefined;
        const { width, height } = roomFor(text, most);
        return { width: width + SIGN.x + Math.min(2, many[i] ?? 0) * SIGN.step, height: height + SIGN.y };
      });
      return planMap(parts, links, { tags, direction });
    };
    return { right: planOf("right", SIGN.most), down: planOf("down", SIGN.down) };
  }, [parts, links, counts]);
}

/** How a system is built, and what happens in it, as a board with cards and roads. */
export function SystemMap({ label, children, parts, links, groups, steps, direction = "auto", board: look = "dots", guide = <ChickColorIcon look="sticker" />, onStep, labels, sound = true, className }: SystemMapProps) {
  const words = { ...defaultLabels, ...labels };
  const play = useSound();
  const board = useBoard();
  // the cards that were opened, and where the story was in each map above
  const [trail, setTrail] = useState<readonly { id: string; step: number; fails: readonly number[] }[]>([]);
  const [fails, setFails] = useState<readonly number[]>([]);
  const [picked, setPicked] = useState<string>();
  const [tall, setTall] = useState<number>();
  const focusOn = useRef<string>(undefined);

  const levels: { name: string; text?: ReactNode; map: MapInside }[] = [{ name: label, text: children, map: { parts, links, groups, steps } }];
  for (const { id } of trail) {
    const part = levels.at(-1)!.map.parts.find((one) => one.id === id);
    if (part?.inside) levels.push({ name: part.name, text: part.text, map: part.inside });
  }
  const { name: title, text: intro, map } = levels.at(-1)!;
  const { run, forks } = runOf(map.steps ?? [], fails);
  const every = allSteps(map.steps ?? []);
  const story = useStory(run, { sound, onStep });
  const { step } = story;
  const now = picked === undefined ? run[step] : undefined;

  const counts = map.links.map((link) => Math.max(0, ...[run, every].map((list) => new Set(list.filter(({ along: [a, b] }) => a === link.from && b === link.to)).size))).join(" ");
  const plans = usePlans(map.parts, map.links, counts);
  const [tightRight, tightDown] = useTight(board.scroller, [plans.right.width, plans.down.width]);
  const goes = direction !== "auto" ? direction : tightRight && plans.down.width < plans.right.width ? "down" : "right";
  const plan = plans[goes];

  const nameOf = (part: string) => map.parts.find((one) => one.id === part)?.name ?? part;
  const roadOf = (a: string, b: string) => plan.roads.findIndex((road) => (road.from === a && road.to === b) || (road.from === b && road.to === a));
  /** The roads of a step, and which way it goes on each of them. */
  const waysOf = ({ along }: MapStep): Way[] => along.slice(1).flatMap((to, i) => {
    const road = roadOf(along[i]!, to);
    return road < 0 ? [] : [{ road, forth: plan.roads[road]!.from === along[i] }];
  });
  const target = picked ?? now?.along.at(-1);
  const lit = new Map<number, "on" | "fail">();
  if (picked === undefined) for (const one of run.slice(0, step + 1)) waysOf(one).forEach(({ road }, i, { length }) => lit.set(road, one.fail && i === length - 1 ? "fail" : "on"));
  else plan.roads.forEach((road, i) => (road.from === picked || road.to === picked) && lit.set(i, "on"));
  const downs = new Set(map.parts.filter((part) => part.status === "down").map((part) => part.id));

  const told2 = `${trail.map(({ id }) => id).join(" ")} ${fails.join(" ")}`;
  const land = useEffectEvent(() => {
    if (!now) return;
    board.reveal(now.along);
    return board.ride(waysOf(now), now.along.at(-1)!, now.fail);
  });
  useLayoutEffect(() => land(), [step, picked, told2]);

  /** Into a card, or back out to one of the maps above. */
  const enter = (id: string) => {
    if (!trail.length) setTall(board.scroller.current?.clientHeight);
    setTrail([...trail, { id, step, fails }]);
    story.setPlaying(false);
    story.setStep(-1);
    setFails([]);
    setPicked(undefined);
    focusOn.current = "[data-up]";
    if (sound) play("open");
  };
  const leave = (to: number) => {
    const { id, ...was } = trail[to]!;
    setTrail(trail.slice(0, to));
    story.setPlaying(false);
    story.setStep(was.step);
    setFails(was.fails);
    setPicked(undefined);
    focusOn.current = `[data-part="${CSS.escape(id)}"] button`;
    if (sound) play("close");
  };
  useEffect(() => {
    const place = board.scroller.current?.closest("section");
    if (focusOn.current) place?.querySelector<HTMLElement>(focusOn.current)?.focus({ preventScroll: true });
    focusOn.current = undefined;
  }, [trail, fails, board.scroller]);

  const choose = (fail: boolean) => {
    const next = [...fails.filter((at) => at < step), ...(fail ? [step] : [])];
    const { run: other } = runOf(map.steps ?? [], next);
    setFails(next);
    // each step has its own two buttons, so the focus goes to those of the step that is told now
    focusOn.current = `[data-way=${fail ? "fails" : "works"}]:not([aria-hidden="true"] *)`;
    story.go(step, other[step], step === other.length - 1);
  };
  const fork = forks.get(step);
  const answers = (
    <span role="group" className="flex flex-wrap gap-2.5">
      <Button size="sm" variant="quiet" icon={<CheckColorIcon />} sound={false} data-way="works" aria-pressed={fork === false} className={cn(fork === false && "picked")} onClick={() => fork && choose(false)}>{words.works}</Button>
      <Button size="sm" variant="quiet" icon={<CrossColorIcon />} sound={false} data-way="fails" aria-pressed={fork === true} className={cn(fork === true && "picked")} onClick={() => fork === false && choose(true)}>{words.fails}</Button>
    </span>
  );
  const forked = new Set(every.flatMap((one) => (one.otherwise?.length ? [one, one.otherwise[0]!] : [])));
  const pressableParts = map.parts.some((part) => part.text !== undefined || part.inside);
  const notes: BoardNote[] = [
    { key: "start", title, text: intro },
    ...every.map((one, i) => ({ key: `step ${i}`, title: one.title, text: one.text, n: Math.max(0, run.indexOf(one)), fail: one.fail, answers: forked.has(one) ? answers : undefined })),
    ...map.parts.flatMap(({ id, name, text }) => (text === undefined ? [] : { key: `part ${id}`, title: name, text })),
  ];
  const deep = parts.some((part) => part.inside);
  return (
    <BoardFrame
      name="system-map"
      label={title}
      scroller={board.scroller}
      canvas={board.canvas}
      look={look}
      size={plan}
      tight={goes === "right" ? tightRight : tightDown}
      first={map.parts[0]?.id}
      words={words}
      sound={sound}
      busy={run.length > 0 || pressableParts || trail.length > 0}
      depth={trail.length}
      tall={trail.length ? tall : undefined}
      guide={guide}
      notes={notes}
      shown={picked !== undefined ? `part ${picked}` : now ? `step ${every.indexOf(now)}` : "start"}
      live={now ? `${words.step(step + 1, run.length)}: ${now.title}${now.fail ? `. ${words.fails}` : ""}` : trail.length ? title : ""}
      className={className}
      top={deep && (
        <div className="flex min-h-13 flex-wrap items-center gap-x-1.5 border-b-3 border-panel-deep bg-panel-soft px-3 py-1 font-bold">
          {levels.map(({ name }, i) => i === levels.length - 1 ? <span key={i} lang={langOf(name)} aria-current={trail.length ? "true" : undefined} className="px-2 py-1.5">{name}</span> : (
            <span key={i} className="flex items-center gap-1.5">
              <button type="button" data-up={i === levels.length - 2 ? "" : undefined} lang={langOf(name)} onClick={() => leave(i)} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-3 text-accent underline decoration-2 underline-offset-4 select-none [--ring-offset:-2px] hover:decoration-4 focus-visible:focus-ring [&>svg]:size-5">
                {i === levels.length - 2 && <ArrowLeftIcon />}
                {name}
              </button>
              <ChevronRightIcon className="size-5 text-ink-soft" />
            </span>
          ))}
        </div>
      )}
      legend={map.links.some((link) => link.later) && <DottedLegend>{words.later}</DottedLegend>}
      keys={run.length > 0 && <StoryKeys story={story} total={run.length} words={words} before={() => setPicked(undefined)} />}
    >
      {plan.groups.map(({ id, ...box }) => <BoardGround key={id} {...box} />)}
      <RoadLayer width={plan.width} height={plan.height} parcel={board.parcel}>
        <Roads roads={plan.roads} look={(road, i) => ({ lit: lit.get(i), dotted: road.links.every((link) => map.links[link]?.later), broken: downs.has(road.to) || downs.has(road.from) })} />
      </RoadLayer>
      {plan.groups.map(({ id, x, y, width }) => <GroundName key={id} x={goes === "down" ? x + 14 : x + width / 2} y={y} center={goes !== "down"}>{map.groups?.find((one) => one.id === id)?.name ?? id}</GroundName>)}
      <ul>
        {map.parts.map((part) => {
          const next = map.links.filter((link) => link.from === part.id && link.to !== part.id && plan.cards.has(link.to)).map((link) => (link.text ? `${nameOf(link.to)} (${link.text})` : nameOf(link.to)));
          const group = part.group && (map.groups?.find((one) => one.id === part.group)?.name ?? part.group);
          return (
            <BoardCard
              key={part.id}
              id={part.id}
              name={part.name}
              kind={part.kind}
              icon={part.icon}
              at={plan.cards.get(part.id)!}
              chosen={target === part.id}
              faded={part.status === "down"}
              badge={part.status && { text: words[part.status], color: part.status === "down" ? "bg-stop text-on-tone" : "bg-coin text-on-tone" }}
              count={part.count}
              countLabel={part.count && part.count > 1 ? words.copies(part.count) : undefined}
              door={part.inside && words.inside}
              more={[group, next.length > 0 && words.goesTo(next.join(", "))].filter(Boolean).join(". ")}
              pressed={part.inside ? undefined : picked === part.id}
              onPress={part.inside ? () => enter(part.id) : part.text === undefined ? undefined : () => {
                story.setPlaying(false);
                setPicked(picked === part.id ? undefined : part.id);
                if (sound) play(picked === part.id ? "off" : "pick");
              }}
            />
          );
        })}
      </ul>
      {plan.roads.map((road, i) => {
        const starts = run.flatMap((one, n) => (waysOf(one)[0]?.road === i ? [{ n, forth: waysOf(one)[0]!.forth }] : []));
        const signs: RoadSign[] = road.links.flatMap((link) => {
          const { text, from } = map.links[link]!;
          // two words for the same way: the numbers go to the first one
          const first = road.links.find((other) => map.links[other]!.from === from && map.links[other]!.text) === link;
          return text ? [{ key: link, text, steps: first ? starts.filter(({ forth }) => forth === (from === road.from)).map(({ n }) => stepOf(n)) : [] }] : [];
        });
        const told = new Set(signs.flatMap((sign) => sign.steps!.map(({ n }) => n)));
        const left = starts.filter(({ n }) => !told.has(n));
        return <RoadSigns key={`${road.from} ${road.to}`} most={goes === "down" ? SIGN.down : SIGN.most} at={road.spot} signs={[...signs, ...left.map(({ n }) => ({ key: `n${n}`, steps: [stepOf(n)] }))]} />;
      })}
    </BoardFrame>
  );

  function stepOf(n: number): NonNullable<RoadSign["steps"]>[number] {
    return {
      n,
      label: `${words.step(n + 1, run.length)}: ${run[n]!.title}`,
      state: picked !== undefined || n > step ? undefined : n === step ? "now" : "done",
      fail: run[n]!.fail,
      onPress: () => {
        setPicked(undefined);
        story.stop(n);
      },
    };
  }
}
