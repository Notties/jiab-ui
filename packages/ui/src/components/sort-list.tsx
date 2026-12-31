"use client";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { GripIcon } from "../icons";
import { cn } from "../lib/cn";
import { langOf } from "../lib/lang";
import { dropPlace, moveItem } from "../lib/move";
import { useControlled } from "../lib/use-controlled";
import { useGlide } from "../lib/use-glide";
import { useSound } from "../lib/sound";
import { Note } from "./field";
import { Label } from "./label";
import { rowArt } from "./list";

const defaultLabels = {
  move: (title: string) => `Move ${title}`,
  moved: (title: string, place: number, total: number) => `${title} is now ${place} of ${total}`,
};

export interface SortItem {
  /** Tells the items apart. */
  id: string;
  /** Its name. */
  title: string;
  /** A second line. */
  text?: ReactNode;
  /** Picture on the left. */
  art?: ReactNode;
  /** A number, a Tag or a small button before the grip. */
  end?: ReactNode;
}

export interface SortListProps<T extends SortItem = SortItem> {
  /** Name of the list, shown on top. */
  label: ReactNode;
  /** The items, in order, when you keep them yourself. */
  items?: readonly T[];
  /** The items at the start. */
  defaultItems?: readonly T[];
  /** Called with all items in their new order. */
  onItemsChange?: (items: T[]) => void;
  /** Shown under the list. */
  hint?: ReactNode;
  /** Writes 1, 2, 3 in front, for when the order means something. */
  numbered?: boolean;
  /** Every word it says, to translate it. */
  labels?: Partial<typeof defaultLabels>;
  className?: string;
}

interface Drag {
  from: number;
  to: number;
  by: number;
  start: number;
  rows: { top: number; height: number }[];
}

/** Put things in order: drag the grip, or focus it and press the arrow keys. */
export function SortList<T extends SortItem>({ label, items, defaultItems = [], onItemsChange, hint, numbered, labels, className }: SortListProps<T>) {
  const words = { ...defaultLabels, ...labels };
  const id = useId();
  const play = useSound();
  const [list, setList] = useControlled<readonly T[]>(items, defaultItems, onItemsChange as (items: readonly T[]) => void);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [said, setSaid] = useState("");
  const { list: box, remember } = useGlide<HTMLOListElement>(list.map((item) => item.id).join("\n"));
  const focusOn = useRef<string | null>(null);

  // a row that moved in the page loses focus, so its grip gets it back
  useEffect(() => {
    if (!focusOn.current) return;
    box.current?.querySelector<HTMLElement>(`[data-grip="${CSS.escape(focusOn.current)}"]`)?.focus();
    focusOn.current = null;
  }, [list, box]);

  const move = (from: number, to: number) => {
    if (to === from || to < 0 || to >= list.length) return false;
    const item = list[from]!;
    if (!drag) play("tick", to / Math.max(1, list.length - 1));
    setList(moveItem(list, from, to));
    setSaid(words.moved(item.title, to + 1, list.length));
    return true;
  };
  const onKeyDown = (event: KeyboardEvent, index: number) => {
    if (event.key === "Escape" && drag) return setDrag(null);
    const to = { ArrowUp: index - 1, ArrowDown: index + 1, Home: 0, End: list.length - 1 }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    if (move(index, to)) focusOn.current = list[index]!.id;
  };
  const lift = (event: PointerEvent<HTMLElement>, index: number) => {
    if (event.button !== 0 || !box.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const rows = [...box.current.children].map((row) => ({ top: (row as HTMLElement).offsetTop, height: (row as HTMLElement).offsetHeight }));
    play("grab");
    setDrag({ from: index, to: index, by: 0, start: event.clientY, rows });
  };
  const pull = (event: PointerEvent) => {
    if (!drag) return;
    const { rows, from } = drag;
    const [first, last, own] = [rows[0]!, rows.at(-1)!, rows[from]!];
    // it stays inside the list
    const by = Math.min(last.top + last.height - own.top - own.height, Math.max(first.top - own.top, event.clientY - drag.start));
    const to = dropPlace(rows, from, by);
    if (to !== drag.to) play("tick", to / Math.max(1, rows.length - 1));
    setDrag({ ...drag, by, to });
  };
  const drop = () => {
    // from your hand it glides into its place
    remember();
    if (drag) {
      play("drop");
      move(drag.from, drag.to);
    }
    setDrag(null);
  };
  /** How far the other rows step aside. */
  const shift = (i: number) => {
    if (!drag || i === drag.from) return drag?.by ?? 0;
    const { rows, from, to } = drag;
    const step = rows.length > 1 ? rows[1]!.top - rows[0]!.top - rows[0]!.height + rows[from]!.height : 0;
    if (i > from && i <= to) return -step;
    return i < from && i >= to ? step : 0;
  };

  return (
    <div className={cn("grid w-full grid-cols-1 gap-2.5", className)}>
      <Label as="span" id={id}>{label}</Label>
      <ol ref={box} data-jiab="sort-list" aria-labelledby={id} className="relative grid grid-cols-1 gap-2 forced-colors:border-0">
        {list.map((item, i) => {
          const held = drag?.from === i;
          return (
            <li
              key={item.id}
              className={cn(
                "flex min-h-16 min-w-0 items-center gap-3 rounded-[1.125rem] border-3 py-1 pr-1 pl-1.5 text-ink",
                held ? "z-1 picked shadow-[0_3px_0_var(--jiab-main-lip),0_16px_26px_rgb(18_15_38/0.28)] moving:scale-102 moving:-rotate-1" : "border-transparent bg-paper contrast-line",
                // the others step aside, and are in place at once when it is dropped
                drag && !held ? "moving:transition-[translate] moving:duration-260 moving:ease-glide" : "moving:transition-[scale,rotate] moving:duration-200 moving:ease-squish",
              )}
              style={{ translate: drag ? `0 ${shift(i)}px` : undefined }}
            >
              {numbered && <b aria-hidden="true" className="w-7 flex-none text-center text-label font-bold tabular-nums">{held ? drag.to + 1 : drag ? i + 1 + Math.sign(shift(i)) : i + 1}</b>}
              {item.art && <span className={rowArt}>{item.art}</span>}
              <span className="min-w-0 flex-1 py-1 leading-tight">
                <b lang={langOf(item.title)} className="block text-lead leading-tight font-bold wrap-anywhere">{item.title}</b>
                {item.text && <span className="block text-body leading-tight text-ink-soft">{item.text}</span>}
              </span>
              {item.end && <span className="flex flex-none items-center">{item.end}</span>}
              <button
                type="button"
                data-grip={item.id}
                aria-label={words.move(item.title)}
                aria-describedby={hint ? `${id}-note` : undefined}
                className={cn(
                  "grid size-12 flex-none touch-none place-items-center rounded-2xl text-ink-soft select-none [--ring-offset:-3px] hover:bg-panel-soft hover:text-ink focus-visible:focus-ring",
                  "moving:gentle moving:[&>svg]:gentle moving:hover:[&>svg]:scale-115",
                  held ? "cursor-grabbing" : "cursor-grab",
                )}
                onPointerDown={(event) => lift(event, i)}
                onPointerMove={pull}
                onPointerUp={drop}
                onPointerCancel={() => setDrag(null)}
                onKeyDown={(event) => onKeyDown(event, i)}
              >
                <GripIcon className="size-6" />
              </button>
            </li>
          );
        })}
      </ol>
      <Note id={`${id}-note`} hint={hint} />
      <span className="sr-only" aria-live="assertive">{said}</span>
    </div>
  );
}
