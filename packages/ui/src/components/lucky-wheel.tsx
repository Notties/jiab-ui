"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { sliceOnTop, wheelStop } from "../lib/game";
import { langOf } from "../lib/lang";
import { prefersReducedMotion } from "../lib/motion";
import { useSound } from "../lib/sound";
import { arriveFrom, jump, useJump } from "../lib/use-jump";
import { pressLook } from "./tone";

export interface WheelSlice {
  /** Tells the slices apart. */
  id: string;
  /** What you win there. Keep it short. */
  label: string;
  /** Its picture. */
  art?: ReactNode;
  /** Any light CSS color. By default the slices take turns. */
  color?: string;
}

const defaultLabels = {
  spin: "Spin",
  ready: "What will it be?",
  wait: "Round and round",
  won: (name: string) => `You got ${name}!`,
};

export interface LuckyWheelProps<T extends WheelSlice = WheelSlice> {
  /** What the wheel is for. Read out. */
  label: string;
  /** Two to twelve slices, clockwise. All are the same size, so tell people when the chances are not. */
  slices: readonly T[];
  /** Called when somebody spins. Give back the id of the slice it stops on, or a promise of it. Give back `null` to stop without one. */
  onSpin: () => string | null | Promise<string | null>;
  /** Called once when it stands still. */
  onDone?: (slice: T) => void;
  /** Nobody can spin now. */
  disabled?: boolean;
  /** Every word it says, to translate it. */
  labels?: Partial<typeof defaultLabels>;
  /** A tick for every slice that goes by. */
  sound?: boolean;
  className?: string;
}

const colors = ["var(--jiab-coin)", "var(--jiab-special)", "var(--jiab-rare)", "var(--jiab-go)", "var(--jiab-common)"];
/** Next to each other two slices never have the same color, also the last and the first. */
const colorOf = (i: number, count: number) => colors[i === count - 1 && i % colors.length === 0 ? 2 : i % colors.length]!;

/** Degrees in a second while it turns, seconds until it does, and how suddenly it slows down. */
const [SPEED, START, SLOW] = [620, 0.35, 2.2];
const spot = (degrees: number, r: number) => `${(Math.sin((degrees * Math.PI) / 180) * r).toFixed(2)} ${(-Math.cos((degrees * Math.PI) / 180) * r).toFixed(2)}`;

/** Spin it, and it stops where your site says. */
export function LuckyWheel<T extends WheelSlice>({ label, slices, onSpin, onDone, disabled = false, labels, sound = true, className }: LuckyWheelProps<T>) {
  const words = { ...defaultLabels, ...labels };
  const play = useSound();
  const [stage, setStage] = useState<"ready" | "turning" | "done">("ready");
  const [won, setWon] = useState<T | null>(null);
  const wheel = useRef<HTMLDivElement>(null);
  const pin = useRef<SVGSVGElement>(null);
  const angle = useRef(0);
  const stop = useRef<() => void>(undefined);
  useEffect(() => () => stop.current?.(), []);
  const count = slices.length;
  const step = 360 / count;
  const said = stage === "turning" ? words.wait : won ? words.won(won.label) : words.ready;
  const line = useJump<HTMLSpanElement, string>(said, arriveFrom);

  const turnTo = (to: number) => {
    const before = sliceOnTop(angle.current, count);
    angle.current = to;
    if (wheel.current) wheel.current.style.rotate = `${to}deg`;
    const now = sliceOnTop(to, count);
    if (now === before) return;
    if (sound) play("spin", now);
    jump(pin.current, [{ rotate: "-20deg" }, { rotate: "0deg" }], 130);
  };

  const spin = async () => {
    if (disabled || stage === "turning" || !count) return;
    let [open, frame, last] = [true, 0, 0];
    let plan: { from: number; far: number; start: number; long: number } | undefined = undefined;
    let clock: ReturnType<typeof setTimeout> | undefined = undefined;
    const end = () => {
      open = false;
      cancelAnimationFrame(frame);
      clearTimeout(clock);
    };
    stop.current = end;
    setStage("turning");
    setWon(null);
    const quick = prefersReducedMotion();
    const [begin, first] = [performance.now(), angle.current];
    const run = (now: number) => {
      if (!open) return;
      if (plan) {
        const t = Math.min(1, Math.max(0, (now - plan.start) / plan.long));
        turnTo(plan.from + plan.far * (1 - (1 - t) ** SLOW));
      } else {
        const t = Math.max(0, now - begin) / 1000;
        turnTo(first + SPEED * (t < START ? (t * t) / (2 * START) : t - START / 2));
      }
      last = now;
      frame = requestAnimationFrame(run);
    };
    if (!quick) frame = requestAnimationFrame(run);
    let slice = -1;
    try {
      const [id] = await Promise.all([onSpin(), new Promise((done) => setTimeout(done, quick ? 0 : START * 1000 + 60))]);
      slice = slices.findIndex((one) => one.id === id);
    } catch (error) {
      reportError(error);
    }
    if (!open) return;
    const to = wheelStop(angle.current, Math.max(0, slice), count, 720, slice < 0 ? 0 : (Math.random() - 0.5) * 0.7);
    const land = () => {
      if (!open) return;
      end();
      angle.current = to;
      if (wheel.current) wheel.current.style.rotate = `${to}deg`;
      const winner = slices[slice];
      setWon(winner ?? null);
      setStage(winner ? "done" : "ready");
      if (!winner) return;
      if (sound) play("tada");
      onDone?.(winner);
    };
    if (quick) return land();
    // it slows down from exactly as fast as it is, so nobody sees the moment the answer came
    plan = { from: angle.current, far: to - angle.current, start: last, long: ((SLOW * (to - angle.current)) / SPEED) * 1000 };
    // a page in the background gets no frames, so the clock ends it
    clock = setTimeout(land, plan.long + 40);
  };

  return (
    <section data-jiab="lucky-wheel" aria-label={label} className={cn("grid w-full max-w-md justify-items-center gap-4", className)}>
      <div className="@container relative aspect-square w-full">
        <svg viewBox="-104 -104 208 208" aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
          <circle r={102} cy={5} style={{ fill: "var(--jiab-lip)" }} />
          <circle r={100} className="fill-bold stroke-edge" strokeWidth={5} />
          {Array.from({ length: 16 }, (_, i) => {
            const [cx, cy] = spot(i * 22.5 + 11.25, 93).split(" ");
            return <circle key={i} cx={cx} cy={cy} r={3} className={cn("fill-white", stage !== "ready" && "moving:animate-blink", i % 2 && "fill-coin")} style={{ animationDuration: stage === "done" ? "420ms" : "800ms", animationDelay: `${(i % 2) * -210}ms` }} />;
          })}
        </svg>
        <div ref={wheel} className="absolute inset-[7.7%] rounded-full will-change-[rotate]">
          <svg viewBox="-100 -100 200 200" aria-hidden="true" className="absolute inset-0 size-full">
            <circle r={99} className="fill-white night:fill-dark" />
            {slices.map((slice, i) => (
              <path
                key={slice.id}
                d={count === 1 ? "M0-99A99 99 0 1 1-.1-99z" : `M0 0L${spot((i - 0.5) * step, 99)}A99 99 0 ${step > 180 ? 1 : 0} 1 ${spot((i + 0.5) * step, 99)}z`}
                stroke="#fff"
                strokeWidth={3}
                strokeLinejoin="round"
                className={cn("moving:transition-opacity moving:duration-300", won && won.id !== slice.id && "opacity-45 night:opacity-65")}
                style={{ fill: slice.color ?? colorOf(i, count) }}
              />
            ))}
          </svg>
          <ul>
            {slices.map((slice, i) => (
              <li key={slice.id} className="absolute bottom-1/2 left-1/2 flex h-[47%] origin-bottom flex-col items-center gap-[1cqw] text-center leading-tight font-bold text-on-tone" style={{ width: `${Math.min(44, Math.sin(Math.PI / Math.max(3, count)) * 74)}%`, translate: "-50% 0", rotate: `${i * step}deg`, fontSize: `clamp(0.75rem, ${count > 8 ? 4.2 : count > 6 ? 4 : 4.6}cqw, 1.25rem)` }}>
                {slice.art && <span aria-hidden="true" className={cn("grid flex-none place-items-center [&>*]:size-full [&>*]:object-contain", count > 8 ? "size-[11cqw]" : "size-[14.5cqw]", won?.id === slice.id && "moving:animate-pop")}>{slice.art}</span>}
                <span lang={langOf(slice.label)} className={cn("text-balance", !slice.art && "pt-[4cqw]")}>{slice.label}</span>
              </li>
            ))}
          </ul>
        </div>
        {/* the pin flips at every slice that goes by */}
        <svg ref={pin} viewBox="0 0 40 52" aria-hidden="true" className="absolute top-[-3.5%] left-1/2 z-1 w-[11%] origin-[50%_30%] -translate-x-1/2 overflow-visible">
          <path d="M20 48C16 36 5 30 5 18A15 15 0 0 1 35 18C35 30 24 36 20 48z" className="fill-stop stroke-dark" strokeWidth={5} strokeLinejoin="round" />
          <circle cx={20} cy={18} r={5.5} fill="#fff" className="stroke-dark" strokeWidth={3} />
        </svg>
        <span className="absolute inset-0 m-auto grid size-[27%] place-items-center">
          <button type="button" aria-disabled={disabled || stage === "turning" || undefined} onClick={spin} lang={langOf(words.spin)} className={cn("size-full rounded-full text-[clamp(1rem,6cqw,1.625rem)] leading-tight font-bold", disabled ? "cursor-default border-3 border-panel-deep bg-panel-soft text-ink-soft focus-visible:focus-ring" : pressLook("primary"))}>
            {words.spin}
          </button>
        </span>
      </div>
      <p aria-live="polite" className="min-h-11 text-center">
        <span ref={line} lang={langOf(said)} className={cn("inline-block rounded-full border-3 px-4 py-1 text-label leading-snug font-bold text-balance", won ? "border-edge bg-coin text-on-tone" : "border-transparent bg-panel-soft text-ink contrast-line")}>{said}</span>
      </p>
    </section>
  );
}
