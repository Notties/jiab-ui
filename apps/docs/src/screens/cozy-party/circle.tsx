"use client";
import { cn, langOf, prefersReducedMotion, useSound } from "@jiab-ui/react";
import { CampfireColorIcon, PopcornColorIcon, PotColorIcon } from "@jiab-ui/react/icons";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Art } from "@/components/art";
import { seededRandom } from "@/party/rules";
import type { Guest, Middle } from "./night";

/** Eight seats around the fire, in percent. You sit in front, a little to the left. Nobody hides the fire or a name. */
const seats = [[35, 87], [12, 73], [11, 42], [35, 27], [65, 27], [89, 42], [88, 73], [65, 87]].map(([x, y]) => ({ x: x!, y: y! }));

const bounce: Keyframe[] = [{ scale: "1 1" }, { scale: "1.12 0.84", offset: 0.25 }, { scale: "0.94 1.1", translate: "0 -14%", offset: 0.6 }, { scale: "1 1" }];

export interface CircleProps {
  people: readonly Guest[];
  middle: Middle;
  /** Starts the popcorn: it hops over some heads and lands on one of them. */
  search?: { among: readonly string[]; found: string } | null;
  /** Another number for every search. */
  searchKey?: string;
  onFound?: () => void;
  /** Who stands in the light. */
  lit?: readonly (string | undefined)[];
  /** Goes up by one for every cheer of yours. */
  cheers?: number;
  className?: string;
}

/** Everybody around the fire, under the stars. */
export function Circle({ people, middle, search, searchKey, onFound, lit = [], cheers = 0, className }: CircleProps) {
  const play = useSound();
  const [at, setAt] = useState<string | null>(null);
  const animals = useRef(new Map<string, HTMLElement>());
  const popcorn = useRef<HTMLSpanElement>(null);
  const jump = (id: string) => !prefersReducedMotion() && animals.current.get(id)?.animate(bounce, { duration: 420, easing: "ease-out" });

  const look = useEffectEvent((id: string, last: boolean, i: number, time: number) => {
    setAt(id);
    if (last) play("tada");
    else play("tick", i % 8);
    jump(id);
    if (!prefersReducedMotion()) popcorn.current?.animate([{ translate: "0 0" }, { translate: `0 ${last ? "-260%" : "-120%"}`, easing: "ease-in", offset: 0.5 }, { translate: "0 0", scale: "1.2 0.8", offset: 0.9 }, { translate: "0 0" }], { duration: time, easing: "ease-out" });
  });
  const found = useEffectEvent(() => onFound?.());

  useEffect(() => {
    if (!search) return;
    const { among, found: goal } = search;
    const random = seededRandom(among.length * 31 + goal.length);
    const path: string[] = [];
    if (among.length > 1 && !prefersReducedMotion())
      for (let i = 0; i < 8; i++) {
        // never twice on the same head in a row
        const others = among.filter((id) => id !== path.at(-1) && !(i === 7 && id === goal));
        path.push((others.length ? others : among)[Math.floor(random() * (others.length || among.length))]!);
      }
    path.push(goal);
    let clock: ReturnType<typeof setTimeout>;
    const step = (i: number) => {
      if (i === path.length) return void found();
      // quick at first, and slower when it gets exciting
      const last = i === path.length - 1;
      const time = last ? 520 : 190 + i * i * 5;
      look(path[i]!, last, i, time);
      clock = setTimeout(() => step(i + 1), last ? 1000 : time);
    };
    clock = setTimeout(() => step(0), 500);
    return () => clearTimeout(clock);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one search has one key
  }, [searchKey]);

  const cheer = useEffectEvent(() => jump("me"));
  useEffect(() => {
    if (cheers) cheer();
  }, [cheers]);

  const seat = seats[people.findIndex((p) => p.id === at)];
  const light = lit.filter((id) => id !== undefined);
  const flying = Boolean(search) && seat;
  return (
    <div className={cn("relative mx-auto aspect-[1/1.02] w-full max-w-110 flex-none [@media(max-height:700px)]:max-w-70", className)}>
      {/* the ground, and the light of the fire on it */}
      <span aria-hidden="true" className="absolute inset-x-[-6%] top-[34%] bottom-[-3%] rounded-[50%] bg-[color-mix(in_oklab,var(--jiab-night-2),var(--jiab-main)_16%)]" />
      <span aria-hidden="true" className="absolute inset-x-[8%] top-[38%] bottom-[8%] rounded-[50%] bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--jiab-coin),transparent_35%),transparent)] moving:animate-pulse" />
      <span aria-hidden="true" className="absolute top-[58%] left-1/2 z-70 w-[27%] -translate-1/2 [&>svg]:size-full">{middle === "fire" ? <CampfireColorIcon /> : <PotColorIcon />}</span>
      <ul aria-label="Around the fire">
        {people.map((person, i) => {
          const { x, y } = seats[i]!;
          const on = light.includes(person.id) || (flying && at === person.id);
          return (
            <li key={person.id} className="absolute grid w-[25%] -translate-x-1/2 -translate-y-[62%] justify-items-center moving:animate-pop" style={{ left: `${x}%`, top: `${y}%`, zIndex: Math.round(y) }}>
              <span
                ref={(node) => {
                  if (node) animals.current.set(person.id, node);
                  return () => void animals.current.delete(person.id);
                }}
                className={cn("relative grid w-full origin-bottom justify-items-center moving:gentle", light.length > 0 && !on && "opacity-60")}
              >
                {on && <span aria-hidden="true" className="absolute bottom-0 h-[34%] w-full rounded-[50%] bg-coin/70 blur-[3px]" />}
                <Art name={person.animal} eager className="relative" />
              </span>
              <b lang={langOf(person.name)} className={cn("-mt-0.5 rounded-full px-2 text-note leading-normal font-semibold whitespace-nowrap", person.id === "me" ? "bg-white text-dark" : "bg-night-1/70 text-white")}>{person.name}</b>
            </li>
          );
        })}
      </ul>
      {flying && (
        <span aria-hidden="true" className="absolute z-90 w-[13%] -translate-x-1/2 -translate-y-full moving:transition-[left,top] moving:duration-200 moving:ease-out" style={{ left: `${seat.x}%`, top: `${seat.y - 16}%` }}>
          <span ref={popcorn} className="block origin-bottom [&>svg]:size-full"><PopcornColorIcon /></span>
        </span>
      )}
    </div>
  );
}
