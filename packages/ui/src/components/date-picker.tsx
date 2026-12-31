"use client";
import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from "../icons";
import { cn } from "../lib/cn";
import { addDays, addMonths, clampDate, daysInMonth, formatDate, localToday, monthGrid, startOfMonth, weekday, type IsoDate } from "../lib/date";
import { useControlled } from "../lib/use-controlled";
import { turnPage, useJump } from "../lib/use-jump";
import { useSound } from "../lib/sound";
import { Field, useField, useRefuse, type FieldProps, type LabelInsideProps } from "./field";
import { IconButton } from "./icon-button";
import { PopupField } from "./popup-field";

export interface DatePickerProps extends FieldProps, LabelInsideProps {
  /** Shows a field with the day in it. The month opens under it when you press. */
  popup?: boolean;
  /** Words in the field while no day is picked. Only with `popup`. */
  placeholder?: string;
  /** A day as "YYYY-MM-DD". */
  value?: IsoDate | null;
  defaultValue?: IsoDate | null;
  onValueChange?: (value: IsoDate) => void;
  /** Earliest day. Pass "today" to turn off past days. */
  min?: IsoDate | "today";
  /** Latest day. */
  max?: IsoDate;
  /** Turns off single days, such as weekends. */
  isDayOff?: (day: IsoDate) => boolean;
  /** Language of the month and day names, such as "th-TH". */
  locale?: string;
  /** 0 for Sunday, 1 for Monday. */
  weekStartsOn?: 0 | 1 | 6;
  /** Words for the buttons, to translate them. */
  labels?: Partial<typeof defaultLabels>;
  name?: string;
  id?: string;
  /** Only with `popup`. */
  disabled?: boolean;
  required?: boolean;
  className?: string;
}

const defaultLabels = { previous: "Month before", next: "Month after", today: "today" };
const never = () => () => {};
/** null on the server, which cannot know what day it is for the player. */
const useToday = () => useSyncExternalStore(never, () => localToday(), () => null);

/** For one day. Shows the month right away, or in a popup under a field. */
export function DatePicker({
  label, hint, error, success, optional, labelInside, popup, placeholder = "Pick a day", value, defaultValue = null, onValueChange, locale = "en-US", name, id, disabled, required, className, ...rest
}: DatePickerProps) {
  const field = useField(id, { hint, error, success });
  const [picked, setPicked] = useControlled<IsoDate | null>(value, defaultValue, onValueChange as (v: IsoDate | null) => void);
  const box = useRefuse(error);

  if (popup) {
    return (
      <PopupField
        {...{ field, label, hint, error, success, optional, labelInside, placeholder, disabled, required, name }}
        sent={picked ?? ""}
        value={picked ? formatDate(picked, locale, { dateStyle: "long" }) : undefined}
        icon={<CalendarIcon />}
        className={className}
        popupClassName="w-90 max-w-[calc(100vw-1.25rem)] p-2.5 pb-3"
      >
        {(close) => (
          <Month
            {...rest}
            {...{ field, locale, picked }}
            onPick={(day) => {
              setPicked(day);
              close();
            }}
          />
        )}
      </PopupField>
    );
  }
  return (
    <Field as="span" {...field} {...{ label, hint, error, success, optional, required, className }}>
      <div
        ref={box}
        data-jiab="date-picker"
        role="group"
        aria-labelledby={field.labelId}
        aria-describedby={field.describedBy}
        className={cn("surface-paper outlined overflow-x-clip rounded-[1.25rem] px-1.5 pt-3 pb-3.5 sm:px-3", error && "outlined-error")}
      >
        <Month {...rest} {...{ field, locale, picked }} onPick={setPicked} />
        {name && <input type="hidden" name={name} value={picked ?? ""} />}
      </div>
    </Field>
  );
}

interface MonthProps extends Pick<DatePickerProps, "min" | "max" | "isDayOff" | "weekStartsOn" | "labels"> {
  field: ReturnType<typeof useField>;
  locale: string;
  picked: IsoDate | null;
  onPick: (day: IsoDate) => void;
}

/** A month of days, with the arrows to go to another one. */
function Month({ field, picked, onPick, min, max, isDayOff, locale, weekStartsOn = 0, labels }: MonthProps) {
  const words = { ...defaultLabels, ...labels };
  const play = useSound();
  const today = useToday();
  const [cursor, setCursor] = useState<IsoDate | null>(null);
  const moveFocus = useRef(false);

  const from = min === "today" ? (today ?? undefined) : min;
  const start = cursor ?? picked ?? today;
  const view = start && clampDate(start, from, max);
  const month = view ? startOfMonth(view) : "";
  const grid = useRef<HTMLDivElement>(null);
  const days = useJump<HTMLDivElement, string>(month, turnPage);
  const title = useJump<HTMLElement, string>(month, turnPage);

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    grid.current?.querySelector<HTMLElement>(`[data-day="${view}"]`)?.focus({ preventScroll: true });
  }, [view, grid]);

  if (!view) {
    // before the page is awake there is no today: keep the space so nothing jumps
    return <div className="min-h-88" />;
  }

  const go = (day: IsoDate) => setCursor(clampDate(day, from, max));
  const onKeyDown = (event: KeyboardEvent) => {
    const col = (weekday(view) - weekStartsOn + 7) % 7;
    const target: Partial<Record<string, IsoDate>> = {
      ArrowRight: addDays(view, 1),
      ArrowLeft: addDays(view, -1),
      ArrowDown: addDays(view, 7),
      ArrowUp: addDays(view, -7),
      Home: addDays(view, -col),
      End: addDays(view, 6 - col),
      PageDown: addMonths(view, event.shiftKey ? 12 : 1),
      PageUp: addMonths(view, event.shiftKey ? -12 : -1),
    };
    const next = target[event.key];
    if (!next) return;
    event.preventDefault();
    if (clampDate(next, from, max) === view) return;
    moveFocus.current = true;
    go(next);
  };
  const firstDay = month;
  const lastDay = addDays(firstDay, daysInMonth(view) - 1);
  const weeks = monthGrid(view, weekStartsOn);
  // 2023-01-01 was a Sunday, which makes it a handy ruler for weekday names
  const weekdays = Array.from({ length: 7 }, (_, i) => addDays("2023-01-01", (i + weekStartsOn) % 7));

  return (
    <div className="@container">
      <div className="flex items-center justify-between gap-2 px-1">
        <IconButton size="sm" label={words.previous} icon={<ChevronLeftIcon />} sound="page" disabled={from !== undefined && firstDay <= from} onClick={() => go(addMonths(view, -1))} />
        <b ref={title} aria-live="polite" id={`${field.inputId}-month`} className="text-center text-xl font-bold text-balance @max-[17rem]:text-lead">{formatDate(view, locale, { month: "long", year: "numeric" })}</b>
        <IconButton size="sm" label={words.next} icon={<ChevronRightIcon />} sound="page" disabled={max !== undefined && lastDay >= max} onClick={() => go(addMonths(view, 1))} />
      </div>
      <div role="grid" aria-labelledby={`${field.labelId} ${field.inputId}-month`} onKeyDown={onKeyDown}>
        <div role="row" className="grid grid-cols-7">
          {weekdays.map((day) => (
            <span key={day} role="columnheader" aria-label={formatDate(day, locale, { weekday: "long" })} className="pt-2 pb-1 text-center text-note font-semibold">
              {formatDate(day, locale, { weekday: "short" }).slice(0, 2)}
            </span>
          ))}
        </div>
        <div ref={days} role="rowgroup">
          <div ref={grid} role="presentation" className="isolate">
            {weeks.map((week, r) => (
              <div key={r} role="row" className="grid grid-cols-7">
                {week.map((day, c) => {
                  if (!day) return <span key={c} role="gridcell" />;
                  const outside = clampDate(day, from, max) !== day;
                  const off = outside || Boolean(isDayOff?.(day));
                  const on = day === picked;
                  return (
                    <span key={c} role="gridcell" aria-selected={on} className="grid place-items-center">
                      <button
                        type="button"
                        data-day={day}
                        data-picked={on || undefined}
                        data-start={day === view ? "" : undefined}
                        tabIndex={day === view ? 0 : -1}
                        disabled={outside}
                        aria-disabled={off || undefined}
                        aria-label={`${formatDate(day, locale, { dateStyle: "full" })}${day === today ? `, ${words.today}` : ""}`}
                        className={cn(
                          "relative grid min-h-11.5 w-full max-w-12.5 cursor-pointer place-items-center rounded-full text-lead font-semibold [--ring-offset:2px] focus-visible:z-1 focus-visible:focus-ring forced-colors:data-picked:border-2",
                          on ? "text-label font-bold text-on-main" : !off && "hover:bg-panel-soft",
                          off ? !on && "cursor-default font-medium text-[color-mix(in_oklab,var(--jiab-ink),var(--jiab-paper)_38%)] line-through" : "moving:active:scale-85",
                          // the number turns light together with its key, so it can be read all the time
                          !off && (on ? "moving:transition-[scale] moving:duration-260" : "moving:gentle"),
                          day === today && "after:absolute after:bottom-1.25 after:h-1 after:w-4.5 after:rounded-full after:bg-current",
                        )}
                        onClick={() => {
                          if (off) return play("no");
                          play("pick", 4);
                          setCursor(day);
                          onPick(day);
                        }}
                      >
                        {/* another month brings its own key, so it does not snap on or fade while you only turn the page */}
                        <span key={month} aria-hidden="true" className={cn("absolute inset-0 -z-1 rounded-full bg-main shadow-[0_3px_0_var(--jiab-main-lip)] forced-colors:hidden snaps [--snap:0.7]", on && "snaps-on")} />
                        {Number(day.slice(8))}
                      </button>
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
