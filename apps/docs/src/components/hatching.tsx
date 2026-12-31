"use client";
import { cn, useSound } from "@jiab-ui/react";
import { HeartColorIcon, MusicColorIcon, StarColorIcon } from "@jiab-ui/react/icons";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Art } from "./art";
import { Alive, jumpUp, Shout } from "./friend";
import { useWords } from "./speak";

const words = ["Jiab!", "เจี๊ยบ!"] as const;
const layer = "absolute inset-0 w-full";
const bits = [[HeartColorIcon, "left-[-6%]", "-2.5rem", "-24deg"], [StarColorIcon, "left-[22%]", "-0.5rem", "14deg"], [MusicColorIcon, "left-[52%]", "1rem", "26deg"]] as const;

/** The egg on the home page. It opens by itself once. After that, a press makes the chick hop and say its name. */
export function Hatching({ className, onJiab }: { className?: string; onJiab?: () => void }) {
  const [out, setOut] = useState(false);
  const [presses, setPresses] = useState(0);
  const chick = useRef<HTMLSpanElement>(null);
  const play = useSound();
  const say = useWords({ pet: "Pet the chick", open: "Open the egg" }, { pet: "ลูบหัวลูกเจี๊ยบ", open: "เปิดไข่" });
  useEffect(() => {
    const timer = setTimeout(() => setOut(true), 1300);
    return () => clearTimeout(timer);
  }, []);
  const thai = presses % 2 === 1;
  const word = words[thai ? 1 : 0];

  return (
    <div className={cn("relative aspect-[420/470]", className)}>
      <button
        type="button"
        aria-label={out ? say.pet : say.open}
        onClick={() => {
          if (!out) play("crack");
          play("chirp", presses);
          if (!out) return setOut(true);
          setPresses(presses + 1);
          jumpUp(chick.current);
          onJiab?.();
        }}
        className="absolute inset-0 cursor-pointer rounded-[40%] focus-visible:focus-ring"
      >
        <span ref={chick} className={cn("absolute inset-0 origin-bottom", !out && "invisible")}>
          <span className={cn("absolute inset-0 moving:transition-[translate] moving:duration-600 moving:ease-squish", out ? "-translate-y-[10%]" : "translate-y-[12%]")}>
            <Alive name="chick" eager className="absolute! inset-0" />
            <Art name="egg-top" eager className={cn(layer, "moving:transition-[translate,rotate,scale] moving:duration-600 moving:ease-squish", out ? "translate-x-[5%] -translate-y-[31%] scale-64 rotate-12" : "-translate-y-[12%]")} />
          </span>
        </span>
        <Art name="egg-bottom" eager className={cn(layer, !out && "invisible")} />
        {!out && <Art name="egg-whole" eager className={cn(layer, "origin-bottom moving:animate-shake [animation-delay:0.7s]")} />}
        {out && <Shout key={presses} thai={thai} className="bottom-[88%] left-[80%] z-1">{word}</Shout>}
        {/* a little joy flies up with every press */}
        {presses > 0 && bits.map(([Icon, place, drift, turn]) => (
          <span key={`${place} ${presses}`} aria-hidden="true" className={cn("pointer-events-none absolute top-[4%] hidden moving:block moving:animate-float", place)} style={{ "--drift": drift, "--turn": turn } as CSSProperties}>
            <Icon look="sticker" className="size-9 sm:size-11" />
          </span>
        ))}
      </button>
      <span role="status" lang={thai ? "th" : undefined} className="sr-only">{presses > 0 && word}</span>
    </div>
  );
}
