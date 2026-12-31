"use client";
import { NumberField } from "@base-ui/react/number-field";
import { MinusIcon, PlusIcon } from "../icons";
import { cn } from "../lib/cn";
import { useControlled } from "../lib/use-controlled";
import { count, useJump, type Move } from "../lib/use-jump";
import { useSound } from "../lib/sound";
import { Field, useField, useRefuse, type FieldProps } from "./field";
import { pressable, switchedOff } from "./tone";

export interface NumberInputProps extends FieldProps {
  value?: number;
  defaultValue?: number;
  /** Called with the new number. An empty field keeps the last one. */
  onValueChange?: (value: number) => void;
  /** Lowest number. */
  min?: number;
  /** Highest number. */
  max?: number;
  /** How much one press adds or takes. Hold Shift for ten times as much. */
  step?: number;
  /** How the number is written, such as `{ style: "currency", currency: "THB" }`. */
  format?: Intl.NumberFormatOptions;
  /** Language of the number, such as "th-TH". */
  locale?: string;
  /** Name of the minus button. */
  lessLabel?: string;
  /** Name of the plus button. */
  moreLabel?: string;
  disabled?: boolean;
  name?: string;
  id?: string;
  className?: string;
}

const key = "grid size-11.5 flex-none place-items-center rounded-full [&_svg]:size-5.5 [--ring-offset:1px]";
/** The number rolls in when you press a button, and stays still under the caret while you type. */
const roll: Move<number> = (now, before, node) => document.activeElement !== node && count(now, before, node);

/** A small exact number: press minus or plus, hold them down, or type it. */
export function NumberInput({
  label, hint, error, success, optional, value, defaultValue, onValueChange, min = 0, max = 99, step = 1, format, locale, lessLabel = "One less", moreLabel = "One more", disabled, name, id, className,
}: NumberInputProps) {
  const field = useField(id, { hint, error, success });
  const play = useSound();
  const [now, setNow] = useControlled(value, defaultValue ?? min, onValueChange);
  const number = useJump<HTMLInputElement, number>(now, roll);
  const box = useRefuse(error);
  const button = (off: boolean, turn: string) =>
    cn(key, off ? switchedOff : [pressable, "bg-paper text-ink [--lip-size:3px] moving:[&>svg]:gentle moving:active:[&>svg]:scale-75", turn]);
  return (
    <Field {...field} {...{ label, hint, error, success, optional, className }}>
      <NumberField.Root
        id={field.inputId}
        value={now}
        onValueChange={(next) => {
          if (next === null || next === now) return;
          play("tick", max > min ? (next - min) / (max - min) : 0);
          setNow(next);
        }}
        {...{ min, max, step, format, locale, disabled, name }}
        largeStep={step * 10}
      >
        <NumberField.Group ref={box} data-jiab="number-input" className={cn("flex w-fit items-center rounded-full bg-panel-soft p-1.25 pb-2 contrast-line", error && "outlined-error")}>
          <NumberField.Decrement aria-label={lessLabel} className={button(disabled || now <= min, "moving:hover:[&>svg]:scale-x-125")}><MinusIcon /></NumberField.Decrement>
          {/* the line is tall enough for the Thai baht sign and Thai digits */}
          <NumberField.Input
            ref={number}
            aria-invalid={field.invalid}
            aria-describedby={field.describedBy}
            style={{ width: `calc(${Math.max(String(max).length, String(min).length, format ? new Intl.NumberFormat(locale, format).format(max).length : 0)}ch + 2.25rem)` }}
            className="mx-1 min-w-14 rounded-full bg-transparent py-1 text-center text-title leading-9.5 font-bold text-ink tabular-nums outline-none focus-visible:focus-ring [--ring-offset:-2px] disabled:text-ink-soft"
          />
          <NumberField.Increment aria-label={moreLabel} className={button(disabled || now >= max, "moving:hover:[&>svg]:rotate-90")}><PlusIcon /></NumberField.Increment>
        </NumberField.Group>
      </NumberField.Root>
    </Field>
  );
}
