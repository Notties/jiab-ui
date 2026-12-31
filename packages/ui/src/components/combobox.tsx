"use client";
import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { useState } from "react";
import { CheckIcon, ChevronDownIcon } from "../icons";
import { cn } from "../lib/cn";
import { langOf } from "../lib/lang";
import { useSound, useTypeSound } from "../lib/sound";
import { useControlled } from "../lib/use-controlled";
import { swell, useJump } from "../lib/use-jump";
import { CloseMark } from "./close-mark";
import { boxError, boxOff, boxStyles, Field, holder, InsideLabel, placeholderStyles, useField, useRefuse, waiting, type FieldProps, type LabelInsideProps } from "./field";
import { popupStyles, rowPicture } from "./popup";
import { RowMark } from "./row-mark";
import type { SelectOption } from "./select";

export interface ComboboxProps<T extends string = string> extends FieldProps, LabelInsideProps {
  /** What there is to pick from. */
  options: readonly SelectOption<T>[];
  value?: T | null;
  defaultValue?: T | null;
  /** Called with the value that is picked, and with null when the field is emptied. */
  onValueChange?: (value: T | null) => void;
  placeholder?: string;
  /** Shown when no option fits what was typed. */
  empty?: string;
  /** Name of the button that empties the field. */
  clearLabel?: string;
  /** Name of the arrow that opens the list. */
  openLabel?: string;
  name?: string;
  id?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
}

/** One choice from a very long list: type a few letters and pick what is left. */
export function Combobox<T extends string>({
  label, hint, error, success, optional, labelInside, options, value, defaultValue = null, onValueChange, placeholder = "Type to search", empty = "Nothing found", clearLabel = "Clear", openLabel = "Show all", name, id, disabled, required, className,
}: ComboboxProps<T>) {
  const field = useField(id, { hint, error, success });
  const play = useSound();
  const typeSound = useTypeSound();
  const [picked, setPicked] = useControlled<T | null>(value, defaultValue, onValueChange);
  const [text, setText] = useState("");
  const current = options.find((o) => o.value === picked) ?? null;
  const box = useRefuse(error);
  const picture = useJump<HTMLSpanElement>(picked, swell);
  const input = (
    <BaseCombobox.Input
      id={field.inputId}
      lang={langOf(text || current?.label)}
      placeholder={holder(placeholder, labelInside)}
      aria-describedby={field.describedBy}
      aria-invalid={field.invalid}
      className={cn("w-full min-w-0 flex-1 bg-transparent py-2 text-label leading-8 font-semibold caret-accent outline-none disabled:opacity-100", placeholderStyles, labelInside && ["pt-6.25 pb-0.75", waiting])}
    />
  );
  return (
    <Field {...field} {...{ label, hint, error, success, optional, required, labelInside, className }}>
      <BaseCombobox.Root
        items={options}
        value={current}
        isItemEqualToValue={(a, b) => a.value === b.value}
        autoHighlight
        {...{ name, disabled, required }}
        onOpenChange={(open, { reason }) => {
          if (reason !== "item-press" && reason !== "input-change" && reason !== "clear-press") play(open ? "pop" : "tuck");
        }}
        onInputValueChange={(next, { reason }) => {
          if (reason === "input-change") typeSound(next, text);
          setText(next);
        }}
        onValueChange={(next) => {
          if (next) play("pick", 2 + options.indexOf(next));
          else play("remove");
          setPicked(next?.value ?? null);
        }}
      >
        <BaseCombobox.InputGroup
          ref={box}
          data-jiab="combobox"
          className={cn(boxStyles, "group/box flex min-h-14 w-full cursor-text items-center gap-1 pr-2 has-[input:focus-visible]:outlined-focus", current?.art ? "pl-1.75" : "pl-3.5", disabled && boxOff, error && boxError)}
        >
          {current?.art && <span ref={picture} className="mr-2 grid size-10 flex-none place-items-center rounded-xl bg-panel-soft p-0.5 [&>img]:w-full">{current.art}</span>}
          {labelInside ? (
            <span className="relative min-w-0 flex-1">
              <InsideLabel
                {...field}
                {...{ label, optional, required }}
                className="absolute top-1 left-0 group-has-[input:focus-visible]/box:text-accent group-has-[:placeholder-shown:not(:focus)]/box:translate-y-4 group-has-[:placeholder-shown:not(:focus)]/box:scale-127"
              />
              {input}
            </span>
          ) : (
            input
          )}
          <BaseCombobox.Clear aria-label={clearLabel} className="group/x grid size-11 flex-none cursor-pointer place-items-center rounded-full [--ring-offset:-4px] focus-visible:focus-ring moving:gentle moving:data-starting-style:scale-0">
            <CloseMark />
          </BaseCombobox.Clear>
          <BaseCombobox.Trigger
            aria-label={openLabel}
            className="grid size-9 flex-none cursor-pointer place-items-center rounded-full bg-panel-soft text-accent focus-visible:focus-ring data-disabled:cursor-default data-popup-open:rotate-180 data-popup-open:bg-main data-popup-open:text-on-main moving:gentle moving:hover:not-data-popup-open:translate-y-0.75 moving:data-popup-open:springing"
          >
            <ChevronDownIcon className="size-5.5" />
          </BaseCombobox.Trigger>
        </BaseCombobox.InputGroup>
        <BaseCombobox.Portal>
          <BaseCombobox.Positioner sideOffset={12} className="z-50 outline-none">
            <BaseCombobox.Popup className={cn(popupStyles, "w-(--anchor-width)")}>
              <BaseCombobox.Empty className="px-3 py-4 text-center text-lead text-ink-soft empty:hidden">{empty}</BaseCombobox.Empty>
              {/* the list draws its rows by itself, so the mark that glides behind them stands around it */}
              <div className="relative isolate max-h-[min(var(--available-height),24rem)] overflow-y-auto rounded-2xl">
                <RowMark />
                <BaseCombobox.List>
                  {(option: SelectOption<T>) => (
                    <BaseCombobox.Item
                      key={option.value}
                      value={option}
                      disabled={option.disabled}
                      className="flex min-h-12.5 cursor-pointer items-center gap-3 rounded-2xl px-3 text-lead font-semibold outline-none data-disabled:cursor-default data-disabled:opacity-55 data-selected:font-bold forced-colors:data-highlighted:outline-2 forced-colors:data-highlighted:-outline-offset-2"
                    >
                      {option.art && <span className={cn("w-10 flex-none [&>img]:w-full", rowPicture)}>{option.art}</span>}
                      <span className="min-w-0 flex-1"><Found text={option.label} part={text === current?.label ? "" : text} /></span>
                      <BaseCombobox.ItemIndicator className="grid size-7 flex-none place-items-center rounded-full bg-main text-on-main"><CheckIcon className="size-4.5" /></BaseCombobox.ItemIndicator>
                    </BaseCombobox.Item>
                  )}
                </BaseCombobox.List>
              </div>
            </BaseCombobox.Popup>
          </BaseCombobox.Positioner>
        </BaseCombobox.Portal>
      </BaseCombobox.Root>
    </Field>
  );
}

/** Underlines the letters that were typed. */
function Found({ text, part }: { text: string; part: string }) {
  const at = part.trim() ? text.toLowerCase().indexOf(part.trim().toLowerCase()) : -1;
  if (at < 0) return text;
  const end = at + part.trim().length;
  return <>{text.slice(0, at)}<mark className="bg-transparent text-accent underline decoration-2 underline-offset-4">{text.slice(at, end)}</mark>{text.slice(end)}</>;
}
