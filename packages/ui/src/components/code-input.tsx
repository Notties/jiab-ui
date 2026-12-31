"use client";
import { Fragment, useRef, useState, type ComponentProps } from "react";
import { cn } from "../lib/cn";
import { normalizeCode } from "../lib/code";
import { useControlled } from "../lib/use-controlled";
import { refuse, useJump, type Move } from "../lib/use-jump";
import { useSound } from "../lib/sound";
import { Field, useField, type FieldProps } from "./field";

export interface CodeInputProps extends FieldProps, Omit<ComponentProps<"input">, "className" | "value" | "defaultValue" | "onChange" | "size"> {
  /** How many cells. */
  length?: number;
  /** Draws a dash after this many cells. 0 for none. */
  groupAfter?: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Called when the last cell is filled. */
  onComplete?: (value: string) => void;
  /** Cleans what was typed or pasted. By default: big letters and digits only, and O becomes 0. */
  normalize?: (text: string) => string;
  className?: string;
}

/** Shakes when the code is wrong. When it is right, the cells hop one after the other. */
const answer: Move<"good" | "bad" | ""> = (now, _, row) => {
  if (now !== "good") return refuse(now === "bad", false, row);
  [...row.children].forEach((cell, i) => cell.animate([{ translate: "0 0" }, { translate: "0 -14px", offset: 0.4 }, { translate: "0 0" }], { duration: 380, delay: i * 45, easing: "ease-out" }));
  return false;
};
const cellStyles = cn(
  "grid min-h-15 place-items-center rounded-[0.875rem] bg-paper text-[1.75rem] font-bold text-ink outlined sm:min-h-17",
  "moving:springing",
);
/** A cell with a letter stands up like a key. */
const filled = "-translate-y-0.5 [box-shadow:0_0_0_var(--box-more,0px)_var(--box,transparent),0_4px_0_var(--cell-lip,var(--jiab-lip))]";

/** For joining a room. One real field under six cells, so paste and Backspace just work. */
export function CodeInput({
  label, hint, error, success, optional, length = 6, groupAfter = 3, value, defaultValue = "", onValueChange, onComplete, normalize = normalizeCode, id, disabled, className, ...props
}: CodeInputProps) {
  const field = useField(id, { hint, error, success });
  const [code, setCode] = useControlled(value, defaultValue, onValueChange);
  const play = useSound();
  const input = useRef<HTMLInputElement>(null);
  // the caret stays behind the last letter. Selecting everything is allowed, so Ctrl+A and type works
  const [allPicked, setAllPicked] = useState(false);
  const toEnd = () => {
    const el = input.current;
    if (el && (el.selectionStart !== el.value.length || el.selectionEnd !== el.value.length)) el.setSelectionRange(el.value.length, el.value.length);
  };
  const change = (text: string) => {
    const next = normalize(text).slice(0, length);
    if (next === code) return;
    play(next.length > code.length ? "pick" : "erase", next.length);
    setCode(next);
    if (next.length === length) onComplete?.(next);
  };
  const cells = Array.from({ length }, (_, i) => code[i] ?? "");
  const now = Math.min(length - 1, code.length);
  const split = groupAfter > 0 && groupAfter < length;
  const row = useJump<HTMLDivElement, "good" | "bad" | "">(error ? "bad" : success ? "good" : "", answer);

  return (
    <Field required={props.required} {...field} {...{ label, hint, error, success, optional, className }}>
      <div
        ref={row}
        data-jiab="code-input"
        className="group relative grid gap-1.5 pb-1 sm:gap-2 forced-colors:border-0"
        style={{ gridTemplateColumns: split ? `repeat(${groupAfter}, minmax(0, 1fr)) 10px repeat(${length - groupAfter}, minmax(0, 1fr))` : `repeat(${length}, minmax(0, 1fr))` }}
      >
        {cells.map((letter, i) => (
          <Fragment key={i}>
            {split && i === groupAfter && <span aria-hidden="true" className="h-1 self-center rounded-full bg-outline" />}
            <span
              aria-hidden="true"
              className={cn(
                cellStyles,
                letter && !disabled && filled,
                success && "bg-go text-on-tone [--box:color-mix(in_oklab,var(--jiab-go),var(--jiab-on-tone)_38%)] [--cell-lip:var(--box)]",
                error && "outlined-error [--cell-lip:var(--jiab-error)]",
                disabled && "bg-panel-soft text-ink-soft",
                // the same color as selected text everywhere
                allPicked && letter && "bg-[color-mix(in_oklab,var(--jiab-main)_34%,var(--jiab-paper))] text-ink",
                i === now && "group-focus-within:outlined-focus",
              )}
            >
              {i === now && !letter && <span className="hidden h-7.5 w-1 animate-blink rounded-full bg-ink [grid-area:1/1] group-focus-within:block" />}
              <span className={cn("[grid-area:1/1] moving:springing", !letter && "scale-0")}>{letter}</span>
            </span>
          </Fragment>
        ))}
        <input
          ref={input}
          id={field.inputId}
          type="text"
          autoComplete="one-time-code"
          autoCapitalize="characters"
          autoCorrect="off"
          spellCheck={false}
          value={code}
          disabled={disabled}
          aria-invalid={field.invalid}
          aria-describedby={field.describedBy}
          className="absolute inset-0 size-full cursor-text text-xl opacity-0 disabled:cursor-default"
          onChange={(event) => change(event.target.value)}
          onPaste={(event) => {
            const text = normalize(event.clipboardData.getData("text"));
            if (!text) return;
            event.preventDefault();
            // a whole code replaces what was there, a piece is added to it
            change(allPicked || code.length === length || text.length >= length ? text : code + text);
          }}
          onFocus={() => requestAnimationFrame(toEnd)}
          onBlur={() => setAllPicked(false)}
          onSelect={(event) => {
            const { selectionStart, selectionEnd, value: text } = event.currentTarget;
            const all = text.length > 0 && selectionStart === 0 && selectionEnd === text.length;
            setAllPicked(all);
            if (!all) toEnd();
          }}
          {...props}
        />
      </div>
    </Field>
  );
}
