"use client";
import { useId, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { MinusIcon, PlusIcon } from "../icons";
import { cn } from "../lib/cn";
import { langOf } from "../lib/lang";
import { useControlled } from "../lib/use-controlled";
import { useJump, type Move } from "../lib/use-jump";
import { useSound } from "../lib/sound";
import { IconButton } from "./icon-button";
import { Label } from "./label";
import { Tail } from "./tail";

export interface SliderProps extends Omit<ComponentProps<"input">, "type" | "value" | "defaultValue" | "min" | "max" | "step" | "className" | "onChange" | "size"> {
  label: ReactNode;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** Lowest value. */
  min?: number;
  /** Highest value. */
  max?: number;
  /** How far one arrow key goes. */
  step?: number;
  /** Turns the number into words, for the bubble and for screen readers. */
  format?: (value: number) => string;
  /** Icon at the low end. */
  start?: ReactNode;
  /** Icon at the high end. */
  end?: ReactNode;
  /** Puts a minus and a plus button at the ends, for one exact step. They take the place of the icons. */
  buttons?: boolean;
  /** Name of the minus button. */
  lessLabel?: string;
  /** Name of the plus button. */
  moreLabel?: string;
  /** Prints the lowest and highest value under the track. */
  showRange?: boolean;
  className?: string;
}

/** The bubble hangs behind while you pull the knob, like a balloon on a string. */
const swing: Move<number> = (now, before) => [{ rotate: now > before ? "-10deg" : "10deg" }, { rotate: now > before ? "5deg" : "-5deg", offset: 0.6 }, { rotate: "0deg" }];

/** For amounts you feel, like a budget. The number rides on the knob. */
export function Slider({ label, value, defaultValue, onValueChange, min = 0, max = 100, step = 1, format = String, start, end, buttons, lessLabel = "Less", moreLabel = "More", showRange, id, className, style, ...props }: SliderProps) {
  const auto = useId();
  const inputId = id ?? auto;
  const play = useSound();
  const [now, setNow] = useControlled(value, defaultValue ?? min, onValueChange);
  const fill = max > min ? (now - min) / (max - min) : 0;
  const bubble = useJump<HTMLOutputElement, number>(now, swing);
  const go = (by: number) => {
    // 0.1 + 0.2 should be 0.3
    const next = Math.min(max, Math.max(min, Number((now + by).toFixed(6))));
    play("tick", fill);
    setNow(next);
  };
  const button = (label: string, icon: ReactNode, by: number, stop: boolean) => (
    <IconButton size="sm" sound={false} label={label} icon={icon} disabled={stop || props.disabled} focusableWhenDisabled={stop && !props.disabled} aria-controls={inputId} onClick={() => go(by)} />
  );
  const icon = (art: ReactNode) => art && <span className="grid h-12 flex-none place-items-center">{art}</span>;
  return (
    <div className={cn("grid w-full grid-cols-1 text-lead font-bold", className)}>
      <Label htmlFor={inputId}>{label}</Label>
      <div className="flex items-end gap-3 text-ink-soft [&_svg]:size-5.5 color-icon:size-7.5">
        {buttons ? button(lessLabel, <MinusIcon />, -step, now <= min) : icon(start)}
        <span className="group/slide relative min-w-0 flex-1 pt-12.5 [--knob:2.375rem]" style={{ "--fill": fill, ...style } as CSSProperties}>
          {/* It stays inside the width of the track, and its tail always points at the middle of the knob */}
          <output
            ref={bubble}
            htmlFor={inputId}
            lang={langOf(format(now))}
            className="pointer-events-none absolute top-0 left-[calc(100%*var(--fill))] min-w-13 origin-[calc(var(--knob)/2+(100%-var(--knob))*var(--fill))_140%] -translate-x-[calc(100%*var(--fill))] key rounded-full bg-main px-3 text-center text-label leading-9 font-bold whitespace-nowrap text-on-main [--lip-size:3px] [--lip:var(--jiab-main-lip)] group-has-disabled/slide:opacity-50 moving:springing moving:group-has-[input:enabled:active]/slide:scale-115"
          >
            {format(now)}
            <Tail tone="main" className="absolute top-full left-[calc(var(--knob)/2-3px+(100%+6px-var(--knob))*var(--fill))] h-3.5! w-6! -translate-x-1/2" />
          </output>
          <input
            type="range"
            id={inputId}
            className="jiab-range block"
            min={min}
            max={max}
            step={step}
            value={now}
            aria-valuetext={format(now)}
            onChange={(event) => {
              const next = event.target.valueAsNumber;
              if (next !== now) play("tick", fill);
              setNow(next);
            }}
            {...props}
          />
        </span>
        {buttons ? button(moreLabel, <PlusIcon />, step, now >= max) : icon(end)}
      </div>
      {showRange && (
        <div aria-hidden="true" className="flex justify-between text-note font-medium text-ink-soft">
          <span>{format(min)}</span>
          <span>{format(max)}</span>
        </div>
      )}
    </div>
  );
}
