"use client";
import { useRef, type ComponentProps, type ReactNode } from "react";
import { SearchIcon } from "../icons";
import { cn } from "../lib/cn";
import { langOf } from "../lib/lang";
import { useControlled } from "../lib/use-controlled";
import { swell, turn, useJump, type Move } from "../lib/use-jump";
import { useSound, useTypeSound } from "../lib/sound";
import { CloseMark } from "./close-mark";
import { boxOff, boxStyles, placeholderStyles } from "./field";

export interface SearchInputProps extends Omit<ComponentProps<"input">, "type" | "value" | "defaultValue" | "onChange" | "className" | "size"> {
  /** What is searched, such as "Search friends". Read out, and shown while the field is empty. */
  label: string;
  value?: string;
  defaultValue?: string;
  /** Called with the text on every key, and with "" when it is cleared. */
  onValueChange?: (value: string) => void;
  /** A picture instead of the magnifying glass. */
  icon?: ReactNode;
  /** What was found, such as "3 friends". Shown at the end and read out when it changes. */
  found?: string;
  /** Name of the button that empties the field. */
  clearLabel?: string;
  className?: string;
}

/** The magnifying glass looks left and right on every letter. */
const look: Move<string> = () => [{ rotate: "0deg" }, { rotate: "-16deg", scale: 1.15, offset: 0.3 }, { rotate: "10deg", scale: 1.15, offset: 0.65 }, { rotate: "0deg" }];

/** Finds something in a list while you type. */
export function SearchInput({ label, value, defaultValue = "", onValueChange, icon = <SearchIcon />, found, clearLabel = "Clear", placeholder = label, disabled, onKeyDown, className, ...props }: SearchInputProps) {
  const play = useSound();
  const typeSound = useTypeSound();
  const input = useRef<HTMLInputElement>(null);
  const [text, setText] = useControlled(value, defaultValue, onValueChange);
  const glass = useJump<HTMLSpanElement, string>(text, look);
  const result = useJump<HTMLSpanElement>(text && found, turn);
  const cross = useJump<HTMLButtonElement>(Boolean(text), swell);
  const clear = () => {
    play("remove");
    setText("");
    input.current?.focus();
  };
  return (
    <div data-jiab="search-input" className={cn(boxStyles, "flex min-h-14 w-full min-w-0 items-center gap-1 rounded-full pr-1.5 pl-4 has-[input:focus-visible]:outlined-focus", disabled && boxOff, className)}>
      <span ref={glass} aria-hidden="true" className="flex-none text-accent [&>svg]:size-6 color-icon:-ml-1 color-icon:size-8">{icon}</span>
      {/* A one line field cuts what stands out of its line, so the line has room for Thai tone marks. The rest of the height is padding, because selected text is marked as tall as its line. A fixed height would cut the marks again */}
      <input
        ref={input}
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        aria-label={label}
        lang={langOf(text)}
        value={text}
        placeholder={placeholder}
        disabled={disabled}
        className={cn("min-w-0 flex-1 bg-transparent px-2 py-2 text-label leading-8 font-semibold caret-accent outline-none disabled:opacity-100 [&::-webkit-search-cancel-button]:hidden", placeholderStyles)}
        onChange={(event) => {
          typeSound(event.target.value, text);
          setText(event.target.value);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.key !== "Escape" || !text) return;
          // the first Escape empties the field, the next one may close the dialog around it
          event.preventDefault();
          event.stopPropagation();
          clear();
        }}
        {...props}
      />
      <span ref={result} role="status" className={cn("flex-none text-note font-semibold text-ink-soft", found && "pr-1")}>{text && found}</span>
      {text && !disabled && (
        <button ref={cross} type="button" aria-label={clearLabel} onClick={clear} className="group/x grid size-11 flex-none cursor-pointer place-items-center rounded-full [--ring-offset:-4px] focus-visible:focus-ring">
          <CloseMark />
        </button>
      )}
    </div>
  );
}
