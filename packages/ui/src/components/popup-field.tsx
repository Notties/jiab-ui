"use client";
import { Popover } from "@base-ui/react/popover";
import { useState, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { useSound } from "../lib/sound";
import { turn, useJump } from "../lib/use-jump";
import { boxError, boxOff, boxStyles, Field, InsideLabel, useRefuse, type FieldProps, type LabelInsideProps, type useField } from "./field";
import { popupStyles } from "./popup";

export interface PopupFieldProps extends FieldProps, LabelInsideProps {
  field: ReturnType<typeof useField>;
  /** The words in the field, or nothing while nothing is picked. */
  value?: string;
  placeholder: string;
  icon: ReactNode;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  popupClassName?: string;
  /** For forms: the name, and what is sent under it. */
  name?: string;
  sent?: string;
  /** What opens under it. Call `close` when somebody is done. */
  children: (close: () => void) => ReactNode;
}

/** A field you press instead of type in. Something bigger opens under it, such as a month. */
export function PopupField({ field, label, hint, error, success, optional, labelInside, value, placeholder, icon, disabled, required, className, popupClassName, name, sent = "", children }: PopupFieldProps) {
  const play = useSound();
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<string>();
  const box = useRefuse<HTMLButtonElement>(error);
  const words = useJump<HTMLSpanElement>(value, turn);
  return (
    <Field {...field} {...{ label, hint, error, success, optional, required, labelInside, className }}>
      <Popover.Root
        open={open}
        onOpenChange={(next) => {
          play(next ? "pop" : "tuck");
          // it opens at the end of the page, so it takes the colors of this part of it along
          if (next) setTheme(document.getElementById(field.inputId)?.closest<HTMLElement>("[data-theme]")?.dataset.theme);
          setOpen(next);
        }}
      >
        <Popover.Trigger
          ref={box}
          id={field.inputId}
          disabled={disabled}
          aria-labelledby={`${field.labelId} ${field.inputId}-value`}
          aria-describedby={field.describedBy}
          data-placeholder={value ? undefined : ""}
          className={cn(
            boxStyles,
            "group flex min-h-14 w-full cursor-pointer items-center gap-3 py-1 pr-2 pl-3.5 text-left text-label font-semibold focus-visible:outlined-focus data-popup-open:outlined-focus",
            labelInside && "min-h-16", disabled && cn(boxOff, "cursor-default"), error && boxError,
          )}
        >
          <span className="min-w-0 flex-1">
            {labelInside && (
              <InsideLabel
                as="span"
                {...field}
                {...{ label, optional, required }}
                className="group-focus-visible:text-accent group-data-popup-open:text-accent group-[[data-placeholder]:not([data-popup-open])]:translate-y-3.5 group-[[data-placeholder]:not([data-popup-open])]:scale-127"
              />
            )}
            <span
              ref={words}
              id={`${field.inputId}-value`}
              className={cn("block py-1 leading-snug", !value && "text-ink-soft", labelInside && "pt-0.5 pb-0 group-[[data-placeholder]:not([data-popup-open])]:opacity-0")}
            >
              {value ?? placeholder}
            </span>
          </span>
          <span className="grid size-10 flex-none place-items-center rounded-full bg-panel-soft text-accent group-data-popup-open:bg-main group-data-popup-open:text-on-main moving:gentle moving:group-hover:not-group-data-popup-open:-rotate-8 moving:group-data-popup-open:springing [&_svg]:size-5.5">
            {icon}
          </span>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Positioner data-theme={theme} align="start" sideOffset={12} collisionPadding={10} className="z-50 outline-none">
            <Popover.Popup
              aria-labelledby={field.labelId}
              initialFocus={() => document.getElementById(`${field.inputId}-popup`)?.querySelector<HTMLElement>("[data-start]") ?? true}
              className={cn(popupStyles, "max-h-(--available-height) overflow-y-auto", popupClassName)}
            >
              <div id={`${field.inputId}-popup`}>{children(() => setOpen(false))}</div>
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
      {name && <input type="hidden" name={name} value={sent} disabled={disabled} />}
    </Field>
  );
}
