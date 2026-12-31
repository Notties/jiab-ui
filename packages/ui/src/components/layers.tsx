"use client";
import type { ReactNode } from "react";
import { ChickColorIcon } from "../color-icons";
import { cn } from "../lib/cn";
import { langOf } from "../lib/lang";
import { useSound } from "../lib/sound";
import { BoardFrame, boardLabels, StoryKeys, storyLabels, useBoard, useStory } from "./board";

const defaultLabels = { ...storyLabels, ...boardLabels };

export interface LayerItem {
  /** Its real name, such as React. */
  name: string;
  /** A small picture beside it. */
  icon?: ReactNode;
}

export interface Layer {
  /** What this layer is for, such as “What people see”. */
  name: string;
  /** One or two sentences about it. */
  text?: ReactNode;
  /** Its picture. */
  icon?: ReactNode;
  /** What is in it. */
  items?: readonly LayerItem[];
  /** Its color. By default each layer gets another one. */
  color?: "common" | "coin" | "go" | "rare" | "special" | "stop";
}

export interface LayersProps {
  /** What is built like this, such as “Our app”. */
  label: string;
  /** One or two sentences, before the first layer. */
  children?: ReactNode;
  /** The layers, from top to bottom. */
  layers: readonly Layer[];
  /** What the board is made of. */
  board?: "dots" | "plain";
  /** Who explains it. By default a chick. `null` for nobody. */
  guide?: ReactNode;
  /** Called with the number of the layer, counted from 0, and -1 for none. */
  onStep?: (layer: number) => void;
  /** Every word it says, to translate it. */
  labels?: Partial<typeof defaultLabels>;
  /** A soft sound for each layer. */
  sound?: boolean;
  className?: string;
}

const colors = { special: "bg-special", coin: "bg-coin", go: "bg-go", common: "bg-common", rare: "bg-rare", stop: "bg-stop" };
const order = Object.keys(colors) as (keyof typeof colors)[];
const lips = { special: "[--tone:var(--jiab-special)]", coin: "[--tone:var(--jiab-coin)]", go: "[--tone:var(--jiab-go)]", common: "[--tone:var(--jiab-common)]", rare: "[--tone:var(--jiab-rare)]", stop: "[--tone:var(--jiab-stop)]" };

/** What stands on what, as the layers of a cake. */
export function Layers({ label, children, layers, board: look = "dots", guide = <ChickColorIcon look="sticker" />, onStep, labels, sound = true, className }: LayersProps) {
  const words = { ...defaultLabels, ...labels };
  const board = useBoard();
  const play = useSound();
  const story = useStory(layers.map(({ name, text }) => ({ title: name, text })), { sound, onStep });
  const { step } = story;
  return (
    <BoardFrame
      name="layers"
      label={label}
      scroller={board.scroller}
      canvas={board.canvas}
      look={look}
      words={words}
      sound={sound}
      busy={layers.length > 0}
      guide={guide}
      notes={[{ key: "start", title: label, text: children }, ...layers.map(({ name, text }, n) => ({ key: `layer ${n}`, title: name, text, n }))]}
      shown={step < 0 ? "start" : `layer ${step}`}
      live={layers[step] ? `${words.step(step + 1, layers.length)}: ${layers[step].name}` : ""}
      className={className}
      keys={layers.length > 0 && <StoryKeys story={story} total={layers.length} words={words} />}
    >
      <ol className="mx-auto flex max-w-3xl flex-col px-5 pt-7 pb-9 @lg:px-9">
        {layers.map(({ name, icon, items = [], color }, n) => {
          const tone = color ?? order[n % order.length]!;
          const chosen = n === step;
          return (
            <li key={name} className={cn("springy-holder relative rounded-[1.75rem] text-on-tone [--lip-size:12px] [--lip:color-mix(in_oklab,var(--tone),var(--jiab-on-tone)_26%)]", n > 0 && "-mt-1", colors[tone], lips[tone], "key", chosen && "outline-4 outline-offset-2 outline-main")} style={{ zIndex: layers.length - n }}>
              <button
                type="button"
                data-press=""
                aria-pressed={chosen}
                onClick={() => {
                  if (!chosen) return story.stop(n);
                  story.setPlaying(false);
                  story.setStep(-1);
                  onStep?.(-1);
                  if (sound) play("off");
                }}
                // the layer above hangs over this one a little
                className={cn("key-area flex min-h-20 w-full cursor-pointer flex-wrap items-center gap-x-3 gap-y-2.5 rounded-[1.75rem] px-4 pb-3.5 text-left select-none focus-visible:focus-ring", n > 0 ? "pt-6" : "pt-3.5")}
              >
                {icon && <span aria-hidden="true" className="block size-13 flex-none [&>*]:size-full">{icon}</span>}
                <b lang={langOf(name)} className="min-w-0 flex-1 text-lead leading-tight text-balance">{name}</b>
                {items.length > 0 && (
                  <span className="flex w-full flex-wrap gap-2 @lg:w-auto @lg:max-w-[60%] @lg:justify-end">
                    {items.map((item) => (
                      <span key={item.name} lang={langOf(item.name)} className="flex min-h-9 items-center gap-1.5 rounded-full border-2 border-edge bg-paper px-3 text-note font-bold text-ink [&>svg]:size-6">{item.icon}{item.name}</span>
                    ))}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ol>
    </BoardFrame>
  );
}
