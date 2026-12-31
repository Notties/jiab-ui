"use client";
import { cn, prefersReducedMotion, useSound, type SoundName } from "@jiab-ui/react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Art } from "./art";
import { useWords } from "./speak";

/** What everybody says: once in English and once in Thai. */
const voices = {
  otter: { name: "otter", sound: "bubble", words: ["Squeak!", "จี๊ด!"] },
  gecko: { name: "gecko", sound: "ribbit", words: ["Tokay!", "ต๊กแก!"] },
  duck: { name: "duck", sound: "quack", words: ["Quack!", "ก้าบ!"] },
  kitty: { name: "kitty", sound: "meow", words: ["Meow!", "เหมียว!"] },
  elephant: { name: "elephant", sound: "whistle", words: ["Toot!", "แปร๋น!"] },
  buffalo: { name: "buffalo", sound: "drum", words: ["Moo!", "มอ!"] },
  chick: { name: "chick", sound: "chirp", words: ["Jiab!", "เจี๊ยบ!"] },
} as const satisfies Record<string, { name: string; sound: SoundName; words: readonly [string, string] }>;
export type FriendName = keyof typeof voices;
const thaiNames: Record<FriendName, string> = { otter: "นาก", gecko: "ตุ๊กแก", duck: "เป็ด", kitty: "แมว", elephant: "ช้าง", buffalo: "ควาย", chick: "ลูกเจี๊ยบ" };

/** Down, up, and a soft landing. */
export const hop: Keyframe[] = [
  { scale: "1 1", translate: "0 0", easing: "ease-out" },
  { scale: "1.1 0.86", translate: "0 0", offset: 0.18, easing: "ease-out" },
  { scale: "0.95 1.07", translate: "0 -22%", offset: 0.5, easing: "ease-in" },
  { scale: "1.09 0.9", translate: "0 0", offset: 0.8, easing: "ease-out" },
  { scale: "1 1", translate: "0 0" },
];
export const jumpUp = (node: Element | null | undefined, delay = 0) => {
  if (node && !prefersReducedMotion()) node.animate(hop, { duration: 520, delay });
};

/** A picture that breathes and blinks. `beat` is a number of its own, so no two do it together. */
export function Alive({ name, beat = 0, eager, className }: { name: FriendName; beat?: number; eager?: boolean; className?: string }) {
  return (
    <span className={cn("relative block origin-bottom moving:animate-breathe", className)} style={{ "--beat": `${-beat * 1.7}s` } as CSSProperties}>
      <Art name={name} eager={eager} className="w-full" />
      <Art name={`${name}-blink`} className="absolute inset-0 w-full opacity-0 moving:animate-wink" />
    </span>
  );
}

/** What somebody says, in a bubble with a small corner that points down. */
export function Shout({ children, thai, className }: { children: string; thai?: boolean; className?: string }) {
  return (
    <span lang={thai ? "th" : undefined} className={cn("surface-paper pointer-events-none absolute raised rounded-3xl rounded-bl-md px-4 py-1.5 text-title font-bold whitespace-nowrap moving:animate-pop", thai && "pt-2.5 pb-0.5", className)}>
      {children}
    </span>
  );
}

/** Press one and it hops and says something. */
export function Friend({ name, beat, eager, className }: { name: FriendName; beat?: number; eager?: boolean; className?: string }) {
  const hello = useWords(`Say hello to the ${name}`, `ทักทาย${thaiNames[name]}`);
  const { sound, words } = voices[name];
  const [presses, setPresses] = useState(0);
  const [talking, setTalking] = useState(false);
  const body = useRef<HTMLSpanElement>(null);
  const play = useSound();
  useEffect(() => {
    if (!presses) return;
    const quiet = setTimeout(() => setTalking(false), 1800);
    return () => clearTimeout(quiet);
  }, [presses]);
  const thai = presses % 2 === 0;
  const word = words[thai ? 1 : 0];
  return (
    <span className={cn("relative block", talking && "z-2", className)}>
      <button
        type="button"
        aria-label={hello}
        data-friend=""
        onClick={() => {
          play(sound, presses % 4);
          setPresses(presses + 1);
          setTalking(true);
          jumpUp(body.current);
        }}
        className="block w-full cursor-pointer rounded-[40%] focus-visible:focus-ring"
      >
        <span ref={body} data-body="" className="block origin-bottom"><Alive name={name} beat={beat} eager={eager} /></span>
      </button>
      {talking && <Shout key={presses} thai={thai} className="bottom-[92%] left-1/2 -translate-x-1/3 max-sm:text-lead">{word}</Shout>}
      <span role="status" lang={thai ? "th" : undefined} className="sr-only">{talking && word}</span>
    </span>
  );
}
