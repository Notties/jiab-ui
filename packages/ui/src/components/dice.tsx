"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "../lib/cn";
import { drawDie, ROUND, turnsTo, type DiePose } from "../lib/die";
import { langOf } from "../lib/lang";
import { prefersReducedMotion } from "../lib/motion";
import { useSound } from "../lib/sound";
import { arriveFrom, useJump } from "../lib/use-jump";
import { Button } from "./button";

/** Where the dots are, on a face of 100 by 100. */
const [low, mid, high] = [29, 50, 71];
const dots: Record<number, readonly (readonly [number, number])[]> = {
  1: [[mid, mid]],
  2: [[low, low], [high, high]],
  3: [[low, low], [mid, mid], [high, high]],
  4: [[low, low], [high, low], [low, high], [high, high]],
  5: [[low, low], [high, low], [mid, mid], [low, high], [high, high]],
  6: [[low, low], [high, low], [low, mid], [high, mid], [low, high], [high, high]],
};
/** They lie a little askew, as if somebody had thrown them. */
const askew = [-7, 8, 5, -9, 6, -5];
/** The face that is up, the sides, and the dots. */
const tones = {
  paper: ["#fff", "#cfc8e0", "#2b2140"],
  main: ["var(--jiab-main)", "var(--jiab-main-lip)", "#fff"],
  coin: ["var(--jiab-coin)", "color-mix(in oklab, var(--jiab-coin), #7a4a10 38%)", "#2b2140"],
} as const;

const defaultLabels = {
  roll: "Roll",
  ready: "Roll the dice",
  rolling: "They are rolling",
  rolled: (values: readonly number[], total: number) => (values.length > 1 ? `${values.join(" + ")} = ${total}` : `You rolled ${total}`),
};

export interface DiceProps {
  /** How many dice, one to six. */
  count?: number;
  /** What they show before the first roll, one number for each die. */
  defaultValue?: readonly number[];
  /** Where the numbers come from. Give back one from 1 to 6 for each die, or a promise of them. Without it every number is as likely as the others. */
  onRoll?: () => readonly number[] | Promise<readonly number[]>;
  /** Called once when they lie still. */
  onDone?: (values: readonly number[], total: number) => void;
  /** Color of the dice. */
  tone?: keyof typeof tones;
  /** Nobody can roll now. */
  disabled?: boolean;
  /** Every word it says, to translate it. */
  labels?: Partial<typeof defaultLabels>;
  /** Dice on a table. */
  sound?: boolean;
  className?: string;
}

const face = (n: number | undefined) => Math.min(6, Math.max(1, Math.round(n ?? 1) || 1));
const anyFace = () => 1 + Math.floor(Math.random() * 6);

/** Shows a die in another pose without React, for every frame of a throw. */
function show(die: Element, pose: DiePose) {
  const { core, sides } = drawDie(pose);
  die.querySelectorAll("path").forEach((path) => path.setAttribute("d", core));
  die.querySelectorAll("g").forEach((side, i) => {
    side.style.visibility = sides[i] ? "visible" : "hidden";
    if (sides[i]) side.setAttribute("transform", sides[i]);
  });
}
const poseOf = (n: number, lean: number): DiePose => ({ x: turnsTo[n]![0], y: turnsTo[n]![1], lean });

/** One turn in the air while nobody knows the numbers yet, and the whole throw, in milliseconds. */
const [LOOP, THROW] = [480, 1150];

/** Dice that are thrown, roll and lie still. */
export function Dice({ count = 2, defaultValue, onRoll, onDone, tone = "paper", disabled = false, labels, sound = true, className }: DiceProps) {
  const words = { ...defaultLabels, ...labels };
  const play = useSound();
  const many = Math.min(6, Math.max(1, Math.floor(count)));
  const [values, setValues] = useState<readonly number[]>(() => Array.from({ length: many }, (_, i) => face(defaultValue?.[i] ?? i + 5 - (i > 1 ? 4 : 0))));
  const [leans, setLeans] = useState<readonly number[]>(askew);
  const [stage, setStage] = useState<"ready" | "rolling" | "done">("ready");
  const table = useRef<HTMLDivElement>(null);
  const stop = useRef<() => void>(undefined);
  useEffect(() => () => stop.current?.(), []);
  const shown = Array.from({ length: many }, (_, i) => values[i] ?? 1);
  const total = shown.reduce((sum, n) => sum + n, 0);
  const said = stage === "rolling" ? words.rolling : stage === "done" ? words.rolled(shown, total) : words.ready;
  const line = useJump<HTMLSpanElement, string>(said, arriveFrom);

  const roll = async () => {
    if (stage === "rolling" || disabled) return;
    let open = true;
    const quick = prefersReducedMotion();
    const running: Animation[] = [];
    let frame = 0;
    const clocks: ReturnType<typeof setTimeout>[] = [];
    const end = () => {
      open = false;
      clocks.forEach(clearTimeout);
      cancelAnimationFrame(frame);
      running.forEach((one) => one.cancel());
    };
    stop.current = end;
    setStage("rolling");
    if (sound) play("dice");
    const dice = quick ? [] : [...(table.current?.children ?? [])].map((die, i) => {
      const rest = poseOf(shown[i]!, leans[i]!);
      return { body: die.children[1]!, shadow: die.children[0]!, way: i % 2 ? -1 : 1, rest, now: rest, land: undefined as { from: DiePose; to: DiePose; start?: number; long: number } | undefined };
    });
    const animate = (node: Element, frames: Keyframe[], options: KeyframeAnimationOptions) => {
      const one = node.animate(frames, options);
      running.push(one);
      return one;
    };
    // they turn in the air for as long as the answer takes
    dice.forEach(({ body }) => animate(body, [{ translate: "0 0", easing: "ease-out" }, { translate: "0 -38%", easing: "ease-in" }, { translate: "0 0" }], { duration: LOOP, iterations: Infinity }));
    let begin: number | undefined = undefined;
    const step = (time: number) => {
      begin ??= time;
      for (const die of dice) {
        const { land, rest, way, body } = die;
        if (land) {
          land.start ??= time;
          const t = 1 - (1 - Math.min(1, (time - land.start) / land.long)) ** 2.2;
          const between = (key: keyof DiePose) => land.from[key] + (land.to[key] - land.from[key]) * t;
          die.now = { x: between("x"), y: between("y"), lean: between("lean") };
        } else {
          const turned = (360 * (time - begin)) / LOOP;
          die.now = { ...rest, x: rest.x + turned, y: rest.y + turned * way };
        }
        show(body, die.now);
      }
      frame = requestAnimationFrame(step);
    };
    if (!quick) frame = requestAnimationFrame(step);
    try {
      const next = await (onRoll?.() ?? Array.from({ length: many }, anyFace));
      if (!open) return;
      const final = Array.from({ length: many }, (_, i) => face(next[i]));
      const tilt = askew.map(() => Math.round(Math.random() * 22) - 11);
      const finish = () => {
        if (!open) return;
        end();
        dice.forEach(({ body }, i) => show(body, poseOf(final[i]!, tilt[i]!)));
        setStage("done");
        onDone?.(final, final.reduce((sum, n) => sum + n, 0));
      };
      // from exactly where they are now to the right face, slower and slower, one after the other
      dice.forEach((die, i) => {
        const { body, shadow, way, now } = die;
        const to = poseOf(final[i]!, tilt[i]!);
        to.x += 360 * Math.ceil((now.x + 400 - to.x) / 360);
        to.y += 360 * way * Math.ceil(((now.y - to.y) * way + 220) / 360);
        die.land = { from: now, to, long: (THROW + i * 110) * 0.86 };
        const high = getComputedStyle(body).translate;
        const options = { duration: THROW + i * 110, fill: "forwards" } as const;
        const side = `${-way * (6 + ((i * 5) % 7))}%`;
        animate(body, [{ translate: high === "none" ? "0 0" : high, easing: "ease-out" }, { translate: `${side} -58%`, offset: 0.2, easing: "ease-in" }, { translate: "0 0", offset: 0.42, easing: "ease-out" }, { translate: "0 -22%", offset: 0.56, easing: "ease-in" }, { translate: "0 0", offset: 0.7, easing: "ease-out" }, { translate: "0 -6%", offset: 0.78, easing: "ease-in" }, { translate: "0 0", offset: 0.86 }, { translate: "0 0" }], options);
        animate(shadow, [{ scale: 0.9, opacity: 0.8 }, { scale: 0.6, opacity: 0.4, offset: 0.2, easing: "ease-in" }, { scale: 1, opacity: 1, offset: 0.42, easing: "ease-out" }, { scale: 0.82, opacity: 0.7, offset: 0.56, easing: "ease-in" }, { scale: 1, opacity: 1, offset: 0.7 }, { scale: 1, opacity: 1 }], options);
      });
      setValues(final);
      setLeans(tilt);
      if (quick) return finish();
      if (sound) clocks.push(setTimeout(() => play("drop"), THROW * 0.42));
      // a clock, because a page in the background gets no frames
      clocks.push(setTimeout(finish, THROW + (many - 1) * 110));
    } catch (error) {
      if (open) {
        end();
        dice.forEach(({ body, rest }) => show(body, rest));
        setStage("ready");
      }
      reportError(error);
    }
  };
  return (
    <div data-jiab="dice" className={cn("grid w-full max-w-sm justify-items-center gap-4", className)}>
      <div className="surface-hills grid min-h-52 w-full place-items-center rounded-[1.625rem] border-3 border-edge px-4 pt-13 pb-8 shadow-[inset_0_8px_0_rgb(18_15_38/0.12)] pattern-dots">
        <div ref={table} aria-hidden="true" className={cn("flex flex-wrap items-center justify-center gap-x-8 gap-y-8", many > 3 ? "max-w-76 [--s:3.75rem]" : "[--s:5rem]")}>
          {shown.map((n, i) => (
            <span key={i} className="relative block size-(--s)">
              <span className="absolute inset-x-[-4%] -bottom-[24%] h-[34%] rounded-[50%] bg-dark/22" />
              <Die pose={poseOf(n, leans[i]!)} up={n} tone={tone} />
            </span>
          ))}
        </div>
      </div>
      <p aria-live="polite" className="min-h-10 text-center">
        <span ref={line} lang={langOf(said)} className={cn("inline-block rounded-full border-3 px-4 py-1 text-label leading-snug font-bold text-balance tabular-nums", stage === "done" ? "border-edge bg-coin text-on-tone" : "border-transparent bg-panel-soft text-ink contrast-line")}>{said}</span>
      </p>
      <Button sound={false} disabled={disabled} aria-disabled={stage === "rolling" || undefined} onClick={roll}>{words.roll}</Button>
    </div>
  );
}

function Die({ pose, up, tone }: { pose: DiePose; up: number; tone: keyof typeof tones }) {
  const [fill, shade, ink] = tones[tone];
  const { core, sides } = drawDie(pose);
  return (
    <svg viewBox="-50 -50 100 100" className="absolute inset-0 size-full overflow-visible">
      <path d={core} className="fill-dark stroke-dark" strokeWidth={ROUND * 2 + 13} strokeLinejoin="round" />
      {/* the round edges, between the face and the sides */}
      <path d={core} strokeWidth={ROUND * 2} strokeLinejoin="round" style={{ fill: shade, stroke: shade }} />
      {sides.map((side, i) => (
        <g key={i} transform={side ?? undefined} style={{ visibility: side ? "visible" : "hidden" }}>
          <rect x={-41} y={-41} width={82} height={82} rx={26} className="moving:transition-[fill] moving:duration-300" style={{ fill: i + 1 === up ? fill : `color-mix(in oklab, ${fill}, ${shade} 55%)` }} />
          {dots[i + 1]!.map(([x, y]) => <circle key={`${x} ${y}`} cx={x - 50} cy={y - 50} r={i ? 8.5 : 13} style={{ fill: !i && tone === "paper" ? "#e5484d" : ink }} />)}
        </g>
      ))}
    </svg>
  );
}
