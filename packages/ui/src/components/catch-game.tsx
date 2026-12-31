"use client";
import { useEffect, useEffectEvent, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ChickColorIcon } from "../color-icons";
import { ColorIcon } from "../color-icons/icon";
import { StarIcon } from "../icons";
import { cn } from "../lib/cn";
import { gridStep, newPeekGame, peekOn, type Peek } from "../lib/game";
import { langOf } from "../lib/lang";
import { useSound } from "../lib/sound";
import { jump, swell, useJump } from "../lib/use-jump";
import { Button } from "./button";
import { mallet } from "./mallet-art";

const defaultLabels = {
  start: "Start",
  again: "Once more",
  score: (n: number) => (n === 1 ? "1 point" : `${n} points`),
  time: (seconds: number) => `${seconds} s`,
  hole: (n: number) => `Hole ${n}`,
  friend: "somebody is there",
  trap: "do not touch",
  done: (score: number) => (score === 1 ? "You got 1 point" : `You got ${score} points`),
};

/** How long somebody looks out at the start, in milliseconds. */
const paces = { calm: 2400, normal: 1500, quick: 1050 } as const;

export interface CatchGameProps {
  /** Name of the game. */
  label: ReactNode;
  /** One line that says what to do, before it starts. */
  children?: ReactNode;
  /** Who looks out. By default a chick. */
  art?: ReactNode;
  /** Something better not touched. It takes a point away. */
  trap?: ReactNode;
  /** What is in the hand, standing upright. By default a toy hammer. `null` for only the hand. */
  tool?: ReactNode;
  /** How long a game is, in seconds. */
  seconds?: number;
  /** How long they stay out of the hole. */
  pace?: keyof typeof paces;
  /** Three, six or nine holes. */
  holes?: 3 | 6 | 9;
  /** Called when the time is over. */
  onDone?: (score: number) => void;
  /** Every word it says, to translate it. */
  labels?: Partial<typeof defaultLabels>;
  /** A chirp for each one, and the last three seconds. */
  sound?: boolean;
  className?: string;
}

const TICK = 100;

/** The hand goes back a little, hits, and comes up again. The hammer turns around the end of its handle. */
const swing: Keyframe[] = [{ rotate: "26deg" }, { rotate: "-72deg", offset: 0.3, easing: "ease-out" }, { rotate: "-66deg", offset: 0.5, easing: "ease-in-out" }, { rotate: "12deg" }];

/** They look out of their holes for a moment. Be quick with the hammer. */
export function CatchGame({ label, children, art, trap, tool = <ColorIcon drawing={mallet} look="sticker" />, seconds = 30, pace = "normal", holes = 9, onDone, labels, sound = true, className }: CatchGameProps) {
  const words = { ...defaultLabels, ...labels };
  const id = useId();
  const play = useSound();
  const [stage, setStage] = useState<"ready" | "playing" | "done">("ready");
  const [peeks, setPeeks] = useState<readonly Peek[]>([]);
  const [left, setLeft] = useState(seconds);
  const [score, setScore] = useState(0);
  const [at, setAt] = useState(0);
  const game = useRef(newPeekGame);
  const field = useRef<HTMLDivElement>(null);
  const hand = useRef<HTMLSpanElement>(null);
  const again = useRef<HTMLButtonElement>(null);
  const points = useJump<HTMLSpanElement, number>(score, swell);
  const playing = stage === "playing";

  const show = (next: typeof newPeekGame) => {
    if (next.peeks !== game.current.peeks) setPeeks(next.peeks);
    game.current = next;
  };
  const tick = useEffectEvent(() => {
    // nobody looks out while the page is in the background
    if (document.hidden) return;
    show(peekOn(game.current, TICK, { holes, length: seconds * 1000, stay: paces[pace], traps: trap ? 5 : 0 }));
    const rest = Math.max(0, Math.ceil(seconds - game.current.time / 1000));
    if (rest !== left) {
      setLeft(rest);
      if (sound && rest > 0 && rest < 4) play("count");
    }
    if (game.current.time < seconds * 1000) return;
    setStage("done");
    setPeeks([]);
    if (sound) play("tada");
    onDone?.(score);
  });
  useEffect(() => {
    if (!playing) return;
    const clock = setInterval(() => tick(), TICK);
    return () => clearInterval(clock);
  }, [playing]);
  useEffect(() => {
    if (stage === "done") again.current?.focus({ preventScroll: true });
  }, [stage]);

  const start = () => {
    game.current = newPeekGame;
    setPeeks([]);
    setScore(0);
    setLeft(seconds);
    setAt(0);
    setStage("playing");
    if (sound) play("go");
    (field.current?.children[0] as HTMLElement | undefined)?.focus({ preventScroll: true });
  };
  /** The hammer goes where the pointer is. A finger or a key has none, so it goes to the hole. */
  const move = (x: number, y: number) => {
    const [node, box] = [hand.current, field.current?.getBoundingClientRect()];
    if (!node || !box) return;
    node.style.translate = `${x - box.left}px ${y - box.top}px`;
    // on the right there is no room next to it, so there it is in the left hand
    node.style.scale = x - box.left > box.width * 0.78 ? "-1 1" : "1 1";
    node.style.opacity = "1";
  };
  const hit = () => jump(hand.current?.firstElementChild ?? null, swing, 300);
  const touch = (hole: number, byKey = false) => {
    if (!playing) return;
    if (byKey) {
      const box = field.current?.children[hole]?.getBoundingClientRect();
      if (box) move(box.left + box.width / 2, box.top + box.height * 0.45);
      hit();
    }
    const peek = game.current.peeks.find((one) => one.hole === hole && !one.hit);
    if (!peek) return;
    show({ ...game.current, peeks: game.current.peeks.map((one) => (one === peek ? { ...one, hit: true, until: Math.min(one.until, game.current.time + 560) } : one)) });
    setScore(Math.max(0, score + (peek.trap ? -1 : 1)));
    if (sound) play(peek.trap ? "no" : tool ? "bonk" : "chirp", score);
  };
  const keys = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const digit = /^[1-9]$/.test(event.key) ? Number(event.key) - 1 : -1;
    if (digit >= 0 && digit < holes) return touch(digit, true);
    if (!/^(Arrow|Home$|End$)/.test(event.key)) return;
    event.preventDefault();
    const to = gridStep(event.key, at, holes, 3);
    setAt(to);
    (field.current?.children[to] as HTMLElement | undefined)?.focus();
  };
  return (
    <section data-jiab="catch-game" aria-labelledby={id} className={cn("surface-panel raised relative w-full max-w-md rounded-[1.625rem] p-3.5", className)}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 px-1">
        <b id={id} lang={langOf(label)} className="text-title leading-tight">{label}</b>
        <span className="flex gap-1.5 text-note leading-tight font-bold tabular-nums *:rounded-full *:px-3 *:py-1">
          <span className={playing && left < 4 ? "bg-stop text-on-tone" : "bg-paper text-ink"}>{words.time(left)}</span>
          <span ref={points} className="bg-coin text-on-tone">{words.score(score)}</span>
        </span>
      </div>
      <div className="@container relative">
        <div
          ref={field}
          role="group"
          aria-labelledby={id}
          onKeyDown={keys}
          onPointerMove={(event) => playing && move(event.clientX, event.clientY)}
          onPointerDown={(event) => {
            if (!playing || event.button) return;
            move(event.clientX, event.clientY);
            hit();
          }}
          onPointerLeave={() => hand.current && (hand.current.style.opacity = "0")}
          className={cn("group/field surface-hills grid grid-cols-3 gap-x-1.5 gap-y-1 rounded-[1.25rem] border-3 border-edge p-2 pb-4", playing && tool && "cursor-none [&_*]:cursor-none")}
        >
          {Array.from({ length: holes }, (_, i) => {
            const peek = peeks.find((one) => one.hole === i);
            return (
              <button
                key={i}
                type="button"
                tabIndex={i === at ? 0 : -1}
                aria-label={`${words.hole(i + 1)}${peek && !peek.hit ? `, ${peek.trap ? words.trap : words.friend}` : ""}`}
                // a finger that comes down counts at once, a key when it is a click
                onPointerDown={(event) => {
                  if (!event.button) touch(i);
                }}
                onClick={(event) => {
                  setAt(i);
                  if (!event.detail) touch(i, true);
                }}
                className="relative aspect-[8/7] touch-manipulation rounded-[1.125rem] select-none focus-visible:focus-ring"
              >
                <span aria-hidden="true" className="absolute inset-x-[8%] bottom-[4%] h-[34%] rounded-[50%] contrast-line forced-colors:border-3 bg-[color-mix(in_oklab,var(--jiab-hill-4),#2a1c10_62%)] shadow-[0_4px_0_color-mix(in_oklab,var(--jiab-hill-4),#fff_28%)]" />
                {/* cut off at the front of the hole, so they come up out of it */}
                <span aria-hidden="true" className="absolute inset-x-[8%] top-[-6%] bottom-[4%] block overflow-hidden rounded-b-[50%_22%]">
                  {peek && <Friend key={peek.id} peek={peek}>{peek.trap ? trap : (art ?? <ChickColorIcon look="sticker" />)}</Friend>}
                </span>
                {peek?.hit && !peek.trap && <Stars />}
                {peek?.hit && <span aria-hidden="true" className={cn("pointer-events-none absolute inset-x-0 -top-[4%] z-3 text-center text-2xl font-bold [text-shadow:0_2px_0_var(--jiab-dark),2px_0_0_var(--jiab-dark),-2px_0_0_var(--jiab-dark),0_-2px_0_var(--jiab-dark)] moving:animate-pop", peek.trap ? "text-stop" : "text-white")}>{peek.trap ? "−1" : "+1"}</span>}
                <span aria-hidden="true" className="absolute -bottom-[7%] left-1/2 z-1 hidden -translate-x-1/2 rounded-full bg-dark px-2 text-note leading-snug font-bold text-white group-has-focus-visible/field:block">{i + 1}</span>
              </button>
            );
          })}
        </div>
        {playing && tool && (
          <span ref={hand} aria-hidden="true" className="pointer-events-none absolute top-0.75 left-0.75 z-2 block size-0 opacity-0 moving:transition-opacity moving:duration-150">
            {/* its head comes down exactly on the pointer */}
            <span className="absolute bottom-0 left-0 block size-[clamp(3.75rem,23cqw,6rem)] origin-[50%_95%] translate-x-[27%] translate-y-[11%] rotate-12 [&>*]:size-full">{tool}</span>
          </span>
        )}
        {!playing && (
          <div className="absolute inset-0.75 z-1 grid place-content-center justify-items-center gap-3 rounded-[1.0625rem] bg-night/30 p-4 text-center">
            {stage === "done" ? (
              <b lang={langOf(words.done(score))} className="rounded-full border-3 border-edge bg-coin px-5 py-2 text-title leading-tight text-balance text-on-tone moving:animate-land">{words.done(score)}</b>
            ) : children && <span className="max-w-64 rounded-[1.25rem] bg-paper px-4 py-2.5 text-lead font-semibold text-balance text-ink">{children}</span>}
            <Button ref={again} sound={false} onClick={start}>{stage === "done" ? words.again : words.start}</Button>
          </div>
        )}
      </div>
      <p aria-live="polite" className="sr-only">{stage === "done" ? words.done(score) : ""}</p>
    </section>
  );
}

/** Stars fly out from under the hammer. */
function Stars() {
  const box = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    [...(box.current?.children ?? [])].forEach((star, i) => {
      const angle = ((i * 60 - 60) * Math.PI) / 180;
      const [x, y] = [Math.cos(angle) * 3.2, Math.sin(angle) * 2.6];
      jump(star, [{ translate: "0 0", scale: 0.4, opacity: 1 }, { translate: `${x * 0.85}rem ${y * 0.85}rem`, scale: 1.1, rotate: "70deg", opacity: 1, offset: 0.55 }, { translate: `${x}rem ${y}rem`, scale: 0, rotate: "120deg", opacity: 1 }], 480);
    });
  }, []);
  return (
    <span ref={box} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-1/2 z-3">
      {Array.from({ length: 6 }, (_, i) => <StarIcon key={i} className={cn("absolute -top-2.5 -left-2.5 size-5 opacity-0", i % 2 ? "text-white" : "text-coin")} />)}
    </span>
  );
}

function Friend({ peek, children }: { peek: Peek; children: ReactNode }) {
  // up with a spring, and squeezed when it is caught
  const [out, setOut] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setOut(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <span className={cn("absolute inset-x-[4%] bottom-0 grid h-[92%] origin-bottom place-items-center [&>*]:size-full [&>*]:object-contain", out ? "moving:springing" : "translate-y-full", peek.hit && "translate-y-[6%] scale-x-125 scale-y-55")}>
      {children}
    </span>
  );
}
