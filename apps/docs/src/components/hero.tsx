"use client";
import { cn } from "@jiab-ui/react";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { Alive, Friend, jumpUp } from "./friend";
import { Hatching } from "./hatching";
import { Clouds, Hills, Moon, NightSky, Sun } from "./hills";

/** A duck and three chicks who walk along behind the hill in front, all day long. */
const Parade = () => (
  <span aria-hidden="true" className="pointer-events-none absolute bottom-15 left-0 hidden w-full moving:block moving:animate-stroll">
    <span className="flex items-end">
      {(["chick", "chick", "chick", "duck"] as const).map((name, i) => (
        <span key={i} className="origin-bottom moving:animate-waddle" style={{ animationDelay: `${i * -0.19}s` }}><Alive name={name} beat={i} className={name === "duck" ? "ml-2 w-21" : "w-14"} /></span>
      ))}
    </span>
  </span>
);

/** One cloud on its way across the sky. It starts at its own place, halfway. */
const Drift = ({ seconds, children }: { seconds: number; children: ReactNode }) => (
  <span className="pointer-events-none absolute inset-0 moving:animate-drift" style={{ "--trip": `${seconds}s` } as CSSProperties}>{children}</span>
);

/** The top of the home page. When the chick calls, everybody jumps: the letters and both friends. */
export function Hero({ title, children }: { title: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const everybody = () => {
    box.current?.querySelectorAll("[data-letter]").forEach((letter, i, all) => jumpUp(letter, 120 + (all.length - i) * 45));
    box.current?.querySelectorAll("[data-body]").forEach((friend) => jumpUp(friend, 140));
  };
  return (
    <div ref={box} data-live="" className="surface-sky relative overflow-hidden px-4 sm:px-6">
      <NightSky />
      <span aria-hidden="true" className="far absolute inset-0">
        <Sun className="top-10 right-[20%] w-26 max-sm:top-5 max-sm:right-[6%] max-sm:w-17" />
        <Moon className="top-10 right-[22%] w-24 max-sm:top-6 max-sm:right-[6%] max-sm:w-16" />
        <Drift seconds={170}><Clouds className="top-8 right-[34%] w-24 opacity-60 max-lg:hidden" /></Drift>
        <Drift seconds={120}><Clouds className="top-20 right-[4%] w-40 opacity-75 max-sm:top-5 max-sm:w-24" /><Clouds className="top-34 left-[-52%] w-28 opacity-55" /></Drift>
        <Drift seconds={210}><Clouds className="top-5 left-[6%] w-28 opacity-45 max-lg:hidden" /></Drift>
      </span>
      <Hills><Parade /></Hills>
      <div className="relative mx-auto grid max-w-[71.5rem] gap-x-8 lg:grid-cols-[minmax(0,1fr)_auto]">
        <div className="pt-12 lg:pt-28 lg:pb-60">
          <h1 className="text-[4rem] leading-none font-bold sm:text-[5.5rem]">
            <span className="sr-only">{title}</span>
            <span aria-hidden="true" className="flex">
              {[...title].map((letter, i) => (
                <span key={i} data-letter="" className={cn("origin-bottom whitespace-pre moving:animate-letter", letter === " " && "w-[0.28em]")} style={{ animationDelay: `${i * 60}ms` }}>{letter}</span>
              ))}
            </span>
          </h1>
          {children}
        </div>
        <div className="flex items-end justify-center self-end pt-28 pb-5 sm:pb-8">
          <Friend name="otter" eager beat={1} className="-mr-3 w-26 sm:w-38 xl:w-44" />
          <Hatching className="z-1 w-32 sm:w-50 xl:w-56" onJiab={everybody} />
          <Friend name="gecko" eager beat={2} className="-ml-3 w-26 sm:w-38 xl:w-43" />
        </div>
      </div>
    </div>
  );
}
