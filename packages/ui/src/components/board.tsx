"use client";
import { useEffect, useEffectEvent, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode, type Ref } from "react";
import { ArrowLeftColorIcon, ArrowRightColorIcon, PauseColorIcon, PlayColorIcon } from "../color-icons";
import { ExpandIcon, SearchIcon } from "../icons";
import { cn } from "../lib/cn";
import { langOf } from "../lib/lang";
import { CARD, type Road, type Size } from "../lib/map";
import { prefersReducedMotion } from "../lib/motion";
import { useSound } from "../lib/sound";
import { jump, swell, useJump, type Move } from "../lib/use-jump";
import { roomFor, roomInDiamond } from "../lib/words";
import { Button } from "./button";
import { IconButton } from "./icon-button";
import { pressable } from "./tone";

/* What all diagrams are made of: the board with dots, cards, roads with words on them, and somebody who explains it. */

export const boardLabels = {
  whole: "See it all",
  closer: "Come closer",
  full: "Full screen",
};
export const storyLabels = {
  play: "Play",
  pause: "Pause",
  back: "One step back",
  next: "Next step",
  step: (n: number, total: number) => `Step ${n} of ${total}`,
};

/** The smallest and the largest letters on the board, in rem. */
const SMALL = 0.9375;
const LARGE = 1.0625;

export const em = (n: number) => `${Math.round((n / 16) * 1000) / 1000}em`;
/** Something on the board, by the middle of it. */
export const placed = ([x, y]: readonly [number, number], { width, height }: Size): CSSProperties => ({ left: em(x - width / 2), top: em(y - height / 2), width: em(width), height: em(height) });

export interface Way {
  road: number;
  /** From its start to its end, or back. */
  forth: boolean;
}

/** The board itself: what is seen of it, and something that travels along its roads. */
export function useBoard() {
  const scroller = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const parcel = useRef<SVGGElement>(null);

  /** Brings cards into view when the board is wider than the screen, or only the last one when there is no room for all. The page itself stays where it is. */
  const reveal = (ids: readonly string[]) => {
    const view = scroller.current;
    const boxes = ids.flatMap((part) => canvas.current?.querySelector(`[data-part="${CSS.escape(part)}"]`)?.getBoundingClientRect() ?? []);
    if (!view || !boxes.length || view.scrollWidth <= view.clientWidth) return;
    const outer = view.getBoundingClientRect();
    const [left, right] = [Math.min(...boxes.map((box) => box.left)), Math.max(...boxes.map((box) => box.right))];
    // a little may be cut off on both sides
    const middle = right - left < outer.width + 48 ? (left + right) / 2 : boxes.at(-1)!.left + boxes.at(-1)!.width / 2;
    view.scrollBy({ left: middle - outer.left - outer.width / 2, behavior: prefersReducedMotion() ? "instant" : "smooth" });
  };

  /** A ball rolls along the roads, and the picture it reaches swells. When it fails, it bounces off. */
  const ride = (ways: readonly Way[], to: string, fail = false) => {
    const dot = parcel.current;
    const roads = ways.flatMap(({ road, forth }) => {
      const path = canvas.current?.querySelector<SVGPathElement>(`[data-road="${road}"]`);
      return path ? [{ path, forth, long: path.getTotalLength() }] : [];
    });
    const card = canvas.current?.querySelector(`[data-part="${CSS.escape(to)}"] [data-picture]`) ?? null;
    if (!dot || !roads.length || prefersReducedMotion()) return;
    dot.toggleAttribute("data-fail", fail);
    // between two roads it goes on behind the card
    const whole = roads.reduce((sum, { long }) => sum + long, 0) + (roads.length - 1) * CARD.width;
    const time = Math.min(1500, 380 + whole * 2.4) * (fail ? 1.35 : 1);
    let frame = 0;
    let start: number | undefined;
    const move = (at: number) => {
      start ??= at;
      const t = Math.min(1, (at - start) / time);
      const there = fail ? Math.min(1, t / 0.65) : t;
      const back = fail ? Math.max(0, (t - 0.65) / 0.35) : 0;
      let left = (there < 0.5 ? 2 * there * there : 1 - (1 - there) ** 2 * 2) * whole - (1 - (1 - back) ** 2) * Math.min(56, roads.at(-1)!.long * 0.6);
      const here = roads.find(({ long }) => {
        if (left <= long) return true;
        left -= long + CARD.width;
        return left < 0;
      }) ?? roads.at(-1)!;
      const along = Math.max(0, left < 0 ? here.long : left);
      const spot = here.path.getPointAtLength(here.forth ? along : here.long - along);
      dot.setAttribute("transform", `translate(${spot.x} ${spot.y - Math.sin(back * Math.PI) * 14})`);
      dot.style.opacity = t < 1 ? String(back > 0.7 ? (1 - back) / 0.3 : 1) : "0";
      if (t < 1) frame = requestAnimationFrame(move);
      else if (!fail) jump(card, swell(1, 0, dot as unknown as HTMLElement));
    };
    frame = requestAnimationFrame(move);
    return () => {
      cancelAnimationFrame(frame);
      dot.style.opacity = "0";
    };
  };
  return { scroller, canvas, parcel, reveal, ride };
}
export type Board = ReturnType<typeof useBoard>;

/** Which of these widths do not fit, each in sixteenths of an em. */
export function useTight(scroller: Board["scroller"], widths: readonly number[]): readonly boolean[] {
  const [tight, setTight] = useState("");
  const wanted = widths.join(" ");
  useLayoutEffect(() => {
    const view = scroller.current;
    if (!view) return;
    const measure = () => {
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
      setTight(wanted.split(" ").map((width) => (view.clientWidth < (Number(width) / 16) * SMALL * rem - 1 ? "1" : "0")).join(""));
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(view);
    return () => watch.disconnect();
  }, [scroller, wanted]);
  return widths.map((_, i) => tight[i] === "1");
}

export interface Tale {
  title: string;
  text?: ReactNode;
  fail?: boolean;
}
/** Long words need more time. */
const readTime = ({ title, text }: Tale) => 2200 + (title.length + (typeof text === "string" ? text.length : 60)) * 42;

/** One step after the other, by hand or by itself. -1 is before the first one. */
export function useStory(steps: readonly Tale[], { sound, onStep }: { sound: boolean; onStep?: (step: number) => void }) {
  const play = useSound();
  const [step, setStep] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const go = (to: number, tale: Tale | undefined = steps[to], last = to === steps.length - 1) => {
    setStep(to);
    onStep?.(to);
    if (sound) play(to < 0 ? "fold" : tale?.fail ? "no" : last ? "done" : "step", Math.max(0, to));
  };
  const goOn = useEffectEvent(() => {
    // nobody reads it while the page is in the background
    if (document.hidden) return false;
    if (step < steps.length - 1) go(step + 1);
    else setPlaying(false);
    return true;
  });
  const wait = playing && steps[step] ? readTime(steps[step]) : 0;
  useEffect(() => {
    if (!wait) return;
    let clock = window.setTimeout(function next() {
      if (!goOn()) clock = window.setTimeout(next, 800);
    }, wait);
    return () => clearTimeout(clock);
  }, [wait, step]);
  return {
    step,
    setStep,
    playing,
    setPlaying,
    go,
    /** By hand, so it no longer goes on by itself. */
    stop: (to: number) => {
      setPlaying(false);
      go(to);
    },
    toggle: () => {
      setPlaying(!playing);
      // from the start again when it was over, and on with the next one when it was in the middle
      if (!playing) go(step >= steps.length - 1 ? 0 : step + 1);
      else if (sound) play("off");
    },
  };
}

export function StoryKeys({ story, total, words, before }: { story: ReturnType<typeof useStory>; total: number; words: typeof storyLabels; before?: () => void }) {
  const press = (act: () => void) => () => {
    before?.();
    act();
  };
  return (
    <>
      <IconButton size="sm" label={words.back} icon={<ArrowLeftColorIcon />} sound={false} disabled={story.step < 0} focusableWhenDisabled onClick={press(() => story.stop(story.step - 1))} />
      <IconButton size="md" label={story.playing ? words.pause : words.play} icon={story.playing ? <PauseColorIcon /> : <PlayColorIcon />} sound={false} onClick={press(story.toggle)} />
      <IconButton size="sm" label={words.next} icon={<ArrowRightColorIcon />} sound={false} disabled={story.step >= total - 1} focusableWhenDisabled onClick={press(() => story.stop(story.step + 1))} />
    </>
  );
}

export interface BoardNote {
  key: string;
  title: string;
  text?: ReactNode;
  n?: number;
  fail?: boolean;
  /** Something to press below the words. */
  answers?: ReactNode;
}

export interface BoardFrameProps {
  /** For styles and tests. */
  name: string;
  label: string;
  /** From `useBoard`. */
  scroller: Board["scroller"];
  canvas: Board["canvas"];
  look: "dots" | "plain";
  /** How large the board is, in sixteenths of an em. Left out, it is as wide as its place. */
  size?: Size;
  tight?: boolean;
  /** The card to begin with, when not all of it can be seen. */
  first?: string;
  words: typeof boardLabels;
  sound: boolean;
  /** There is something to press on the board. */
  busy: boolean;
  /** Above the board. */
  top?: ReactNode;
  /** The least height of the board, in pixels. */
  tall?: number;
  /** Changes when the board shows something else. It zooms in when it gets larger. */
  depth?: number;
  legend?: ReactNode;
  guide?: ReactNode;
  notes: readonly BoardNote[];
  shown: string;
  /** Read aloud when it changes. */
  live?: string;
  keys?: ReactNode;
  className?: string;
  children: ReactNode;
}

const zoom: Move<number> = (now, before) => [{ scale: now > before ? 0.82 : 1.16, opacity: 0 }, { opacity: 1, offset: 0.6 }, { scale: 1 }];

export function BoardFrame({ name, label, scroller, canvas, look, size, tight = false, first, words, sound, busy, top, tall, depth = 0, legend, guide, notes, shown, live, keys, className, children }: BoardFrameProps) {
  const id = useId();
  // on a small screen: all of it, or large enough to read
  const [whole, setWhole] = useState(false);
  const [full, setFull] = useState(false);
  const section = useRef<HTMLElement>(null);
  const face = useJump<HTMLSpanElement, string>(shown, swell);
  const ground = useJump<HTMLDivElement, number>(depth, zoom, 380);

  // over the whole window, on top of everything. It is the same element, so the step and the picked card stay
  useLayoutEffect(() => {
    const node = section.current;
    if (!full || !node) return;
    node.popover = "manual";
    node.showPopover();
    const { overflow } = document.documentElement.style;
    document.documentElement.style.overflow = "hidden";
    node.querySelector<HTMLElement>("[data-full]")?.focus();
    return () => {
      document.documentElement.style.overflow = overflow;
      if (node.isConnected) node.hidePopover();
      node.popover = null;
    };
  }, [full]);
  const wide = size?.width;
  useLayoutEffect(() => {
    const view = scroller.current;
    const card = first !== undefined && tight && view?.querySelector(`[data-part="${CSS.escape(first)}"]`)?.getBoundingClientRect();
    if (!view || !card) return;
    const box = view.getBoundingClientRect();
    view.scrollBy({ left: card.left + card.width / 2 - box.left - box.width / 2, behavior: "instant" });
  }, [scroller, tight, first, wide]);
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (!full) return;
    if (event.key === "Escape") {
      event.stopPropagation();
      setFull(false);
    }
    if (event.key !== "Tab") return;
    // what is behind it cannot be seen, so the focus goes around in here
    const stops = [...event.currentTarget.querySelectorAll<HTMLElement>("button, a[href], [tabindex='0']")].filter((node) => node.checkVisibility({ visibilityProperty: true }));
    const [from, to] = event.shiftKey ? [stops[0], stops.at(-1)] : [stops.at(-1), stops[0]];
    if (document.activeElement !== from) return;
    event.preventDefault();
    to?.focus();
  };
  const talks = busy || notes.some((note) => note.text);
  const letters = size && {
    fontSize: `clamp(${whole ? 0 : SMALL}rem, ${full ? `min(calc((100cqw - 6px) / ${size.width / 16}), calc((100dvh - 17rem) / ${size.height / 16}))` : `calc((100cqw - 6px) / ${size.width / 16})`}, ${full ? 1.5 : LARGE}rem)`,
  };
  return (
    <section ref={section} data-jiab={name} role={full ? "dialog" : undefined} aria-modal={full || undefined} onKeyDown={onKeyDown} aria-labelledby={talks ? id : undefined} aria-label={talks ? undefined : label} className={cn("@container w-full text-ink", className, full && "surface-panel fixed inset-0 m-0 grid h-dvh auto-rows-max max-h-none w-screen max-w-none [align-content:safe_center] overflow-y-auto overscroll-contain border-0 p-4 sm:px-8")}>
      <div className="surface-paper raised overflow-hidden rounded-[1.75rem]">
        {top}
        <div
          ref={scroller}
          role="group"
          aria-label={label}
          // with nothing to press on it, the board itself takes the arrow keys
          tabIndex={busy ? undefined : 0}
          className={cn("overflow-x-auto overscroll-x-contain [--ring-offset:-6px] focus-visible:focus-ring", top ? "rounded-b-[1.5625rem]" : "rounded-[1.5625rem]")}
          style={letters}
        >
          <div
            className={cn("grid content-center", size ? "w-max min-w-full justify-center" : "w-full", look === "dots" && "[--dot:var(--jiab-panel-deep)] night:[--dot:color-mix(in_oklab,var(--jiab-paper),var(--jiab-ink)_24%)] bg-[radial-gradient(circle,var(--dot)_0.125em,#0000_0.17em)] bg-size-[1.5em_1.5em] bg-position-[50%_0] contrast-more:bg-none forced-colors:bg-none")}
            style={tall ? { minHeight: tall } : undefined}
          >
            <div ref={ground}>
              <div ref={canvas} className="relative" style={size && { width: em(size.width), height: em(size.height) }}>{children}</div>
            </div>
          </div>
        </div>
      </div>
      {(legend || size) && (
        <div className="mt-3 flex flex-wrap items-center justify-end gap-x-3 gap-y-2 px-1">
          {legend && <div className="mr-auto flex flex-wrap gap-x-4 gap-y-1 px-1 text-note text-ink-soft">{legend}</div>}
          {size && (
            <span className="flex items-center gap-3">
              {tight && <Button size="sm" variant="quiet" sound={sound && (whole ? "unfold" : "fold")} onClick={() => setWhole(!whole)}>{whole ? words.closer : words.whole}</Button>}
              <IconButton size="sm" data-full="" label={words.full} icon={<ExpandIcon />} pressed={full} sound={sound && (full ? "close" : "open")} onClick={() => setFull(!full)} />
            </span>
          )}
        </div>
      )}
      {talks && (
        <div className="surface-panel raised relative mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[1.625rem] p-3.5 @lg:flex-nowrap">
          {guide && <span ref={face} aria-hidden="true" className="block size-16 flex-none self-start @lg:size-18 @lg:self-center [&>*]:size-full [&>*]:object-contain">{guide}</span>}
          {/* every note has its place already, so nothing jumps when a longer one comes */}
          <div className="grid min-w-0 flex-1">
            {notes.map(({ key, ...note }, i) => (
              <div key={key} id={i === 0 ? id : undefined} aria-hidden={key === shown ? undefined : true} className={cn("col-start-1 row-start-1 self-center", key !== shown && "invisible")}>
                <Note {...note} on={key === shown} />
              </div>
            ))}
          </div>
          <p aria-live="polite" className="sr-only">{live}</p>
          {keys && <div className="flex w-full flex-none items-center justify-center gap-2.5 pb-1 @lg:w-auto @lg:pr-1">{keys}</div>}
        </div>
      )}
    </section>
  );
}

const appear: Move<boolean> = (on) => on && [{ opacity: 0 }, { opacity: 1 }];

function Note({ title, text, n, fail, answers, on }: Omit<BoardNote, "key"> & { on: boolean }) {
  const words = useJump<HTMLDivElement, boolean>(on, appear, 260);
  return (
    <div ref={words}>
      <b lang={langOf(title)} className="flex items-center gap-2 text-lead leading-snug">
        {n !== undefined && <span aria-hidden="true" className={cn("grid size-7 flex-none place-items-center rounded-full text-note leading-none tabular-nums", fail ? "bg-stop text-on-tone" : "bg-main text-on-main")}>{n + 1}</span>}
        {title}
      </b>
      {text && <div lang={langOf(text)} className="mt-0.5 text-body text-pretty text-ink-soft">{text}</div>}
      {answers && <div className="mt-2.5 mb-1.5 flex flex-wrap gap-2.5">{answers}</div>}
    </div>
  );
}

/** A dotted line, for what happens later. */
export function DottedLegend({ children }: { children: string }) {
  return (
    <p className="flex items-center gap-2.5">
      <svg aria-hidden="true" viewBox="0 0 48 14" className="h-3.5 w-12 flex-none" strokeLinecap="round"><path d="M7 7H41" className="stroke-dark" strokeWidth="13" /><path d="M7 7H41" className="stroke-edge" strokeWidth="5" strokeDasharray="0.1 11" /></svg>
      <span lang={langOf(children)}>{children}</span>
    </p>
  );
}

/** The layer with the roads, and the ball that rolls on them. */
export function RoadLayer({ width, height, parcel, children }: Size & { parcel?: Ref<SVGGElement>; children: ReactNode }) {
  return (
    <svg aria-hidden="true" viewBox={`0 0 ${width} ${height}`} className="pointer-events-none absolute inset-0 size-full" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {children}
      <g ref={parcel} className="group/ball" style={{ opacity: 0 }}>
        <circle r="11" className="fill-main stroke-dark group-data-fail/ball:fill-stop" strokeWidth="4" />
        <path d="M-5 -3A6 6 0 0 1 0 -6" stroke="#fff" strokeWidth="3" />
      </g>
    </svg>
  );
}

export interface RoadLook {
  /** It has been here, or something went wrong here. */
  lit?: "on" | "fail";
  dotted?: boolean;
  broken?: boolean;
}

/** Roads from one card belong together, and where two of them cross, one lies on top like a bridge. The lit ones are always on top. */
export function Roads({ roads, look }: { roads: readonly Road[]; look: (road: Road, i: number) => RoadLook }) {
  const all = roads.map((road, i) => ({ road, i, ...look(road, i) }));
  const starts = [...new Set(roads.map((road) => road.from))].sort((a, b) => Number(all.some((one) => one.lit && one.road.from === a)) - Number(all.some((one) => one.lit && one.road.from === b)));
  const heads = ({ heads: list }: Road, draw: ReactNode) => list.map(({ x, y, turn }) => <g key={turn} transform={`translate(${x} ${y}) rotate(${turn})`}>{draw}</g>);
  return starts.map((start) => {
    const mine = all.filter(({ road }) => road.from === start).sort((a, b) => Number(Boolean(a.lit)) - Number(Boolean(b.lit)) || Number(b.broken ?? false) - Number(a.broken ?? false));
    return (
      <g key={start}>
        {mine.map(({ road, i }) => (
          <g key={i} className="stroke-dark">
            <path data-road={i} d={road.path} strokeWidth="13" />
            {heads(road, <path d="M-13 -10L-3 0L-13 10Z" className="fill-dark" strokeWidth="10" />)}
          </g>
        ))}
        {mine.map(({ road, i, lit, dotted, broken }) => {
          const color = lit === "on" ? "fill-coin stroke-coin" : lit === "fail" || broken ? "fill-stop stroke-stop" : "fill-edge stroke-edge";
          return (
            <g key={i} className={cn("moving:transition-colors moving:duration-200", color)}>
              <path d={road.path} strokeWidth="6" className="fill-none" strokeDasharray={dotted ? "0.1 11.5" : undefined} />
              {heads(road, <path d="M-13 -10L-3 0L-13 10Z" strokeWidth="3" />)}
            </g>
          );
        })}
      </g>
    );
  });
}

export interface RoadSign {
  key: string | number;
  text?: string;
  /** The steps that begin here. */
  steps?: readonly { n: number; label: string; state?: "now" | "done"; fail?: boolean; onPress: () => void }[];
  /** A way that is open now, and can be pressed. */
  onPress?: () => void;
  tone?: "fail" | "now";
}

/** How wide the words on a road may get, also on one that goes down, and the room around them. */
export const SIGN = { most: 112, down: 150, x: 22, y: 12, step: 29 };

/** The words and numbers on a road. */
export function RoadSigns({ at, signs, most = SIGN.most }: { at: { x: number; y: number; upright: boolean }; signs: readonly RoadSign[]; most?: number }) {
  if (!signs.length) return null;
  const words = signs.some((sign) => sign.text);
  // numbers alone sit next to each other where the road goes up and down
  const across = !words && at.upright;
  return (
    <span className={cn("absolute z-1 flex w-max -translate-1/2 items-center", across ? "gap-[0.2em]" : "flex-col gap-[0.875em]")} style={{ left: em(at.x), top: em(at.y) }}>
      {signs.map(({ key, text, steps = [], onPress, tone }) => {
        const numbers = steps.map(({ n, label, state, fail, onPress: go }) => (
          <button
            key={n}
            type="button"
            aria-label={label}
            aria-current={state === "now" ? "step" : undefined}
            onClick={go}
            className={cn(
              "relative grid flex-none cursor-pointer place-items-center rounded-full leading-none font-bold tabular-nums select-none after:absolute after:-inset-2 after:rounded-full focus-visible:focus-ring moving:gentle hover:scale-110 active:scale-95",
              text ? "size-[1.5em]" : "size-[2em] border-3 border-edge ring-2 ring-dark",
              state === "now" ? (fail ? "bg-stop text-on-tone" : "bg-main text-on-main") : state === "done" ? "bg-coin text-on-tone" : text ? "bg-panel-deep text-ink" : "bg-paper text-ink",
            )}
          >
            {n + 1}
          </button>
        ));
        if (!text) return numbers;
        const look = cn("flex items-center gap-[0.35em] rounded-[1.05em] border-3 border-edge px-[0.45em] py-[0.1em] text-center leading-[1.25] font-bold ring-2 ring-dark", tone === "fail" ? "bg-stop text-on-tone" : "bg-paper text-ink");
        const room = roomFor(text, most);
        const inside = <span lang={langOf(text)} className={room.height > 20 ? "text-balance" : "whitespace-nowrap"} style={room.height > 20 ? { maxWidth: em(room.width + 4) } : undefined}>{text}</span>;
        return onPress ? (
          <button key={key} type="button" onClick={onPress} className={cn(look, "relative cursor-pointer select-none after:absolute after:-inset-2 focus-visible:focus-ring moving:gentle hover:scale-105 active:scale-95", tone !== "fail" && "bg-coin text-on-tone")}>{inside}</button>
        ) : (
          <span key={key} className={look}>{numbers}{inside}</span>
        );
      })}
    </span>
  );
}

export interface BoardCardProps {
  id: string;
  name: string;
  kind?: string;
  icon?: ReactNode;
  at: readonly [number, number];
  size?: Size;
  chosen?: boolean;
  /** What a screen reader hears after the card. */
  more?: string;
  /** A small word on its corner. */
  badge?: { text: string; color: string };
  /** The same thing this many times. */
  count?: number;
  countLabel?: string;
  /** There is more in it to look at. */
  door?: string;
  faded?: boolean;
  /** A small card has its picture beside the name. A question stands on its point. */
  shape?: "card" | "row" | "question";
  pressed?: boolean;
  onPress?: () => void;
  className?: string;
}

/** A square on its point, with round corners. The roads begin and end at its four corners. */
function diamond({ width, height }: Size) {
  // a round corner lies a little further in, so the lines meet outside of the card
  const corners = [[width / 2, -2], [width + 2, height / 2], [width / 2, height + 2], [-2, height / 2]] as const;
  const near = (a: readonly [number, number], b: readonly [number, number]) => `${a[0] + (b[0] - a[0]) * 0.13} ${a[1] + (b[1] - a[1]) * 0.13}`;
  return `${corners.map((corner, i) => `${i ? "L" : "M"}${near(corner, corners[(i + 3) % 4]!)}Q${corner.join(" ")} ${near(corner, corners[(i + 1) % 4]!)}`).join("")}Z`;
}

/** A card on the board, with a picture and a name. */
export function BoardCard({ id, name, kind, icon, at, size = CARD, chosen = false, more, badge, count = 1, countLabel, door, faded, shape = "card", pressed, onPress, className }: BoardCardProps) {
  const asks = shape === "question";
  const beside = shape !== "card";
  const look = asks ? "relative grid size-full place-items-center text-center" : cn("relative flex size-full items-center justify-center text-center", beside ? "gap-[0.4em] rounded-[1.4em] px-[0.6em]" : "flex-col rounded-[1.6em] px-[0.3em]", className, chosen ? "picked bg-yours text-ink forced-colors:border-[0.4em] forced-colors:border-[Highlight]" : cn("key", !className?.includes("bg-") && "bg-panel"));
  const note = (text: string) => <span className="sr-only">, {text}</span>;
  const inside = (
    <>
      {asks && (
        <svg aria-hidden="true" viewBox={`0 0 ${size.width} ${size.height}`} className="absolute inset-0 -z-1 size-full overflow-visible" strokeLinejoin="round">
          {[4, 0.5, 0].map((down) => <path key={down} transform={`translate(0 ${down})`} d={diamond(size)} strokeWidth={down ? 9 : 6} className={down ? (chosen ? "fill-(--jiab-main-lip) stroke-(--jiab-main-lip)" : "fill-(--jiab-lip) stroke-(--jiab-lip)") : cn("forced-colors:fill-[Canvas]", chosen ? "fill-yours stroke-main forced-colors:stroke-[Highlight]" : "fill-coin stroke-edge forced-colors:stroke-[CanvasText]")} />)}
        </svg>
      )}
      {icon && !asks && <span data-picture="" aria-hidden="true" className={cn("block flex-none [&>*]:size-full", beside ? "size-[2.5em]" : "mb-[0.15em] size-[3.9em]", faded && "opacity-60 grayscale")}>{icon}</span>}
      <b lang={langOf(name)} className={cn("block max-w-full text-[1.0625em] leading-[1.2] text-balance wrap-anywhere", asks && !chosen && "text-on-tone")} style={asks ? { maxWidth: em((roomInDiamond(name, size.width) ?? size.width * 0.6) / 1.0625 + 4) } : undefined}>{name}</b>
      {kind && <span className="sr-only">, </span>}
      {kind && <span lang={langOf(kind)} className="block max-w-full truncate leading-snug text-ink-soft">{kind}</span>}
      {countLabel && note(countLabel)}
      {badge && note(badge.text)}
      {door && note(door)}
      {badge && <span aria-hidden="true" lang={langOf(badge.text)} className={cn("absolute z-1 rounded-full border-2 border-edge px-[0.7em] leading-snug font-bold", asks ? "top-[1.2em] right-0" : "-top-[0.95em] -right-[0.6em]", badge.color)}>{badge.text}</span>}
      {count > 1 && <span aria-hidden="true" className="absolute -top-[0.75em] -left-[0.6em] z-1 rounded-full border-2 border-edge bg-common px-[0.6em] leading-snug font-bold text-on-tone tabular-nums">×{count}</span>}
      {door && <span aria-hidden="true" className="absolute -right-[0.45em] -bottom-[0.45em] z-1 grid size-[1.9em] place-items-center rounded-full border-2 border-edge bg-main text-on-main [&>svg]:size-[1.1em]"><SearchIcon /></span>}
    </>
  );
  return (
    <li data-part={id} className="absolute isolate" style={placed(at, size)}>
      {count > 1 && [2, 1].map((n) => <span key={n} aria-hidden="true" className="key absolute inset-0 rounded-[1.6em] bg-panel-deep [--lip-size:0px]" style={{ translate: `${n * 0.45}em ${n * -0.45}em` }} />)}
      {onPress ? <button type="button" aria-pressed={pressed} className={cn(look, pressable, "lively")} onClick={onPress}>{inside}</button> : <div className={look}>{inside}</div>}
      {more && <span className="sr-only">{more}</span>}
    </li>
  );
}

/** A ground for cards that belong together. Its name goes into a layer of its own, on top of the roads. */
export function BoardGround({ x, y, width, height, className }: Size & { x: number; y: number; className?: string }) {
  return <div aria-hidden="true" className={cn("absolute rounded-[2em] border-3 border-dashed border-panel-deep bg-panel-soft/80", className)} style={{ left: em(x), top: em(y), width: em(width), height: em(height) }} />;
}
export function GroundName({ x, y, center = true, children }: { x: number; y: number; center?: boolean; children: string }) {
  return <span aria-hidden="true" lang={langOf(children)} className={cn("absolute -translate-y-1/2 rounded-full border-2 border-edge bg-common px-[0.8em] py-[0.05em] leading-snug font-bold whitespace-nowrap text-on-tone", center && "-translate-x-1/2")} style={{ left: em(x), top: em(y) }}>{children}</span>;
}
