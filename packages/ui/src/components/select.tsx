"use client";
import { Select as BaseSelect } from "@base-ui/react/select";
import type { ReactNode } from "react";
import { CheckIcon, ChevronDownIcon } from "../icons";
import { cn } from "../lib/cn";
import { useControlled } from "../lib/use-controlled";
import { swell, turn, useJump } from "../lib/use-jump";
import { useSound } from "../lib/sound";
import { boxError, boxOff, boxStyles, Field, InsideLabel, useField, useRefuse, type FieldProps, type LabelInsideProps } from "./field";
import { popupStyles, rowPicture } from "./popup";
import { RowMark } from "./row-mark";

export interface SelectOption<T extends string = string> {
  /** What you get back when it is picked. */
  value: T;
  /** Plain text, because typing a letter jumps to it. */
  label: string;
  /** Picture before the label. */
  art?: ReactNode;
  disabled?: boolean;
}

export interface SelectProps<T extends string = string> extends FieldProps, LabelInsideProps {
  /** What there is to pick from. */
  options: readonly SelectOption<T>[];
  value?: T | null;
  defaultValue?: T | null;
  onValueChange?: (value: T) => void;
  placeholder?: string;
  name?: string;
  id?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
}

/** One choice from a longer list. Five or fewer? Use RadioGroup instead. */
export function Select<T extends string>({
  label, hint, error, success, optional, labelInside, options, value, defaultValue = null, onValueChange, placeholder = "Pick one", name, id, disabled, required, className,
}: SelectProps<T>) {
  const field = useField(id, { hint, error, success });
  const play = useSound();
  const [picked, setPicked] = useControlled<T | null>(value, defaultValue, onValueChange as (v: T | null) => void);
  const current = options.find((o) => o.value === picked);
  const box = useRefuse<HTMLButtonElement>(error);
  const pick = (to: T | "" | null | undefined) => play("pick", 2 + options.findIndex((o) => o.value === to));
  const picture = useJump<HTMLSpanElement>(picked, swell);
  const words = useJump<HTMLSpanElement>(picked, turn);
  return (
    <Field {...field} {...{ label, hint, error, success, optional, required, labelInside, className }}>
      <BaseSelect.Root
        items={options}
        value={picked}
        name={name}
        disabled={disabled}
        required={required}
        modal={false}
        onOpenChange={(open, { reason }) => (reason === "item-press" ? pick(picked) : play(open ? "pop" : "tuck"))}
        onValueChange={(next) => {
          pick(next as T | null);
          setPicked(next as T | null);
        }}
      >
        <BaseSelect.Trigger
          ref={box}
          id={field.inputId}
          data-jiab="select"
          aria-labelledby={`${field.labelId} ${field.inputId}-value`}
          aria-describedby={field.describedBy}
          aria-invalid={field.invalid}
          className={cn(boxStyles, "group flex min-h-14 w-full cursor-pointer items-center gap-3 py-1 pr-2 pl-1.75 text-left text-label font-semibold focus-visible:outlined-focus data-popup-open:outlined-focus", !current?.art && "pl-3.5", labelInside && "min-h-16", disabled && cn(boxOff, "cursor-default"), error && boxError)}
        >
          {current?.art && <span ref={picture} className="grid size-10 flex-none place-items-center rounded-xl bg-panel-soft p-0.5 [&>img]:w-full">{current.art}</span>}
          <span className="min-w-0 flex-1">
            {labelInside && (
              <InsideLabel
                as="span"
                {...field}
                {...{ label, optional, required }}
                className="group-focus-visible:text-accent group-data-popup-open:text-accent group-[[data-placeholder]:not([data-popup-open])]:translate-y-3.5 group-[[data-placeholder]:not([data-popup-open])]:scale-127"
              />
            )}
            <BaseSelect.Value
              ref={words}
              id={`${field.inputId}-value`}
              placeholder={placeholder}
              className={cn("block py-1 leading-snug data-placeholder:text-ink-soft", labelInside && "pt-0.5 pb-0 group-[[data-placeholder]:not([data-popup-open])]:opacity-0")}
            />
          </span>
          <BaseSelect.Icon className="grid size-9 flex-none place-items-center rounded-full bg-panel-soft text-accent group-data-popup-open:rotate-180 group-data-popup-open:bg-main group-data-popup-open:text-on-main moving:gentle moving:group-hover:not-group-data-popup-open:translate-y-0.75 moving:group-data-popup-open:springing">
            <ChevronDownIcon className="size-5.5" />
          </BaseSelect.Icon>
        </BaseSelect.Trigger>
        <BaseSelect.Portal>
          <BaseSelect.Positioner alignItemWithTrigger={false} sideOffset={12} className="z-50 outline-none">
            <BaseSelect.Popup className={cn(popupStyles, "w-(--anchor-width)")}>
              <BaseSelect.List className="relative isolate grid max-h-[min(var(--available-height),24rem)] overflow-y-auto rounded-2xl">
                <RowMark />
                {options.map((option) => (
                  <BaseSelect.Item
                    key={option.value}
                    value={option.value}
                    disabled={option.disabled}
                    className="flex min-h-12.5 cursor-pointer items-center gap-3 rounded-2xl pr-3 pl-3 text-lead font-semibold outline-none data-disabled:cursor-default data-disabled:opacity-55 data-selected:font-bold forced-colors:data-highlighted:outline-2 forced-colors:data-highlighted:-outline-offset-2"
                  >
                    {option.art && <span className={cn("w-10 flex-none [&>img]:w-full", rowPicture)}>{option.art}</span>}
                    <BaseSelect.ItemText className="flex-1">{option.label}</BaseSelect.ItemText>
                    <BaseSelect.ItemIndicator className="grid size-7 place-items-center rounded-full bg-main text-on-main">
                      <CheckIcon className="size-4.5" />
                    </BaseSelect.ItemIndicator>
                  </BaseSelect.Item>
                ))}
              </BaseSelect.List>
            </BaseSelect.Popup>
          </BaseSelect.Positioner>
        </BaseSelect.Portal>
      </BaseSelect.Root>
    </Field>
  );
}
