"use client";
import type { ComponentProps, ReactNode } from "react";
import { ColorIcon, type Drawing, type Paint } from "../color-icons/icon";
import { round } from "../color-icons/shapes";
import { cn } from "../lib/cn";
import { langOf } from "../lib/lang";
import { useSoundWhen, type SoundName } from "../lib/sound";
import { turn, useJump } from "../lib/use-jump";
import { eggBottom, eggCap } from "./egg-art";

const chick: Drawing = {
  tone: "gold",
  pieces: [
    { d: round(50, 58, 23, 23), color: "tone", lip: 0, marks: [[round(41, 54, 3.2, 4.2) + round(59, 54, 3.2, 4.2), "ink"], [round(40, 52.4, 1.3) + round(58, 52.4, 1.3), "white"], [round(34.5, 60, 3.6, 2.7) + round(65.5, 60, 3.6, 2.7), "red", { alpha: 0.5 }]] },
    { d: "M45 57.500Q50 54.500 55 57.500Q53 63.500 50 64.500Q47 63.500 45 57.500z", color: "orange", lip: 1.5, rim: 1, inside: true },
  ],
};

const sizes = { sm: "w-12 text-body", md: "w-22 text-lead", lg: "w-36 text-title" } as const;
const layer = "absolute inset-x-0 bottom-0 size-auto w-full overflow-visible";

export interface LoaderProps extends Omit<ComponentProps<"div">, "children" | "color"> {
  /** What is on its way. Shown under the egg, and read out. */
  label?: ReactNode;
  /** Only reads the label out, for a place with little room. */
  labelHidden?: boolean;
  /** 48, 88 or 144 px wide. */
  size?: keyof typeof sizes;
  /** Color of the spots on the egg. "main" follows the theme. */
  spots?: Paint;
  /** It is here: the chick comes out and stays. */
  done?: boolean;
  /** Shown instead of the label when it is done. */
  doneLabel?: ReactNode;
  /** Which sound to play when it is done. `false` keeps it silent. */
  sound?: SoundName | false;
}

/** An egg that rocks until the chick looks out. For a wait of a few seconds, when you do not know how long. */
export function Loader({ label = "Loading", labelHidden = false, size = "md", spots = "lilac", done = false, doneLabel, sound = "chirp", className, ...props }: LoaderProps) {
  useSoundWhen(done, sound);
  const words = done && doneLabel ? doneLabel : label;
  const said = useJump<HTMLSpanElement>(done, turn);
  // the way it lies here is the open egg. That is also the still picture for people who asked for less movement
  const go = (animation: string) => !done && animation;
  return (
    <div data-jiab="loader" role="status" className={cn("inline-grid justify-items-center gap-2 text-center", className)} {...props}>
      <span aria-hidden="true" className={cn("relative block aspect-[1/1.34]", sizes[size], done && "moving:animate-pop")}>
        <span className={cn("absolute inset-0 origin-[50%_93%]", go("moving:animate-egg"))}>
          <ColorIcon drawing={chick} className={cn(layer, "transform-[translateY(-24%)]", go("moving:animate-egg-chick"))} />
          <ColorIcon drawing={eggCap} tone={spots} className={cn(layer, "transform-[translate(5%,-34%)_rotate(11deg)]", go("moving:animate-egg-cap"))} />
          <ColorIcon drawing={eggBottom} tone={spots} className={layer} />
        </span>
      </span>
      <span ref={said} lang={langOf(words)} className={labelHidden ? "sr-only" : cn("font-bold text-balance", sizes[size].split(" ")[1])}>{words}</span>
    </div>
  );
}
