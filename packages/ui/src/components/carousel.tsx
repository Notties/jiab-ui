"use client";
import { Children, useCallback, useLayoutEffect, useRef, type KeyboardEvent, type ReactNode } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "../icons";
import { cn } from "../lib/cn";
import { prefersReducedMotion } from "../lib/motion";
import { useSound } from "../lib/sound";
import { useControlled } from "../lib/use-controlled";
import { useMarker } from "../lib/use-marker";
import { IconButton } from "./icon-button";

/** More dots than this say nothing, so then it is written out. */
const MOST_DOTS = 8;
/** As many as fit on the smallest phone. More of them need some room. */
const FEW_DOTS = 5;

export interface CarouselProps {
  /** What people look through, such as "Photos of the party". Read out, not shown. */
  label: string;
  /** The slides, each one a child: a picture, a Card, anything. */
  children: ReactNode;
  /** The slide in view, when you keep it yourself. The first one is 0. */
  index?: number;
  /** The slide in view at the start. */
  defaultIndex?: number;
  /** Called with the slide that comes into view. */
  onIndexChange?: (index: number) => void;
  /** Shows a bit of the slides next to it, so people see that there is more. */
  peek?: boolean;
  /** Goes on to the first one after the last, and back. For the arrows only. */
  loop?: boolean;
  /** Name of the back arrow. */
  previousLabel?: string;
  /** Name of the forward arrow. */
  nextLabel?: string;
  /** How a place is written and read. @default (n, total) => `${n} of ${total}` */
  placeLabel?: (place: number, total: number) => string;
  className?: string;
}

/** Where the box has to scroll to for a slide, as far as it can. */
const spotOf = (box: HTMLElement, slide: HTMLElement) =>
  Math.min(Math.max(0, slide.offsetLeft - (box.clientWidth - slide.offsetWidth) / 2), box.scrollWidth - box.clientWidth);

/** Pictures or cards to look through one at a time: swipe them, use the arrows, or press a dot. It never moves by itself. */
export function Carousel({ label, children, index, defaultIndex = 0, onIndexChange, peek = false, loop = false, previousLabel = "Previous", nextLabel = "Next", placeLabel = (n, of) => `${n} of ${of}`, className }: CarouselProps) {
  const play = useSound();
  const slides = Children.toArray(children);
  const last = slides.length - 1;
  const [asked, setNow] = useControlled(index, defaultIndex, onIndexChange);
  const now = Math.min(Math.max(0, asked), Math.max(0, last));
  const box = useRef<HTMLUListElement>(null);
  /** Where a press sends it. Until it is there, the slides that pass by do not count. */
  const goal = useRef<number>(null);
  const seen = useRef<number>(null);
  const marker = useMarker<HTMLDivElement>(`${now} ${last}`);

  const bring = useCallback((to: number, calmly: boolean) => {
    const el = box.current;
    const slide = el?.children[to];
    if (!el || !(slide instanceof HTMLElement)) return;
    const left = spotOf(el, slide);
    if (Math.abs(el.scrollLeft - left) < 2) return;
    goal.current = left;
    el.scrollTo({ left, behavior: calmly && !prefersReducedMotion() ? "smooth" : "instant" });
  }, []);

  useLayoutEffect(() => {
    // a slide that people swiped to is there already
    if (seen.current !== now) bring(now, seen.current !== null);
    seen.current = now;
  }, [now, bring]);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    // another width puts every slide somewhere else
    let width = el.clientWidth;
    const watch = new ResizeObserver(() => {
      if (el.clientWidth === width) return;
      width = el.clientWidth;
      if (seen.current !== null) bring(seen.current, false);
    });
    watch.observe(el);
    return () => watch.disconnect();
  }, [bring]);

  const scrolled = () => {
    const el = box.current;
    if (!el) return;
    if (goal.current !== null) {
      if (Math.abs(el.scrollLeft - goal.current) < 2) goal.current = null;
      return;
    }
    const away = [...el.children].map((slide) => Math.abs(spotOf(el, slide as HTMLElement) - el.scrollLeft));
    const nearest = away.indexOf(Math.min(...away));
    if (nearest < 0 || nearest === seen.current) return;
    seen.current = nearest;
    setNow(nearest);
  };
  /** A finger or a wheel takes over from a press. */
  const takeOver = () => {
    goal.current = null;
  };

  const arrived = () => {
    takeOver();
    scrolled();
  };

  const go = (to: number) => {
    const next = loop ? (to + slides.length) % slides.length : Math.min(Math.max(0, to), last);
    if (next === now) return;
    play("page");
    setNow(next);
  };
  const keys = (event: KeyboardEvent) => {
    // arrows inside a slide belong to what is in it, such as a slider
    if (event.target !== event.currentTarget) return;
    const to = { ArrowLeft: now - 1, ArrowRight: now + 1, Home: 0, End: last }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    go(to);
  };

  return (
    <section data-jiab="carousel" aria-roledescription="carousel" aria-label={label} className={cn("@container grid w-full min-w-0 gap-3", className)}>
      {/* the room around the slides is for their lip and shadow, which a scrolling box would cut off */}
      <ul
        ref={box}
        tabIndex={0}
        aria-label={label}
        onScroll={scrolled}
        onScrollEnd={arrived}
        onPointerDown={takeOver}
        onWheel={takeOver}
        onKeyDown={keys}
        className="relative -mx-2 -mt-2 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain rounded-[1.75rem] px-2 pt-2 pb-6 [mask-composite:intersect] [mask-image:linear-gradient(to_right,#0000,#000_0.4rem_calc(100%-0.4rem),#0000),linear-gradient(#000_calc(100%-1rem),#0000)] [--ring-offset:-4px] [scrollbar-width:none] focus-visible:focus-ring [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((slide, i) => (
          <li
            key={i}
            aria-label={placeLabel(i + 1, slides.length)}
            className={cn("grid flex-none snap-center snap-always *:min-w-0", peek ? "w-[82%] moving:transition-[scale,opacity] moving:duration-300 moving:ease-gentle" : "w-full", peek && i !== now && "scale-93 opacity-70")}
          >
            {slide}
          </li>
        ))}
      </ul>
      {last > 0 && (
        <div className="-mt-3 flex items-center justify-center gap-2 @sm:gap-3">
          <IconButton size="sm" label={previousLabel} icon={<ChevronLeftIcon />} sound={false} disabled={!loop && now === 0} focusableWhenDisabled onClick={() => go(now - 1)} />
          {slides.length <= MOST_DOTS && (
            <div ref={marker} className={cn("relative isolate flex min-w-0 rounded-full bg-panel-soft px-1.5 py-1", slides.length > FEW_DOTS && "hidden @xs:flex")}>
              {/* the key is as big as a dot. What slides is the room around it */}
              <span aria-hidden="true" className="-z-1 glider before:absolute before:inset-x-[22%] before:inset-y-1.75 before:rounded-full before:bg-main before:shadow-[0_2px_0_var(--jiab-main-lip)] forced-colors:before:bg-[Highlight]" />
              {slides.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={placeLabel(i + 1, slides.length)}
                  aria-current={i === now || undefined}
                  onClick={() => go(i)}
                  className="group/dot grid h-8 w-8 min-w-6 shrink cursor-pointer place-items-center rounded-full [--ring-offset:-3px] focus-visible:focus-ring"
                >
                  <span className="-z-2 size-3 rounded-full bg-outline group-hover/dot:bg-ink-soft group-aria-[current]/dot:opacity-0 moving:gentle moving:group-hover/dot:scale-125 forced-colors:bg-[ButtonText]" />
                </button>
              ))}
            </div>
          )}
          {slides.length > FEW_DOTS && (
            <span aria-hidden="true" className={cn("min-w-24 rounded-full bg-panel-soft px-4 py-2 text-center text-lead font-bold tabular-nums", slides.length <= MOST_DOTS && "@xs:hidden")}>{placeLabel(now + 1, slides.length)}</span>
          )}
          <IconButton size="sm" label={nextLabel} icon={<ChevronRightIcon />} sound={false} disabled={!loop && now === last} focusableWhenDisabled onClick={() => go(now + 1)} />
        </div>
      )}
      <p aria-live="polite" className="sr-only">{placeLabel(now + 1, slides.length)}</p>
    </section>
  );
}
