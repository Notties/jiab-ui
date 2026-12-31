"use client";
import { useId, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { squaresUnder } from "../lib/game";
import { langOf } from "../lib/lang";
import { prefersReducedMotion } from "../lib/motion";
import { useSound } from "../lib/sound";
import { arriveFrom, useJump } from "../lib/use-jump";
import { Button } from "./button";
import { Confetti } from "./confetti";

const defaultLabels = {
  scratch: "Scratch here",
  hidden: "Something is hidden here",
  show: "Show it all",
};

export interface ScratchCardProps {
  /** Name of the card, on top. */
  label: ReactNode;
  /** What is under the foil. It is in the page from the start, so decide on your server what somebody wins. */
  children: ReactNode;
  /** Called once when enough is scratched away. */
  onDone?: () => void;
  /** How much has to be gone before the rest falls off, from 0 to 1. */
  enough?: number;
  /** What to do then, such as a button for another card. Give the next card another `key`. */
  actions?: ReactNode;
  /** Paper bits when it is a prize. */
  confetti?: boolean;
  /** Every word it says, to translate it. */
  labels?: Partial<typeof defaultLabels>;
  /** The foil, and the end. */
  sound?: boolean;
  className?: string;
}

/** How the card is divided to count what is gone, and how wide a finger scratches. */
const COLUMNS = 24;
const FINGER = 24;

/** Scratch the foil away with a finger, and see what is under it. */
export function ScratchCard({ label, children, onDone, enough = 0.5, actions, confetti = false, labels, sound = true, className }: ScratchCardProps) {
  const words = { ...defaultLabels, ...labels };
  const id = useId();
  const play = useSound();
  const [done, setDone] = useState(false);
  const holes = useRef<SVGPathElement>(null);
  const bits = useRef<HTMLSpanElement>(null);
  const inside = useRef<HTMLDivElement>(null);
  const prize = useJump<HTMLDivElement, boolean>(done, arriveFrom, 420);
  const scratched = useRef({ path: "", gone: new Set<number>(), at: null as { x: number; y: number } | null, way: 0, sounds: 0 });

  // the button goes away with the foil, so the focus moves on to what was hidden
  const pressed = useRef(false);
  useLayoutEffect(() => {
    if (done && pressed.current) inside.current?.focus({ preventScroll: true });
  }, [done]);

  const finish = () => {
    if (done) return;
    setDone(true);
    if (sound) play(confetti ? "tada" : "done");
    onDone?.();
  };
  /** A crumb of foil falls off where the finger is. */
  const crumb = (x: number, y: number) => {
    const box = bits.current;
    if (!box || prefersReducedMotion()) return;
    const bit = document.createElement("i");
    bit.className = "absolute size-2 rounded-[2px] bg-coin";
    bit.style.cssText = `left:${x}px;top:${y}px`;
    box.append(bit);
    const side = Math.random() * 60 - 30;
    bit.animate([{ translate: "0 0" }, { translate: `${side * 0.6}px -14px`, offset: 0.25, easing: "ease-in" }, { translate: `${side}px 90px`, rotate: `${side * 9}deg`, opacity: 0 }], { duration: 620, easing: "ease-out" }).finished.then(() => bit.remove(), () => bit.remove());
  };
  const scratch = (event: PointerEvent<SVGSVGElement>) => {
    const now = scratched.current;
    if (done || !(event.buttons & 1)) return;
    const box = event.currentTarget.getBoundingClientRect();
    const steps = event.nativeEvent.getCoalescedEvents?.() ?? [];
    for (const point of steps.length ? steps : [event.nativeEvent]) {
      const [x, y] = [point.clientX - box.left, point.clientY - box.top];
      const from = now.at ?? { x, y };
      const far = Math.hypot(x - from.x, y - from.y);
      now.path += now.at ? `L${x.toFixed(1)} ${y.toFixed(1)}` : `M${x.toFixed(1)} ${y.toFixed(1)}h.1`;
      // a quick finger skips a lot, so the line in between counts too
      for (let k = 0, all = Math.ceil(far / (FINGER / 2)) || 1; k <= all; k++) {
        const [px, py] = [from.x + ((x - from.x) * k) / all, from.y + ((y - from.y) * k) / all];
        for (const square of squaresUnder(px / box.width, py / box.width, FINGER / box.width, COLUMNS, box.height / box.width)) now.gone.add(square);
      }
      now.at = { x, y };
      now.way += far;
      if (now.way > now.sounds * 46) {
        now.sounds = Math.floor(now.way / 46) + 1;
        if (sound) play("scratch", now.sounds);
        crumb(x, y);
      }
    }
    holes.current?.setAttribute("d", now.path);
    if (now.gone.size / (COLUMNS * Math.max(1, Math.round((box.height / box.width) * COLUMNS))) >= enough) finish();
  };
  return (
    <section data-jiab="scratch-card" aria-labelledby={id} className={cn("surface-panel raised relative grid w-full max-w-sm gap-3 rounded-[1.625rem] p-3.5", className)}>
      <b id={id} lang={langOf(label)} className="px-1 text-center text-title leading-tight text-balance">{label}</b>
      <div className="relative">
        <div ref={inside} tabIndex={-1} inert={!done} aria-live="polite" className="grid min-h-48 place-items-center rounded-[1.25rem] bg-paper p-4 text-center text-ink outline-none contrast-line focus-visible:focus-ring">
          <div ref={prize} className="grid justify-items-center gap-1.5">{children}</div>
        </div>
        {!done && <span className="sr-only">{words.hidden}</span>}
        <svg
          aria-hidden="true"
          onPointerDown={(event) => {
            if (event.button) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            scratched.current.at = null;
            scratch(event);
          }}
          onPointerMove={scratch}
          className={cn("absolute inset-0 size-full touch-none rounded-[1.25rem] select-none", done ? "pointer-events-none scale-104 opacity-0 moving:transition-[opacity,scale] moving:duration-400" : "cursor-grab active:cursor-grabbing")}
        >
          <defs>
            <mask id={`${id}m`} maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
              <rect width="100%" height="100%" fill="#fff" />
              <path ref={holes} fill="none" stroke="#000" strokeWidth={FINGER * 2} strokeLinecap="round" strokeLinejoin="round" />
            </mask>
            <pattern id={`${id}p`} width="56" height="56" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)">
              <path d="M14 4l3 6.200 6.800 1-4.900 4.800 1.200 6.800L14 19.600 7.900 22.800 9.100 16 4.200 11.200l6.800-1zM42 32l3 6.200 6.800 1-4.900 4.800 1.200 6.800-6.100-3.200-6.100 3.200 1.200-6.800-4.900-4.800 6.800-1z" fill="#fff" fillOpacity={0.45} />
            </pattern>
          </defs>
          <g mask={`url(#${id}m)`}>
            <rect width="100%" height="100%" className="fill-coin" />
            <rect width="100%" height="100%" fill={`url(#${id}p)`} />
            <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central" lang={langOf(words.scratch)} className="fill-on-tone text-title font-bold">{words.scratch}</text>
          </g>
        </svg>
        <span ref={bits} aria-hidden="true" className="pointer-events-none absolute inset-0" />
        {done && confetti && <Confetti pieces={28} sound={false} className="rounded-[1.25rem]" />}
      </div>
      <div className="flex min-h-13 flex-wrap items-center justify-center gap-3">
        {done ? actions : (
          <Button
            size="sm"
            variant="quiet"
            onClick={() => {
              pressed.current = true;
              finish();
            }}
          >
            {words.show}
          </Button>
        )}
      </div>
    </section>
  );
}
