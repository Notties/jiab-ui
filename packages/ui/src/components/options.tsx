"use client";
import { Fragment, useEffect, useId, useRef, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { CheckIcon } from "../icons";
import { cn } from "../lib/cn";
import { langOf } from "../lib/lang";
import { useControlled } from "../lib/use-controlled";
import { turn, useJump } from "../lib/use-jump";
import { useSound } from "../lib/sound";
import { Note } from "./field";
import { Label } from "./label";

const row = cn(
  "group/option relative flex min-h-15.5 cursor-pointer items-center gap-3 rounded-[1.125rem] border-3 border-transparent py-1.75 pr-4 pl-2.5 text-lead leading-tight font-semibold",
  "has-[input:focus-visible]:focus-ring has-disabled:cursor-default has-disabled:border-panel-soft has-disabled:text-ink-soft",
);
/** On its own, a row turns into the chosen key itself. */
const alone = cn(
  "bg-panel-soft contrast-line hover:bg-panel-deep has-checked:picked has-disabled:bg-transparent",
  "moving:transition-[background-color,border-color,box-shadow] moving:duration-200",
);
/** In a group, the white key of an option comes up in its place when you pick it. Two layers behind the words: the background, and the key on top of it. */
const inGroup = cn(
  "before:absolute before:-inset-0.75 before:-z-2 before:rounded-[inherit] before:bg-panel-soft before:contrast-line has-disabled:before:bg-transparent",
  "not-has-disabled:hover:before:bg-panel-deep moving:before:gentle",
  "after:absolute after:-inset-0.75 after:-z-1 after:rounded-[inherit] after:border-3 after:picked after:snaps has-checked:after:snaps-on forced-colors:after:hidden",
);

const cover = "peer absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-default";
const mark = cn(
  "grid size-8.5 flex-none place-items-center border-2 border-outline bg-paper text-on-main",
  "peer-checked:border-main peer-checked:bg-main peer-disabled:border-panel-deep peer-disabled:bg-transparent",
  "moving:springing moving:group-active/option:not-peer-disabled:scale-80",
);
/** A picture leans under the pointer. When it is chosen it stands up again, a little larger. */
const art = "moving:*:gentle moving:peer-checked:*:springing";
const artBox = cn("pointer-events-none -my-1.5 ml-auto grid w-11 flex-none place-items-center [&>img]:w-full", art, "peer-checked:*:scale-115 moving:group-hover/option:not-peer-disabled:not-peer-checked:*:-rotate-8");
/** A small round check that is stamped on. */
const stamp = "absolute -top-3 -right-2.5 grid size-8.5 scale-0 -rotate-90 place-items-center rounded-full border-3 border-edge bg-main text-on-main peer-checked:scale-100 peer-checked:rotate-0 moving:gentle moving:peer-checked:springing moving:peer-checked:delay-120";

function Words({ label, hint }: { label: ReactNode; hint?: ReactNode }) {
  return (
    <span className="min-w-0">
      <span lang={langOf(label)} className="block leading-tight">{label}</span>
      {hint && <small className="block text-note font-medium text-ink-soft">{hint}</small>}
    </span>
  );
}

type NativeCheck = Omit<ComponentProps<"input">, "type" | "className" | "children" | "size">;

export interface CheckboxProps extends NativeCheck {
  label: ReactNode;
  /** A second line, read after the label. */
  hint?: ReactNode;
  /** Picture on the right. */
  art?: ReactNode;
  /** Called with on or off. */
  onCheckedChange?: (checked: boolean) => void;
  className?: string;
}

/** Pick as many as you like. The whole row is the target. */
export function Checkbox({ label, hint, art, onCheckedChange, onChange, className, ...props }: CheckboxProps) {
  const play = useSound();
  return (
    <label data-jiab="checkbox" className={cn(row, alone, className)}>
      <input
        type="checkbox"
        className={cover}
        onChange={(event) => {
          play(event.target.checked ? "check" : "uncheck");
          onChange?.(event);
          onCheckedChange?.(event.target.checked);
        }}
        {...props}
      />
      {/* the check is drawn from left to right */}
      <span className={cn(mark, "rounded-[0.625rem] peer-checked:*:[clip-path:inset(0)]")}>
        <CheckIcon className="size-6 [clip-path:inset(0_100%_0_0)] moving:transition-[clip-path] moving:delay-60 moving:duration-240" />
      </span>
      <Words label={label} hint={hint} />
      {art && <span className={artBox}>{art}</span>}
    </label>
  );
}

/** On or off, right away, with no save button. */
export function Switch({ label, hint, onCheckedChange, onChange, className, ...props }: Omit<CheckboxProps, "art">) {
  const play = useSound();
  return (
    <label data-jiab="switch" className={cn("group/option relative flex min-h-13 cursor-pointer items-center justify-between gap-3 text-lead leading-tight font-semibold has-disabled:cursor-default has-disabled:text-ink-soft", className)}>
      <Words label={label} hint={hint} />
      <input
        type="checkbox"
        role="switch"
        className={cover}
        onChange={(event) => {
          play(event.target.checked ? "on" : "off");
          onChange?.(event);
          onCheckedChange?.(event.target.checked);
        }}
        {...props}
      />
      <span className="relative h-10 w-17 flex-none rounded-full bg-outline shadow-[inset_0_3px_0_rgb(18_15_38/0.16)] peer-checked:bg-main peer-focus-visible:focus-ring peer-disabled:opacity-50 moving:transition-colors moving:duration-200">
        {/* A small key. While you hold it, it stretches to the other side. Then the side in front goes first and the back follows */}
        <span
          className={cn(
            "absolute top-1 right-[calc(100%-2.25rem)] bottom-1.75 left-1 grid place-items-center rounded-full bg-white text-accent shadow-[0_3px_0_rgb(18_15_38/0.28)]",
            "group-has-checked/option:right-1 group-has-checked/option:left-[calc(100%-2.25rem)] group-has-checked/option:*:[clip-path:inset(0)]",
            "moving:[transition:left_200ms_var(--ease-glide),right_300ms_var(--ease-glide)] moving:group-has-checked/option:[transition:right_200ms_var(--ease-glide),left_300ms_var(--ease-glide)]",
            "moving:group-has-enabled/option:group-active/option:right-[calc(100%-2.875rem)] moving:group-has-enabled/option:group-has-checked/option:group-active/option:right-1 moving:group-has-enabled/option:group-has-checked/option:group-active/option:left-[calc(100%-2.875rem)]",
          )}
        >
          <CheckIcon className="size-5 [clip-path:inset(0_100%_0_0)] moving:transition-[clip-path] moving:duration-200 moving:group-has-checked/option:delay-120" />
        </span>
      </span>
    </label>
  );
}

export interface OptionGroupProps extends Omit<ComponentProps<"div">, "role"> {
  label: ReactNode;
  /** Shown under the group until there is an error. */
  hint?: ReactNode;
  /** What is wrong and how to fix it. */
  error?: ReactNode;
}

/** A heading for checkboxes or switches that belong together. The name is read before each one. */
export function OptionGroup({ label, hint, error, className, children, ...props }: OptionGroupProps) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} aria-describedby={hint || error ? `${id}-note` : undefined} className={cn("grid w-full grid-cols-1 gap-2.5", className)} {...props}>
      <Label as="span" id={id}>{label}</Label>
      {children}
      <Note id={`${id}-note`} hint={hint} error={error} />
    </div>
  );
}

export interface ChoiceOption<T extends string = string> {
  /** What you get back when it is picked. */
  value: T;
  /** What people read. */
  label: ReactNode;
  /** A second line, read after the label. */
  hint?: ReactNode;
  /** Picture on the right. */
  art?: ReactNode;
  disabled?: boolean;
}

interface ChoiceProps<T extends string, O extends ChoiceOption<T>> {
  label: ReactNode;
  /** What there is to pick from. */
  options: readonly O[];
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
  /** Shown under the group until there is an error. */
  hint?: ReactNode;
  /** What is wrong and how to fix it. */
  error?: ReactNode;
  /** Name for form submits. */
  name?: string;
  required?: boolean;
  className?: string;
}

function useChoice<T extends string>({ value, defaultValue, onValueChange, name }: ChoiceProps<T, ChoiceOption<T>>) {
  const auto = useId();
  const play = useSound();
  const [picked, setPicked] = useControlled<T | "">(value, defaultValue ?? "", onValueChange as (v: T | "") => void);
  const radio = (option: ChoiceOption<T>, index: number) => ({
    type: "radio" as const,
    name: name ?? auto,
    value: option.value,
    checked: picked === option.value,
    disabled: option.disabled,
    onChange: () => {
      play("pick", index + 1);
      setPicked(option.value);
    },
  });
  return { radio, id: auto };
}

export type RadioGroupProps<T extends string = string> = ChoiceProps<T, ChoiceOption<T>>;

/** Pick exactly one. Give it a default, so nobody gets stuck. */
export function RadioGroup<T extends string>(props: RadioGroupProps<T>) {
  const { label, options, hint, error, required, className } = props;
  const { radio, id } = useChoice(props);
  return (
    <div role="radiogroup" aria-labelledby={id} aria-describedby={hint || error ? `${id}-note` : undefined} aria-required={required} className={cn("relative isolate grid w-full grid-cols-1 gap-2.5", className)}>
      <Label as="span" id={id} required={required}>{label}</Label>
      {options.map((option, i) => (
        <label key={option.value} data-jiab="radio" className={cn(row, inGroup, "after:[--snap:0.98_0.8]")}>
          <input className={cover} required={required} {...radio(option, i)} />
          <span className={cn(mark, "rounded-full peer-checked:*:scale-100 moving:peer-checked:*:springing")}><span className="size-3.5 scale-0 rounded-full bg-current moving:gentle" /></span>
          <Words label={option.label} hint={option.hint} />
          {option.art && <span className={artBox}>{option.art}</span>}
        </label>
      ))}
      <Note id={`${id}-note`} hint={hint} error={error} />
    </div>
  );
}

export interface PictureOption<T extends string = string> extends Omit<ChoiceOption<T>, "hint"> {
  /** The picture. */
  art: ReactNode;
  /** Background behind the picture. Any CSS color. */
  color?: string;
  /** Why it is off, read after the name. */
  disabledReason?: string;
}

export interface PictureChoiceProps<T extends string = string> extends ChoiceProps<T, PictureOption<T>> {
  /** How many side by side. */
  columns?: number;
}

/** A radio group for things you know by sight. */
export function PictureChoice<T extends string>(props: PictureChoiceProps<T>) {
  const { label, options, hint, error, required, columns = 3, className } = props;
  const { radio, id } = useChoice(props);
  return (
    <div role="radiogroup" aria-labelledby={id} aria-describedby={hint || error ? `${id}-note` : undefined} aria-required={required} className={cn("grid w-full grid-cols-1 gap-2.5", className)}>
      <Label as="span" id={id} required={required}>{label}</Label>
      <div className="relative isolate grid gap-2.5 sm:gap-3.5" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
          {options.map((option, i) => (
          <label
            key={option.value}
            data-jiab="picture-choice"
            className={cn(
              "group/option relative grid justify-items-center gap-1.5 rounded-[1.125rem] border-3 border-transparent p-1 pb-2 text-body font-semibold has-[input:focus-visible]:focus-ring",
              inGroup,
              option.disabled ? "text-ink-soft has-disabled:before:bg-panel-soft" : "cursor-pointer",
            )}
          >
            <input className={cover} required={required} {...radio(option, i)} />
            {/* the picture comes up under the pointer, and is a little larger once it is chosen */}
            <span
              className={cn(
                "block h-22 w-full overflow-hidden rounded-xl bg-(--tile) sm:h-26 [&>img]:mx-auto [&>img]:mt-1 [&>img]:w-28",
                art,
                "*:origin-bottom peer-checked:*:scale-110 moving:group-active/option:not-peer-disabled:*:scale-95 moving:group-hover/option:not-peer-disabled:not-peer-checked:*:-translate-y-1.5",
                option.disabled && "opacity-45 saturate-25",
              )}
              style={{ "--tile": option.color ?? "var(--jiab-common)" } as CSSProperties}
            >
              {option.art}
            </span>
            <span>
              {option.label}
              {option.disabled && option.disabledReason && <span className="sr-only">, {option.disabledReason}</span>}
            </span>
            <span className={stamp}><CheckIcon className="size-5" /></span>
          </label>
        ))}
      </div>
      <Note id={`${id}-note`} hint={hint} error={error} />
    </div>
  );
}

export interface ColorOption<T extends string = string> extends Omit<ChoiceOption<T>, "hint" | "art" | "label"> {
  /** Name of the color. Shown when it is picked, and read out. */
  label: string;
  /** Any CSS color. Without one the dot is white. */
  color?: string;
  /** A small picture in the dot, for a choice that is not a color, such as "None" or "Its own". */
  art?: ReactNode;
}

export type ColorChoiceProps<T extends string = string> = ChoiceProps<T, ColorOption<T>>;

/** A row of round colors to pick one from. The name of the picked one stands next to the label. */
export function ColorChoice<T extends string>(props: ColorChoiceProps<T>) {
  const { label, options, hint, error, required, className } = props;
  const { radio, id } = useChoice(props);
  const items = options.map((option, i) => ({ option, input: radio(option, i) }));
  const chosen = items.find(({ input }) => input.checked)?.option.label;
  const name = useJump<HTMLSpanElement>(chosen, turn);
  return (
    <div role="radiogroup" aria-labelledby={id} aria-describedby={hint || error ? `${id}-note` : undefined} aria-required={required} className={cn("grid w-full grid-cols-1 gap-1.5", className)}>
      <span className="flex flex-wrap items-baseline gap-x-2.5">
        <Label as="span" id={id} required={required}>{label}</Label>
        <span ref={name} aria-hidden="true" className="text-body font-medium text-ink-soft">{chosen}</span>
      </span>
      <div className="-mx-1 flex flex-wrap gap-0.5">
        {items.map(({ option, input }) => (
          <label key={option.value} data-jiab="color-choice" title={option.label} className={cn("group/option relative grid size-12 place-items-center rounded-full after:pointer-events-none after:absolute after:inset-0 after:rounded-full after:border-[3.5px] after:border-ink after:[--snap:1.2] after:snaps has-checked:after:snaps-on", option.disabled ? "opacity-40" : "cursor-pointer")}>
            <input aria-label={option.label} className={cover} required={required} {...input} />
            <span
              className={cn(
                "grid size-8.5 place-items-center rounded-full border-3 border-edge bg-(--dot) [&>:is(svg,img)]:size-6 shadow-[0_0_0_1.5px_var(--jiab-outline)] forced-color-adjust-none peer-checked:scale-118 peer-focus-visible:focus-ring peer-focus-visible:[--ring-offset:5px]",
                "moving:gentle moving:peer-checked:springing moving:group-hover/option:not-peer-disabled:not-peer-checked:scale-112 moving:group-active/option:not-peer-disabled:scale-90",
              )}
              style={{ "--dot": option.color ?? "var(--jiab-bright)" } as CSSProperties}
            >
              {option.art}
            </span>
          </label>
        ))}
      </div>
      <Note id={`${id}-note`} hint={hint} error={error} />
    </div>
  );
}

const tilePicture =
  "has-checked:[&>:is(svg,img)]:scale-112 moving:[&>:is(svg,img)]:gentle moving:has-checked:[&>:is(svg,img)]:springing moving:not-has-checked:hover:[&>:is(svg,img)]:-rotate-8 moving:active:[&>:is(svg,img)]:scale-90";

export interface TileOption<T extends string = string> extends Omit<ChoiceOption<T>, "hint" | "label"> {
  /** What it is called. Read out, also when `words` is "hidden". */
  label: string;
  /** The picture. Leave it out for a tile with only its name, such as "None". */
  art?: ReactNode;
  /** Tiles with another group than the one before get a line between them. */
  group?: string;
}

export interface TileChoiceProps<T extends string = string> extends ChoiceProps<T, TileOption<T>> {
  /** How many side by side. Where there is no room for that many, fewer. */
  columns?: number;
  /** Puts the tiles in this many rows that scroll sideways, for a long set. Used instead of `columns`. */
  rows?: number;
  /** Where the name goes: under the picture, beside it, or only for screen readers. */
  words?: "under" | "beside" | "hidden";
}

/** Narrower than this, a tile would break its own name in two. */
const leastWidth = { under: "4.1875rem", beside: "min(100%, 10.5rem)", hidden: "3.5rem" };

/** Small pictures to pick one from: a sticker, a shape, a kind of thing. */
export function TileChoice<T extends string>(props: TileChoiceProps<T>) {
  const { label, options, hint, error, required, columns = 4, rows, words = "under", className } = props;
  const { radio, id } = useChoice(props);
  const strip = useRef<HTMLDivElement>(null);
  // the picked one is in view from the start, without moving the page
  useEffect(() => {
    const row = strip.current;
    const picked = row?.querySelector("input:checked")?.parentElement;
    if (rows && row && picked) row.scrollTo({ left: picked.offsetLeft - (row.clientWidth - picked.offsetWidth) / 2, behavior: "instant" });
  }, [rows, strip]);
  return (
    <div role="radiogroup" aria-labelledby={id} aria-describedby={hint || error ? `${id}-note` : undefined} aria-required={required} className={cn("grid w-full grid-cols-1 gap-2.5", className)}>
      <Label as="span" id={id} required={required}>{label}</Label>
      <div
        ref={strip}
        className={cn("relative isolate grid gap-2", rows && "-mx-1.5 auto-cols-max grid-flow-col justify-start overflow-x-auto overscroll-x-contain px-1.5 pt-1 pb-3 [scrollbar-color:var(--jiab-lip)_transparent] [scrollbar-width:thin]")}
        style={rows ? { gridTemplateRows: `repeat(${rows}, auto)` } : { gridTemplateColumns: `repeat(auto-fill, minmax(max(${leastWidth[words]}, (100% - ${columns - 1} * 0.5rem) / ${columns} - 0.5px), 1fr))` }}
      >
          {options.map((option, i) => (
          <Fragment key={option.value}>
            {rows && i > 0 && option.group !== options[i - 1]!.group && <span aria-hidden="true" className="row-span-full my-2 w-1 rounded-full bg-panel-deep" />}
            <label
              data-jiab="tile-choice"
              className={cn(
                "group/option relative grid min-h-17 content-center justify-items-center gap-0.5 rounded-[1.125rem] border-3 border-transparent py-1 text-center text-note leading-tight font-semibold",
                "has-[input:focus-visible]:focus-ring [--ring-offset:1px] [&>img]:h-11 [&>svg]:size-8 color-icon:size-11",
                inGroup,
                rows && "min-w-17",
                words === "beside" && "grid-flow-col items-center justify-center gap-2.5 px-3 text-lead leading-tight",
                option.disabled ? "text-ink-soft opacity-60 saturate-25 has-disabled:before:bg-panel-soft" : ["cursor-pointer", tilePicture],
              )}
            >
              <input className={cover} required={required} {...radio(option, i)} />
              {option.art}
              <span className={cn("wrap-anywhere", words === "hidden" && option.art && "sr-only")}>{option.label}</span>
            </label>
          </Fragment>
        ))}
      </div>
      <Note id={`${id}-note`} hint={hint} error={error} />
    </div>
  );
}
