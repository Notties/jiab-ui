"use client";
import { useState, type ComponentProps, type ReactNode } from "react";
import { EyeClosedIcon, EyeIcon } from "../icons";
import { cn } from "../lib/cn";
import { langOf } from "../lib/lang";
import { useSound, useSoundWhen, useTypeSound } from "../lib/sound";
import { useControlled } from "../lib/use-controlled";
import { refuse, useJump } from "../lib/use-jump";
import { boxError, boxOff, boxStyles, counterStyles, Field, holder, InsideLabel, placeholderStyles, useField, useRefuse, waiting, type FieldProps, type LabelInsideProps } from "./field";

const countLetters = (value: unknown) => Array.from(String(value ?? "")).length;

export interface TextInputProps extends FieldProps, LabelInsideProps, Omit<ComponentProps<"input">, "className" | "size"> {
  /** Small icon at the start. */
  icon?: ReactNode;
  /** Shows a counter such as 12/24. It does not cut the text, so you can explain what is too long. */
  max?: number;
  /** Something small at the end, such as a unit or a round button. */
  end?: ReactNode;
  onValueChange?: (value: string) => void;
  className?: string;
}

/** For names and short notes. */
export function TextInput({ label, hint, error, success, optional, labelInside, icon, max, end, id, value, defaultValue, disabled, onChange, onValueChange, className, ...props }: TextInputProps) {
  const field = useField(id, { hint, error, success });
  const [typed, setTyped] = useState(defaultValue);
  const letters = countLetters(value ?? typed);
  const tooLong = max !== undefined && letters > max;
  const box = useRefuse(error);
  const typeSound = useTypeSound();
  const counter = useJump<HTMLSpanElement, boolean>(tooLong, refuse);
  useSoundWhen(tooLong, "no");
  // A one line field cuts what stands out of its line, so the line has room for Thai tone marks. The rest of the height is padding, because selected text is marked as tall as its line. A fixed height would cut the marks again
  const input = (
    <input
      type="text"
      id={field.inputId}
      lang={langOf(String(value ?? typed ?? ""))}
      value={value}
      defaultValue={defaultValue}
      disabled={disabled}
      aria-invalid={field.invalid}
      aria-describedby={field.describedBy}
      className={cn("min-w-0 flex-1 bg-transparent py-2 text-label leading-8 font-semibold caret-accent outline-none disabled:opacity-100", placeholderStyles, labelInside && ["w-full pt-6.25 pb-0.75", waiting])}
      onChange={(event) => {
        typeSound(event.target.value, value ?? typed);
        setTyped(event.target.value);
        onChange?.(event);
        onValueChange?.(event.target.value);
      }}
      {...props}
      placeholder={holder(props.placeholder, labelInside)}
    />
  );
  return (
    <Field required={props.required} {...field} {...{ label, hint, error, success, optional, labelInside, className }}>
      <div ref={box} data-jiab="text-input" className={cn(boxStyles, "group/box flex min-h-14 cursor-text items-center gap-3 pr-3.5 has-[input:focus-visible]:outlined-focus", icon ? "pl-1.75" : "pl-3.5", disabled && boxOff, error && boxError)}>
        {/* the tile wakes up while you type */}
        {icon && (
          <span
            aria-hidden="true"
            className={cn(
              "grid size-10 flex-none place-items-center rounded-xl bg-panel-soft text-accent [&>svg]:size-6 color-icon:size-8",
              "moving:gentle moving:group-has-[input:focus-visible]/box:springing group-has-[input:focus-visible]/box:bg-main group-has-[input:focus-visible]/box:text-on-main moving:group-has-[input:focus-visible]/box:scale-106 moving:group-has-[input:focus-visible]/box:-rotate-8",
              disabled && "bg-panel-deep text-ink",
              error && "text-error group-has-[input:focus-visible]/box:bg-error group-has-[input:focus-visible]/box:text-paper",
            )}
          >
            {icon}
          </span>
        )}
        {labelInside ? (
          <span className="relative min-w-0 flex-1">
            <InsideLabel
              {...field}
              {...{ label, optional }}
              required={props.required}
              className="absolute top-1 left-0 group-has-[input:focus-visible]/box:text-accent group-has-[:placeholder-shown:not(:focus)]/box:translate-y-4 group-has-[:placeholder-shown:not(:focus)]/box:scale-127"
            />
            {input}
          </span>
        ) : (
          input
        )}
        {max !== undefined && <span ref={counter} aria-hidden="true" className={cn(counterStyles, "px-0", tooLong && "font-bold text-error")}>{letters}/{max}</span>}
        {end && <span className="-mr-1.5 flex flex-none items-center font-semibold text-ink-soft">{end}</span>}
      </div>
    </Field>
  );
}

export interface PasswordInputProps extends Omit<TextInputProps, "type" | "end" | "max"> {
  /** Whether the letters can be read, when you keep it yourself. */
  shown?: boolean;
  /** Called when somebody presses the eye. */
  onShownChange?: (shown: boolean) => void;
  /** Name of the eye. It stays the same, and "pressed" says that it is on. */
  showLabel?: string;
}

/** For a password. The eye at the end shows what was typed, which saves more people than a second field. */
export function PasswordInput({ shown, onShownChange, showLabel = "Show password", disabled, autoComplete = "current-password", ...props }: PasswordInputProps) {
  const [open, setOpen] = useControlled(shown, false, onShownChange);
  const play = useSound();
  const Eye = open ? EyeIcon : EyeClosedIcon;
  return (
    <TextInput
      autoCapitalize="none"
      spellCheck={false}
      autoComplete={autoComplete}
      disabled={disabled}
      {...props}
      type={open ? "text" : "password"}
      end={
        <button
          type="button"
          aria-label={showLabel}
          aria-pressed={open}
          disabled={disabled}
          className="grid size-11 cursor-pointer place-items-center rounded-xl hover:bg-panel-soft hover:text-ink focus-visible:focus-ring [--ring-offset:0px] disabled:pointer-events-none aria-pressed:text-accent moving:gentle"
          onClick={() => {
            play(open ? "uncheck" : "check");
            setOpen(!open);
          }}
        >
          <Eye key={String(open)} className="size-6.5 moving:animate-pop" />
        </button>
      }
    />
  );
}

export interface TextAreaProps extends FieldProps, LabelInsideProps, Omit<ComponentProps<"textarea">, "className"> {
  /** Stops typing at this many letters and shows how many are left. */
  max?: number;
  /** Text of the counter. @default (left) => `${left} left` */
  leftLabel?: (left: number) => string;
  onValueChange?: (value: string) => void;
  className?: string;
}

/** For wishes, notes and longer words. Grows with the text, so there is no tiny scroll box. */
export function TextArea({ label, hint, error, success, optional, labelInside, max, leftLabel = (n) => `${n} left`, rows = 4, id, value, defaultValue, disabled, onChange, onValueChange, className, ...props }: TextAreaProps) {
  const field = useField(id, { hint, error, success });
  const [typed, setTyped] = useState(defaultValue);
  const left = max === undefined ? undefined : Math.max(0, max - String(value ?? typed ?? "").length);
  const box = useRefuse(error);
  const typeSound = useTypeSound();
  // it shakes its head when the last letter is in
  const counter = useJump<HTMLSpanElement, boolean>(left === 0, refuse);
  useSoundWhen(left === 0, "no");
  return (
    <Field required={props.required} {...field} {...{ label, hint, error, success, optional, labelInside, className }}>
      <div ref={box} data-jiab="text-area" className={cn(boxStyles, "group/box px-3.5 pt-1.75 has-[textarea:focus-visible]:outlined-focus", max === undefined ? "pb-2" : "pb-10", disabled && boxOff, error && boxError)}>
        {labelInside && (
          <InsideLabel
            {...field}
            {...{ label, optional }}
            required={props.required}
            className="group-has-[textarea:focus-visible]/box:text-accent group-has-[:placeholder-shown:not(:focus)]/box:translate-y-2.5 group-has-[:placeholder-shown:not(:focus)]/box:scale-127"
          />
        )}
        <textarea
          id={field.inputId}
          lang={langOf(String(value ?? typed ?? ""))}
          rows={rows}
          maxLength={max}
          value={value}
          defaultValue={defaultValue}
          disabled={disabled}
          aria-invalid={field.invalid}
          aria-describedby={field.describedBy}
          className={cn("block field-sizing-content w-full resize-none bg-transparent py-1 text-label leading-snug font-semibold caret-accent outline-none", placeholderStyles, labelInside && waiting)}
          style={{ minHeight: `calc(${rows} * 1.375em + 0.5rem)` }}
          onChange={(event) => {
            typeSound(event.target.value, value ?? typed);
            setTyped(event.target.value);
            onChange?.(event);
            onValueChange?.(event.target.value);
          }}
          {...props}
          placeholder={holder(props.placeholder, labelInside)}
        />
        {left !== undefined && (
          <>
            <span ref={counter} aria-hidden="true" className={cn(counterStyles, "absolute right-2.5 bottom-2.5", left <= 10 && "font-bold text-accent")}>{leftLabel(left)}</span>
            {/* spoken near the end only, not on every key */}
            <span className="sr-only" aria-live="polite">{left <= 20 && left % 5 === 0 ? leftLabel(left) : ""}</span>
          </>
        )}
      </div>
    </Field>
  );
}
