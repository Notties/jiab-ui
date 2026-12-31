"use client";
import { useEffect, useEffectEvent, useMemo, useRef, useState, type ReactNode } from "react";
import { ChevronDownIcon } from "../icons";
import { cn } from "../lib/cn";
import { lettersOf } from "../lib/game";
import { langOf } from "../lib/lang";
import { prefersReducedMotion } from "../lib/motion";
import { useSound, type SoundName } from "../lib/sound";
import { arriveFrom, useJump, type Move } from "../lib/use-jump";
import { Button } from "./button";

export interface DialogueChoice<T extends string = string> {
  /** What you get back when it is chosen. */
  value: T;
  /** The answer, as the player says it. */
  label: string;
  /** A small picture in front. */
  icon?: ReactNode;
}

export interface DialogueBoxProps<T extends string = string> {
  /** Who talks. */
  name: string;
  /** Their picture. It stands behind the box and looks over it. */
  art?: ReactNode;
  /** Where they stand. */
  side?: "left" | "right";
  /** What they say. New words are written letter by letter. */
  text: string;
  /** Answers to pick from. They come when everything is said. */
  choices?: readonly DialogueChoice<T>[];
  /** Called with the value of the answer. */
  onChoose?: (value: T) => void;
  /** Goes to the next line. Without it, and without choices, the line simply stays. */
  onNext?: () => void;
  /** The button when everything is said. */
  nextLabel?: string;
  /** The button while it is still being written. */
  skipLabel?: string;
  /** Lines of room for the words, so nothing below jumps when the next line is longer. */
  lines?: number;
  /** Letters in a second. 0 writes everything at once. */
  speed?: number;
  /** The voice: a short sound every few letters. `false` keeps them silent. */
  voice?: SoundName | false;
  className?: string;
}

const change: Move<string> = (now, before, node) => arriveFrom(now, before, node);
const nod: Move<string> = () => [{ translate: "0 0", rotate: "0deg" }, { translate: "0 -4%", rotate: "-3deg", offset: 0.35 }, { translate: "0 0", rotate: "2deg", offset: 0.7 }, { translate: "0 0", rotate: "0deg" }];

/** Somebody in a story talks, letter by letter, and waits for your answer. */
export function DialogueBox<T extends string>({ name, art, side = "left", text, choices, onChoose, onNext, nextLabel = "Next", skipLabel = "Skip", lines = 2, speed = 32, voice = "type", className }: DialogueBoxProps<T>) {
  const play = useSound();
  const letters = useMemo(() => lettersOf(text), [text]);
  const [line, setLine] = useState({ text, name, written: speed > 0 ? 0 : Infinity });
  // a new line starts from the first letter
  if (line.text !== text || line.name !== name) setLine({ text, name, written: speed > 0 ? 0 : Infinity });
  const written = Math.min(line.written, letters.length);
  const ready = written >= letters.length;
  const box = useRef<HTMLDivElement>(null);
  const follow = useRef(false);
  const speaker = useJump<HTMLSpanElement, string>(name, change);
  const face = useJump<HTMLSpanElement, string>(text, nod, 420);

  const talk = useEffectEvent((at: number) => {
    if (voice && at % 3 === 1 && /[\p{L}\p{N}]/u.test(letters[at] ?? "")) play(voice, (at * 5) % 4);
  });
  useEffect(() => {
    if (speed <= 0) return;
    let timer = 0;
    let at = 0;
    const step = () => {
      if (prefersReducedMotion()) return setLine((now) => ({ ...now, written: Infinity }));
      talk(at);
      at += 1;
      setLine((now) => (now.written === Infinity ? now : { ...now, written: at }));
      // it takes a breath after a sentence
      const rest = /[.!?…]/.test(letters[at - 1] ?? "") ? 9 : /[,;:]/.test(letters[at - 1] ?? "") ? 4 : 1;
      if (at < letters.length) timer = window.setTimeout(step, (1000 / speed) * rest);
    };
    timer = window.setTimeout(step, 120);
    return () => clearTimeout(timer);
  }, [letters, name, speed]);

  // the button that was pressed may be gone, so the keyboard goes on with what came in its place
  useEffect(() => {
    if (!follow.current) return;
    const next = box.current?.querySelector<HTMLElement>("[data-go]");
    if (!next || next === document.activeElement) return;
    follow.current = false;
    next.focus({ preventScroll: true });
  }, [ready, text]);

  const finish = () => setLine((now) => ({ ...now, written: Infinity }));
  const waits = ready && Boolean(choices?.length);
  const right = side === "right";
  return (
    <div ref={box} data-jiab="dialogue-box" role="group" aria-label={name} className={cn("@container relative isolate w-full forced-colors:border-0", className)}>
      {art && (
        <span aria-hidden="true" className={cn("relative -z-1 -mb-9 flex px-3 @md:px-6", right && "justify-end")}>
          <span ref={speaker} className="block origin-bottom"><span ref={face} className="block origin-bottom [&>*]:h-36 [&>*]:w-auto @md:[&>*]:h-44">{art}</span></span>
        </span>
      )}
      {/* pressing anywhere on the words finishes them, the button does the same for the keyboard */}
      <div className="surface-paper raised rounded-[1.625rem] px-5 pt-8 pb-4" onClick={ready ? undefined : finish}>
        <b lang={langOf(name)} className={cn("surface-bold absolute z-1 -mt-12.5 key rounded-full px-4.5 py-1 text-label leading-snug [--lip:var(--jiab-main-lip)] [--lip-size:3px]", right ? "right-5" : "left-5")}>{name}</b>
        <span aria-live="polite" lang={langOf(text)} className="sr-only">{text}</span>
        {/* all of it is there from the start and only not seen yet, so no word jumps to the next line while it is written */}
        <p aria-hidden="true" lang={langOf(text)} style={{ minHeight: `${lines}lh` }} className="text-[1.1875rem] leading-normal font-semibold text-pretty wrap-anywhere">
          {letters.slice(0, written).join("")}
          <span className="opacity-0">{letters.slice(written).join("")}</span>
        </p>
        {waits ? (
          <div className="mt-3 grid gap-2.5 @lg:grid-cols-2">
            {choices!.map(({ value, label, icon }, i) => (
              <Button
                key={value}
                data-go={i === 0 ? "" : undefined}
                variant="quiet"
                sound="pick"
                icon={icon}
                fullWidth
                className="justify-start bg-panel text-left moving:animate-pop"
                style={{ animationDelay: `${i * 60}ms`, animationFillMode: "backwards" }}
                onClick={() => {
                  follow.current = true;
                  onChoose?.(value);
                }}
              >
                {label}
              </Button>
            ))}
          </div>
        ) : (
          <div className="mt-1 flex min-h-12 justify-end">
            {(!ready || onNext) && (
              <Button
                data-go=""
                size="sm"
                variant={ready ? "primary" : "quiet"}
                sound={ready ? "page" : "tap"}
                className="min-w-26"
                onClick={(event) => {
                  event.stopPropagation();
                  follow.current = true;
                  if (ready) onNext?.();
                  else finish();
                }}
              >
                {ready ? nextLabel : skipLabel}
                {ready && <ChevronDownIcon className="moving:animate-dot" />}
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
