"use client";
import { useId, useState, type ReactNode } from "react";
import { StarColorIcon } from "../color-icons";
import { cn } from "../lib/cn";
import { useSound } from "../lib/sound";
import { useControlled } from "../lib/use-controlled";
import { turn, useJump } from "../lib/use-jump";
import { Note, type FieldProps } from "./field";
import { Label } from "./label";

const sizes = { sm: "size-7", md: "size-11", lg: "size-14" } as const;

export interface RatingProps extends FieldProps {
  /** How many stars. Halves and the like only show with `readOnly`. */
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** How many there can be. */
  max?: number;
  /** Only shows how many there are, such as an average. */
  readOnly?: boolean;
  /** Another picture than a star. */
  icon?: ReactNode;
  /** 28, 44 or 56 px for one star. */
  size?: keyof typeof sizes;
  /** What one, two, three and so on stand for. Shown next to the stars. */
  words?: readonly string[];
  /** How a number is read. @default (n, max) => `${n} of ${max}` */
  countLabel?: (value: number, max: number) => string;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
}

/** How good it was, in stars. */
export function Rating({
  label, hint, error, success, optional, value, defaultValue = 0, onValueChange, max = 5, readOnly, icon = <StarColorIcon />, size = "md", words, countLabel = (n, of) => `${n} of ${of}`, name, disabled, required, className,
}: RatingProps) {
  const id = useId();
  const play = useSound();
  const [stars, setStars] = useControlled(value, defaultValue, onValueChange);
  const [over, setOver] = useState(0);
  const shown = over || stars;
  const word = words?.[Math.round(shown) - 1];
  const said = useJump<HTMLSpanElement>(word, turn);
  const numbers = Array.from({ length: max }, (_, i) => i + 1);
  const star = (n: number) => {
    const full = Math.min(1, Math.max(0, shown - n + 1));
    return (
      <span aria-hidden="true" className={cn("grid place-items-center *:[grid-area:1/1] [&_svg]:size-full", sizes[size])}>
        <span className="size-full opacity-30 grayscale">{icon}</span>
        {/* they come one after the other when a few light up at once */}
        <span
          className={cn("relative size-full moving:gentle", full ? "moving:springing" : "scale-0")}
          style={{ clipPath: full > 0 && full < 1 ? `inset(0 ${(1 - full) * 100}% 0 0)` : undefined, transitionDelay: over || !full ? undefined : `${n * 35}ms` }}
        >
          {icon}
        </span>
      </span>
    );
  };
  const beside = word && <span ref={said} aria-hidden="true" className="text-lead font-semibold text-ink-soft">{word}</span>;

  if (readOnly) {
    return (
      <div data-jiab="rating" className={cn("flex w-fit flex-wrap items-center gap-x-3 gap-y-1", className)}>
        <span className="sr-only">{label}, {countLabel(stars, max)}</span>
        <span className="flex gap-0.5">{numbers.map((n) => <span key={n}>{star(n)}</span>)}</span>
        {beside}
      </div>
    );
  }
  return (
    <div data-jiab="rating" role="radiogroup" aria-labelledby={id} aria-describedby={hint || error || success ? `${id}-note` : undefined} aria-required={required} className={cn("grid w-full grid-cols-1 gap-1.5", disabled && "opacity-60", className)}>
      <Label as="span" id={id} {...{ optional, required }}>{label}</Label>
      <div className="flex flex-wrap items-center gap-x-3">
        <div className="-mx-1 flex" onPointerLeave={() => setOver(0)}>
          {numbers.map((n) => (
            <label
              key={n}
              className={cn("relative grid min-h-12 place-items-center rounded-2xl px-1 has-focus-visible:focus-ring moving:gentle", !disabled && "cursor-pointer moving:active:scale-85 moving:hover:-translate-y-0.75")}
              onPointerEnter={(event) => event.pointerType === "mouse" && !disabled && setOver(n)}
            >
              <input
                type="radio"
                name={name ?? id}
                value={n}
                checked={stars === n}
                disabled={disabled}
                required={required}
                aria-label={words?.[n - 1] ? `${countLabel(n, max)}, ${words[n - 1]}` : countLabel(n, max)}
                className="absolute inset-0 cursor-[inherit] opacity-0"
                onChange={() => {
                  play("star", n - 1);
                  setStars(n);
                }}
              />
              {star(n)}
            </label>
          ))}
        </div>
        {beside}
      </div>
      <Note id={`${id}-note`} {...{ hint, error, success }} />
    </div>
  );
}
