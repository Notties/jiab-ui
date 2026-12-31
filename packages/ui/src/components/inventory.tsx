"use client";
import { useEffect, useId, useRef, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { StarIcon } from "../icons";
import { cn } from "../lib/cn";
import { gridStep } from "../lib/game";
import { langOf } from "../lib/lang";
import { rarities, type Rarity } from "../lib/rarity";
import { useSound } from "../lib/sound";
import { useControlled } from "../lib/use-controlled";
import { arriveFrom, swell, useJump } from "../lib/use-jump";
import { Tag } from "./tag";

export interface InventoryItem {
  /** Tells the items apart. */
  id: string;
  /** Its name. */
  name: string;
  /** Its picture. */
  art: ReactNode;
  /** How many there are. One is not written. */
  count?: number;
  /** Brings a color and one to three stars. */
  rarity?: Rarity;
  /** What it does, in one line. */
  text?: ReactNode;
  /** A small mark for something nobody has looked at yet. */
  fresh?: boolean;
}

const defaultLabels = {
  common: "Common",
  special: "Special",
  rare: "Rare",
  fresh: "new",
  count: (n: number) => `${n} of them`,
  room: (used: number, size: number) => `${used} of ${size}`,
};

export interface InventoryProps<T extends InventoryItem = InventoryItem> {
  /** Name of the bag, shown on top. */
  label: ReactNode;
  /** What is in it. */
  items: readonly T[];
  /** How many places it has. */
  size?: number;
  /** How many side by side. The same on every screen, so people remember where things are. */
  columns?: number;
  /** The id of the item that is picked up, when you keep it yourself. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  /** Buttons for the picked item, such as Eat and Give away. */
  actions?: (item: T) => ReactNode;
  /** Shown while nothing is picked. */
  children?: ReactNode;
  /** Every word it says, to translate it. */
  labels?: Partial<typeof defaultLabels>;
  className?: string;
}

/** A bag with places for things. Pick one to see what it does. */
export function Inventory<T extends InventoryItem>({ label, items, size = 12, columns = 4, value, defaultValue = "", onValueChange, actions, children, labels, className }: InventoryProps<T>) {
  const words = { ...defaultLabels, ...labels };
  const id = useId();
  const play = useSound();
  const [picked, setPicked] = useControlled(value, defaultValue, onValueChange);
  const item = items.find((one) => one.id === picked);
  const grid = useRef<HTMLDivElement>(null);
  const shown = useJump<HTMLDivElement, string | undefined>(item?.id, arriveFrom);
  // the last one is used up and its buttons go away with it, so the keyboard goes back to the bag
  const inside = useRef(false);
  const gone = Boolean(picked) && !item;
  useEffect(() => {
    if (gone && inside.current) grid.current?.querySelector("input")?.focus({ preventScroll: true });
    inside.current = false;
  }, [gone, grid]);
  const places = Math.max(size, items.length);
  const pick = (next: T, i: number) => {
    play("pick", i % 5);
    setPicked(next.id);
  };
  // left and right would work by themselves, up and down need to know how wide the bag is
  const walk = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!/^(Arrow|Home$|End$)/.test(event.key) || event.ctrlKey || event.metaKey || event.altKey) return;
    const inputs = [...event.currentTarget.querySelectorAll("input")];
    const from = inputs.indexOf(event.target as HTMLInputElement);
    if (from < 0) return;
    event.preventDefault();
    const to = gridStep(event.key, from, inputs.length, columns);
    if (to === from) return;
    inputs[to]!.focus();
    pick(items[to]!, to);
  };
  return (
    <div data-jiab="inventory" className={cn("@container surface-panel raised w-full rounded-[1.625rem] p-3.5", className)}>
      <div className="mb-3 flex items-center justify-between gap-3 px-1">
        <b id={id} lang={langOf(label)} className="text-title leading-tight">{label}</b>
        <span className={cn("flex-none rounded-full px-3 py-1 text-note leading-tight font-bold tabular-nums", items.length >= size ? "bg-coin text-on-tone" : "bg-panel-deep text-ink")}>{words.room(items.length, size)}</span>
      </div>
      <div className="grid gap-3.5 @lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div ref={grid} role="radiogroup" aria-labelledby={id} onKeyDown={walk} className="relative isolate grid content-start gap-2" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
          {items.map((one, i) => <Place key={one.id} item={one} words={words} name={id} picked={one.id === picked} first={!item && i === 0} onPick={() => pick(one, i)} />)}
          {Array.from({ length: places - items.length }, (_, i) => <span key={i} aria-hidden="true" className="aspect-square rounded-[1.125rem] bg-panel-soft shadow-[inset_0_4px_0_var(--jiab-panel-deep)] contrast-more:shadow-[inset_0_0_0_2px_var(--jiab-outline)]" />)}
        </div>
        <div aria-live="polite" onFocus={() => (inside.current = true)} onBlur={(event) => (inside.current = !event.relatedTarget)} className="grid min-h-44 rounded-[1.25rem] bg-paper p-3.5 text-ink contrast-line">
          {item ? (
            <div ref={shown} className="grid content-start justify-items-center gap-2 text-center">
              <span aria-hidden="true" className="art-bands grid h-24 w-full place-items-center rounded-2xl [&>*]:h-20 [&>*]:w-auto color-icon:size-20" style={{ "--art": rarities[item.rarity ?? "common"].color } as CSSProperties}>{item.art}</span>
              <b lang={langOf(item.name)} className="text-label leading-tight text-balance">{item.name}</b>
              {item.rarity && <Tag variant={item.rarity} icon={Array.from({ length: rarities[item.rarity].stars }, (_, i) => <StarIcon key={i} />)}>{words[item.rarity]}</Tag>}
              {item.text && <span className="text-body text-pretty text-ink-soft">{item.text}</span>}
              {actions && <div className="mt-1 flex w-full flex-wrap justify-center gap-2.5">{actions(item)}</div>}
            </div>
          ) : (
            <div className="grid place-content-center justify-items-center text-center text-body text-balance text-ink-soft">{children ?? "Pick something to see what it does."}</div>
          )}
        </div>
      </div>
    </div>
  );
}

function Place({ item, words, name, picked, first, onPick }: { item: InventoryItem; words: typeof defaultLabels; name: string; picked: boolean; first: boolean; onPick: () => void }) {
  const { art, count = 1, rarity, fresh } = item;
  const number = useJump<HTMLSpanElement, number>(count, swell);
  const said = [item.name, count > 1 && words.count(count), rarity && words[rarity], fresh && words.fresh].filter(Boolean).join(", ");
  return (
    <label
      className="group/thing relative grid aspect-square cursor-pointer place-items-center rounded-[1.125rem] border-3 border-edge bg-bright shadow-[0_3px_0_var(--thing,var(--jiab-lip))] has-focus-visible:focus-ring [--ring-offset:4px]"
      style={rarity && ({ "--thing": rarities[rarity].color, backgroundColor: `color-mix(in oklab, ${rarities[rarity].color} 38%, var(--jiab-bright))` } as CSSProperties)}
    >
      <input type="radio" name={name} checked={picked} aria-label={said} tabIndex={picked || first ? 0 : -1} onChange={onPick} className="absolute inset-0 size-full cursor-pointer opacity-0" />
      <span aria-hidden="true" className={cn("pointer-events-none grid size-[74%] place-items-center [&>*]:size-full [&>*]:object-contain moving:gentle", picked ? "scale-116 moving:springing" : "moving:group-hover/thing:-translate-y-0.75 moving:group-hover/thing:-rotate-6 moving:group-active/thing:scale-90")}>{art}</span>
      {rarity && (
        <span aria-hidden="true" className="pointer-events-none absolute top-1 left-1 flex text-dark night:text-white [&>svg]:size-3 [&>svg:not(:first-child)]:-ml-0.5">
          {Array.from({ length: rarities[rarity].stars }, (_, i) => <StarIcon key={i} />)}
        </span>
      )}
      {count > 1 && <span ref={number} aria-hidden="true" className="pointer-events-none absolute -right-1 -bottom-1 z-1 min-w-6.5 rounded-full border-2 border-dark/15 bg-white px-1.5 text-center text-note leading-snug font-bold text-dark tabular-nums">{count}</span>}
      <span aria-hidden="true" className={cn("pointer-events-none absolute -inset-1.25 rounded-[1.25rem] border-4 border-main shadow-[0_3px_0_var(--jiab-main-lip)] [--snap:1.14] snaps", picked && "snaps-on")} />
      {fresh && !picked && <span aria-hidden="true" className="pointer-events-none absolute -top-1 -right-1 z-1 size-4.5 rounded-full border-3 border-edge bg-stop" />}
    </label>
  );
}
