"use client";
import { useEffect, useEffectEvent, useRef, type KeyboardEvent } from "react";
import { MoonColorIcon, SunColorIcon } from "../color-icons";
import { ClockIcon } from "../icons";
import { cn } from "../lib/cn";
import { prefersReducedMotion } from "../lib/motion";
import { useSound } from "../lib/sound";
import { formatTime, halfOfDay, isTwelveHour, nearest, timesBetween, toMinutes, toTime, type ClockTime } from "../lib/time";
import { useControlled } from "../lib/use-controlled";
import { Button } from "./button";
import { useField, type FieldProps, type LabelInsideProps } from "./field";
import { PopupField } from "./popup-field";

export interface TimePickerProps extends FieldProps, LabelInsideProps {
  /** A time as "HH:MM", such as "18:30". */
  value?: ClockTime | null;
  defaultValue?: ClockTime | null;
  onValueChange?: (value: ClockTime) => void;
  /** Minutes from one choice to the next. */
  step?: number;
  /** Earliest time. */
  min?: ClockTime;
  /** Latest time. */
  max?: ClockTime;
  /** Where the wheels stand while nothing is picked. */
  start?: ClockTime;
  /** Language of the time, such as "th-TH". It also decides between 18:30 and 6:30 PM. */
  locale?: string;
  placeholder?: string;
  /** Words in the popup, to translate them. */
  labels?: Partial<typeof defaultLabels>;
  name?: string;
  id?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
}

const defaultLabels = { hour: "Hour", minute: "Minutes", half: "Before or after noon", done: "Done" };

/** A time of day. Two wheels roll like the ones of an old alarm clock, under a sky that knows how late it is. */
export function TimePicker({
  label, hint, error, success, optional, labelInside, value, defaultValue = null, onValueChange, step = 5, min, max, start = "12:00", locale = "en-US", placeholder = "Pick a time", labels, name, id, disabled, required, className,
}: TimePickerProps) {
  const field = useField(id, { hint, error, success });
  const words = { ...defaultLabels, ...labels };
  const [time, setTime] = useControlled<ClockTime | null>(value, defaultValue, onValueChange as (v: ClockTime | null) => void);
  const times = timesBetween(step, min, max);
  const now = nearest(times, toMinutes(time ?? start));
  const hour = Math.floor(now / 60);
  const twelve = isTwelveHour(locale);
  // only what can be picked is on the wheels
  const hours = [...new Set(times.map((m) => Math.floor(m / 60)))];
  const go = (to: number) => setTime(toTime(nearest(times, to)));
  const two = (n: number) => String(n).padStart(2, "0");

  return (
    <PopupField
      {...{ field, label, hint, error, success, optional, labelInside, placeholder, disabled, required, name, className }}
      value={time ? formatTime(time, locale) : undefined}
      sent={time ?? ""}
      icon={<ClockIcon />}
      popupClassName="w-68 max-w-[calc(100vw-1.25rem)] p-2.5"
    >
      {(close) => (
        <div className="grid gap-2.5">
          <Sky minutes={now} />
          <div className="relative isolate flex justify-center gap-1 text-title font-bold">
            <span aria-hidden="true" className="absolute inset-x-0 top-[calc(50%-1.5rem)] -z-1 h-12 rounded-2xl border-3 picked" />
            <Wheel
              autoStart
              label={words.hour}
              items={hours.filter((h) => !twelve || h >= 12 === hour >= 12).map((h) => ({ value: h, text: twelve ? String(h % 12 || 12) : two(h) }))}
              value={hour}
              onPick={(h) => go(h * 60 + (now % 60))}
            />
            <span aria-hidden="true" className="-mx-1.5 self-center pb-1 text-accent">:</span>
            <Wheel label={words.minute} items={times.filter((m) => Math.floor(m / 60) === hour).map((m) => ({ value: m % 60, text: two(m % 60) }))} value={now % 60} onPick={(m) => go(hour * 60 + m)} />
            {twelve && (
              <Wheel
                label={words.half}
                items={[false, true].filter((late) => hours.some((h) => h >= 12 === late)).map((late) => ({ value: Number(late), text: halfOfDay(locale, late) }))}
                value={Number(hour >= 12)}
                onPick={(late) => go(((hour % 12) + late * 12) * 60 + (now % 60))}
              />
            )}
          </div>
          <Button
            size="sm"
            sound="pick"
            onClick={() => {
              if (!time) setTime(toTime(now));
              close();
            }}
          >
            {words.done}
          </Button>
        </div>
      )}
    </PopupField>
  );
}

const ROW = 48;

interface WheelProps {
  label: string;
  items: readonly { value: number; text: string }[];
  value: number;
  onPick: (value: number) => void;
  /** It is the first thing that gets the keyboard when the popup opens. */
  autoStart?: boolean;
}

/** Numbers that roll past a window. Scroll it, press a number, or use the arrow keys. */
function Wheel({ label, items, value, onPick, autoStart }: WheelProps) {
  const wheel = useRef<HTMLDivElement>(null);
  const play = useSound();
  const at = Math.max(0, items.findIndex((item) => item.value === value));
  // while it rolls to a number by itself, the ones it passes are not picked
  const rolling = useRef(false);
  const shown = useRef(false);

  const settle = useEffectEvent(() => {
    const el = wheel.current;
    if (!el) return;
    if (Math.abs(el.scrollTop - at * ROW) > 1) {
      rolling.current = true;
      el.scrollTo({ top: at * ROW, behavior: shown.current && !prefersReducedMotion() ? "smooth" : "instant" });
    }
    shown.current = true;
  });
  useEffect(() => {
    // under a finger it is already on its way there
    if (!shown.current || rolling.current || Math.round((wheel.current?.scrollTop ?? 0) / ROW) !== at) settle();
  }, [at, items.length]);

  const pick = (i: number) => {
    const item = items[Math.min(items.length - 1, Math.max(0, i))];
    if (!item || item.value === value) return;
    play("tick", items.length > 1 ? i / (items.length - 1) : 0);
    onPick(item.value);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const to: Partial<Record<string, number>> = { ArrowDown: at + 1, ArrowUp: at - 1, PageDown: at + 3, PageUp: at - 3, Home: 0, End: items.length - 1 };
    const next = to[event.key];
    if (next === undefined) return;
    event.preventDefault();
    pick(next);
  };
  const byHand = () => {
    rolling.current = false;
  };
  return (
    <div className="relative min-w-16 flex-1">
      <div
        ref={wheel}
        role="spinbutton"
        tabIndex={0}
        data-start={autoStart ? "" : undefined}
        aria-label={label}
        aria-valuenow={value}
        aria-valuemin={items[0]?.value}
        aria-valuemax={items.at(-1)?.value}
        aria-valuetext={items[at]?.text}
        className="peer h-60 snap-y snap-mandatory overflow-y-auto overscroll-contain rounded-2xl mask-[linear-gradient(#0000,#000_38%_62%,#0000)] [scrollbar-width:none] outline-none"
        onKeyDown={onKeyDown}
        onPointerDown={byHand}
        onWheel={byHand}
        onTouchStart={byHand}
        onScrollEnd={byHand}
        onScroll={(event) => {
          if (!rolling.current) pick(Math.round(event.currentTarget.scrollTop / ROW));
        }}
      >
        <div aria-hidden="true" className="py-24">
          {items.map((item, i) => (
            <div
              key={item.value}
              className={cn("grid h-12 cursor-pointer snap-center place-items-center tabular-nums moving:gentle", i === at ? "text-accent" : "scale-80 text-ink-soft hover:text-ink")}
              onClick={() => {
                pick(i);
              }}
            >
              {item.text}
            </div>
          ))}
        </div>
      </div>
      <span aria-hidden="true" className="pointer-events-none absolute inset-x-1.5 top-[calc(50%-1.125rem)] h-9 rounded-xl peer-focus-visible:focus-ring [--ring-offset:0px]" />
    </div>
  );
}

/** The sun goes over in the day and the moon at night. */
function Sky({ minutes }: { minutes: number }) {
  const hour = minutes / 60;
  const day = hour >= 6 && hour < 18;
  const dusk = Math.min(Math.abs(hour - 6), Math.abs(hour - 18)) < 1.25;
  const over = (((hour - 6) % 12) + 12) % 12 / 12;
  return (
    <div aria-hidden="true" className={cn("relative h-16 overflow-hidden rounded-2xl moving:transition-colors moving:duration-400", dusk ? "bg-[oklch(from_var(--jiab-coin)_l_c_calc(h-25))]" : day ? "bg-rare" : "bg-night")}>
      <span className={cn("pattern-stars absolute inset-0 [--pattern:rgb(255_255_255/0.5)] [--pattern-size:4rem] moving:transition-opacity moving:duration-400", (day || dusk) && "opacity-0")} />
      <span
        className="absolute size-10 -translate-1/2 moving:transition-[left,top] moving:duration-500 moving:ease-glide [&>svg]:size-full"
        style={{ left: `${10 + over * 80}%`, top: `${56 - Math.sin(over * Math.PI) * 18}%` }}
      >
        {day ? <SunColorIcon /> : <MoonColorIcon />}
      </span>
      <span className="absolute -bottom-5 left-[-10%] h-9 w-[70%] rounded-[50%] bg-hill-2" />
      <span className="absolute right-[-12%] -bottom-6 h-10 w-[75%] rounded-[50%] bg-hill-3" />
    </div>
  );
}
