"use client";
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ColorIcon, type Paint } from "../color-icons/icon";
import { StarIcon } from "../icons";
import { cn } from "../lib/cn";
import { langOf } from "../lib/lang";
import { prefersReducedMotion } from "../lib/motion";
import { rarities, type Rarity } from "../lib/rarity";
import { useSound } from "../lib/sound";
import { jump } from "../lib/use-jump";
import { Confetti } from "./confetti";
import { eggWhole, paintedBottom, paintedCap } from "./egg-art";
import { Tag } from "./tag";
import { pressLook } from "./tone";

export interface EggPrize {
  /** What it is. */
  name: string;
  /** Its picture. */
  art: ReactNode;
  /** Brings a color, one to three stars and its own sound. */
  rarity?: Rarity;
  /** One line more. */
  text?: ReactNode;
}

const defaultLabels = {
  turn: "Turn",
  ready: "What will it be?",
  wait: "Here it comes",
  drop: "There it is!",
  egg: "Open it",
  got: (name: string) => `You got ${name}`,
  common: "Common",
  special: "Special",
  rare: "Rare",
};

export interface EggMachineProps<T extends EggPrize = EggPrize> {
  /** Name of the machine, on its front. */
  label: ReactNode;
  /** Called when somebody turns the knob. Give back what is in the egg, or a promise of it. Give back `null` when there is no egg, and it is ready again. */
  onTurn: () => T | null | Promise<T | null>;
  /** Called when the egg is open. */
  onOpen?: (prize: T) => void;
  /** What a turn costs, next to the knob. */
  price?: ReactNode;
  /** Colors of the eggs. */
  eggs?: readonly Paint[];
  /** The knob is stuck, for example without a coin. */
  disabled?: boolean;
  /** Every word it says, to translate it. */
  labels?: Partial<typeof defaultLabels>;
  /** The rattle, the egg and the prize. */
  sound?: boolean;
  className?: string;
}

/** Where the eggs lie in the glass, the ones at the back first: x, y and how they lie. */
const pile = [
  [94, 82, -18], [128, 78, 24], [66, 104, 30], [160, 102, -26], [112, 106, 8],
  [50, 132, -14], [82, 130, 40], [142, 130, -38], [174, 130, 16], [114, 136, -6],
  [72, 156, 12], [104, 160, -28], [136, 158, 20], [164, 154, -12],
] as const;
/** The first ones lie on top. One of them is the egg that comes out. */
const ON_TOP = 5;

const fall: Keyframe[] = [{ translate: "-8% -150%", rotate: "-140deg", easing: "ease-in" }, { translate: "0 0", rotate: "12deg", offset: 0.4 }, { translate: "2% -20%", rotate: "20deg", offset: 0.58, easing: "ease-in" }, { translate: "0 0", rotate: "-6deg", offset: 0.76 }, { translate: "0 -4%", offset: 0.86, easing: "ease-in" }, { translate: "0 0", rotate: "0deg" }];
/** The card comes out of the egg and grows on its way up. */
const rise: Keyframe[] = [{ translate: "22% 85%", scale: 0.12, opacity: 0.4 }, { translate: "0 -4%", scale: 1.05, opacity: 1, offset: 0.68 }, { translate: "0 0", scale: 1 }];
const flip: Keyframe[] = [{ transform: "none" }, { transform: "translate(18%, -46%) rotate(50deg)", offset: 0.4 }, {}];

/** Turn the knob, an egg falls out, and something is in it. */
export function EggMachine<T extends EggPrize>({ label, onTurn, onOpen, price, eggs = ["pink", "gold", "blue", "green", "lilac"], disabled = false, labels, sound = true, className }: EggMachineProps<T>) {
  const words = { ...defaultLabels, ...labels };
  const id = useId();
  const play = useSound();
  const [turns, setTurns] = useState(0);
  const [stage, setStage] = useState<"ready" | "turning" | "egg" | "open">("ready");
  const [prize, setPrize] = useState<T | null>(null);
  const root = useRef<HTMLElement>(null);
  const knob = useRef<HTMLButtonElement>(null);
  const egg = useRef<HTMLButtonElement>(null);
  const glass = useRef<SVGGElement>(null);
  const [shell, card, cap] = [useRef<HTMLSpanElement>(null), useRef<HTMLDivElement>(null), useRef<HTMLSpanElement>(null)];
  const here = useRef(true);
  useEffect(() => {
    here.current = true;
    return () => { here.current = false; };
  }, []);

  const busy = stage === "turning";
  const say = (name: Parameters<typeof play>[0]) => sound && play(name);
  const turn = async () => {
    if (busy || stage === "egg" || disabled) return;
    setTurns(turns + 1);
    setStage("turning");
    say("shake");
    const quick = prefersReducedMotion();
    try {
      const [next] = await Promise.all([onTurn(), new Promise((done) => setTimeout(done, quick ? 0 : 1000))]);
      if (!here.current) return;
      setPrize(next);
      setStage(next ? "egg" : "ready");
      if (next) say("drop");
    } catch (error) {
      if (here.current) setStage("ready");
      reportError(error);
    }
  };
  const open = () => {
    if (!prize) return;
    setStage("open");
    say("crack");
    if (sound) setTimeout(() => play(prize.rarity === "rare" ? "reward" : prize.rarity === "special" ? "sparkle" : "claim"), 160);
    onOpen?.(prize);
  };
  // the eggs tumble while the knob turns, every one in its own time, and finish their last jump
  useEffect(() => {
    if (!busy || prefersReducedMotion()) return;
    const jumps = [...(glass.current?.children ?? [])].map((one, i) => {
      const [side, high] = [((i * 37) % 21) - 10, 14 + ((i * 29) % 22) + (i < ON_TOP ? 12 : 0)];
      return one.animate(
        [{ transform: "none", easing: "ease-out" }, { transform: `translate(${side}px, ${-high}px) rotate(${side * 5}deg)`, offset: 0.45, easing: "ease-in" }, { transform: `translate(${side / 4}px, 2px) rotate(${side}deg)`, offset: 0.85 }, { transform: "none" }],
        { duration: 380 + ((i * 53) % 170), delay: (i * 41) % 120, iterations: Infinity },
      );
    });
    return () => jumps.forEach((one) => one.effect?.updateTiming({ iterations: Math.floor(one.effect.getComputedTiming().currentIteration ?? 0) + 1 }));
  }, [busy]);
  // the keyboard goes along: to the egg, and back to the knob
  useLayoutEffect(() => {
    const mine = root.current?.contains(document.activeElement) || document.activeElement === document.body;
    if (stage === "egg") {
      jump(shell.current, fall, 820);
      if (mine) egg.current?.focus({ preventScroll: true });
    }
    if (stage === "open") {
      jump(card.current, rise, 520);
      jump(cap.current, flip, 460);
      if (mine) knob.current?.focus({ preventScroll: true });
    }
  }, [stage, shell, card, cap]);

  const toneOf = (i: number) => eggs[(i * 2 + (i >> 2)) % eggs.length] ?? "pink";
  // it is missing in the glass from the moment it is out
  const gone = turns % ON_TOP;
  const out = stage === "egg" || stage === "open";
  const tone = toneOf(gone);
  const rarity = prize?.rarity ?? "common";
  const stuck = disabled || busy || stage === "egg";
  const said = busy ? words.wait : stage === "egg" ? words.drop : words.ready;
  return (
    <section ref={root} data-jiab="egg-machine" aria-labelledby={id} className={cn("grid w-full max-w-80 justify-items-center", className)}>
      <div className="relative z-1 grid min-h-61 w-full items-end justify-items-center">
        <svg viewBox="0 0 240 200" aria-hidden="true" className="col-start-1 row-start-1 -mb-1 block w-[82%] overflow-visible">
          <defs><clipPath id={`${id}g`}><circle cx={120} cy={106} r={92} /></clipPath></defs>
          <circle cx={120} cy={106} r={92} className="fill-[color-mix(in_oklab,var(--jiab-sky-1),#fff_45%)] night:fill-[color-mix(in_oklab,var(--jiab-sky-1),#fff_12%)]" />
          <g ref={glass} clipPath={`url(#${id}g)`}>
            {pile.map(([x, y, lean], i) => (
              <g key={i} style={{ transformBox: "fill-box", transformOrigin: "center" }}>
                <g transform={`rotate(${lean} ${x} ${y})`} opacity={out && i === gone ? 0 : 1}>
                  <ColorIcon drawing={eggWhole} tone={toneOf(i)} x={x - 28} y={y - 28} width={56} height={56} />
                </g>
              </g>
            ))}
          </g>
          <circle cx={120} cy={106} r={92} fill="none" className="stroke-dark" strokeWidth={7} />
          <path d="M44 100A78 78 0 0 1 82 42" fill="none" stroke="#fff" strokeOpacity={0.8} strokeWidth={10} strokeLinecap="round" />
          <path d="M84 20Q84 4 120 4Q156 4 156 20Q156 27 148 27H92Q84 27 84 20z" className="fill-coin stroke-dark" strokeWidth={6} strokeLinejoin="round" />
          <path d="M58 182H182Q190 182 190 190V206H50V190Q50 182 58 182z" className="fill-coin stroke-dark" strokeWidth={6} strokeLinejoin="round" />
        </svg>
        {stage === "open" && prize && (
          <div ref={card} className="surface-paper raised relative col-start-1 row-start-1 grid w-[84%] justify-items-center gap-1 self-end rounded-[1.625rem] px-4 pt-2 pb-3 text-center">
            <span aria-hidden="true" className="grid h-26 w-full place-items-center [&>*]:h-24 [&>*]:w-auto color-icon:size-24" style={{ backgroundImage: `radial-gradient(closest-side, color-mix(in oklab, ${rarities[rarity].color} 85%, transparent), transparent)` }}>{prize.art}</span>
            <b lang={langOf(prize.name)} className="text-title leading-tight text-balance">{prize.name}</b>
            {prize.rarity && <Tag variant={rarity} icon={Array.from({ length: rarities[rarity].stars }, (_, i) => <StarIcon key={i} />)}>{words[rarity]}</Tag>}
            {prize.text && <span className="text-body text-balance text-ink-soft">{prize.text}</span>}
            {rarity === "rare" && <Confetti pieces={26} sound={false} />}
          </div>
        )}
      </div>
      <div className="surface-bold raised relative grid w-full gap-3 rounded-[1.875rem] p-4 pattern-dots">
        <b id={id} lang={langOf(label)} className="text-center text-title leading-tight text-balance">{label}</b>
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
          <div className="grid justify-items-center gap-2.5">
            <button
              ref={knob}
              id={`${id}k`}
              type="button"
              aria-disabled={stuck || undefined}
              onClick={turn}
              className={cn("size-26 rounded-full", disabled ? "cursor-default border-3 border-panel-deep bg-panel-soft text-ink-soft focus-visible:focus-ring" : cn(pressLook("coin"), "[--lip-size:6px]"), stuck && "cursor-default")}
            >
              <svg viewBox="0 0 100 100" aria-hidden="true" className="size-full overflow-visible">
                {Array.from({ length: 8 }, (_, i) => <circle key={i} cx={50} cy={8} r={3} transform={`rotate(${i * 45} 50 50)`} className="fill-dark" fillOpacity={0.4} />)}
                {/* the handle goes all the way round */}
                <g className="origin-center moving:transition-[rotate] moving:duration-950 moving:ease-soft" style={{ rotate: `${turns * 360}deg` }}>
                  <path d="M13 50C13 38 21 34 30 35Q50 40 70 35C79 34 87 38 87 50C87 62 79 66 70 65Q50 60 30 65C21 66 13 62 13 50z" fill={disabled ? "none" : "#fff"} className="stroke-dark" strokeWidth={5} strokeLinejoin="round" />
                  <circle cx={50} cy={50} r={11} className={cn("stroke-dark", disabled ? "fill-panel-deep" : "fill-stop")} strokeWidth={5} />
                </g>
              </svg>
            </button>
            <label htmlFor={`${id}k`} lang={langOf(words.turn)} className={cn("flex items-center gap-1.5 rounded-full border-3 border-edge bg-paper px-3.5 py-0.5 text-label leading-snug font-bold text-ink color-icon:size-6", stuck ? "cursor-default" : "cursor-pointer")}>
              {words.turn}
              {price && <span className="flex items-center gap-0.5">{price}</span>}
            </label>
          </div>
          {/* where the egg comes out, with a tray in front of it */}
          <div className="relative h-38 overflow-hidden rounded-t-[4rem] rounded-b-[1.25rem] border-4 border-coin bg-coin">
            <span aria-hidden="true" className="absolute inset-x-0 top-0 bottom-9 rounded-t-[3.75rem] bg-[#1c1433] shadow-[inset_0_14px_0_rgb(0_0_0/0.3)]" />
            {stage === "egg" && (
              <button ref={egg} type="button" onClick={open} className="group/egg absolute inset-0 grid cursor-pointer place-items-center rounded-[inherit] pb-7 focus-visible:focus-ring">
                <span ref={shell} aria-hidden="true" className="block size-28"><ColorIcon drawing={eggWhole} tone={tone} className="size-full origin-[50%_88%] moving:animate-egg moving:[animation-delay:0.9s] moving:group-active/egg:scale-90" /></span>
                <span lang={langOf(words.egg)} className="absolute inset-x-0 bottom-0 z-1 grid h-10 place-items-center text-label leading-none font-bold text-on-tone">{words.egg}</span>
              </button>
            )}
            {stage === "open" && (
              <span aria-hidden="true" className="absolute inset-x-0 bottom-7 mx-auto block size-28 -translate-x-[16%] translate-y-[12%]">
                <ColorIcon drawing={paintedBottom} tone={tone} className="absolute inset-0 size-full" />
                <span ref={cap} className="absolute inset-0 transform-[translate(48%,24%)_rotate(24deg)]"><ColorIcon drawing={paintedCap} tone={tone} className="size-full" /></span>
              </span>
            )}
            <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-10 border-t-4 border-dark bg-coin" />
          </div>
        </div>
      </div>
      <p aria-live="polite" className="mt-4 min-h-10 text-center">
        <span lang={langOf(said)} className="inline-block rounded-full bg-panel-soft px-4 py-1 text-label leading-snug font-bold text-balance text-ink contrast-line">{said}</span>
        <span className="sr-only">{stage === "open" && prize ? words.got(prize.name) + (prize.rarity ? `, ${words[prize.rarity]}` : "") : ""}</span>
      </p>
    </section>
  );
}
