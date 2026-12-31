"use client";
import { useId, type ReactNode } from "react";
import { CheckIcon, ExclamationIcon } from "../icons";
import { cn } from "../lib/cn";
import { useSoundWhen } from "../lib/sound";
import { refuse, swell, useJump, type Move } from "../lib/use-jump";
import { Label } from "./label";

export interface FieldProps {
  label: ReactNode;
  /** Shown under the field until there is an error. */
  hint?: ReactNode;
  /** What is wrong and how to fix it. Turns the field into its error look. */
  error?: ReactNode;
  /** Good news, such as "Found it". Shown with a check. */
  success?: ReactNode;
  /** Marks the field as optional. Pass your own word to translate it. */
  optional?: boolean | string;
}

export interface LabelInsideProps {
  /** Puts the label in the field. It lies where the words go, and makes itself small on top once you type or pick something. */
  labelInside?: boolean;
}

export function useField(id: string | undefined, { hint, error, success }: Pick<FieldProps, "hint" | "error" | "success">) {
  const auto = useId();
  const inputId = id ?? auto;
  const note = Boolean(error || success || hint);
  return {
    inputId,
    labelId: `${inputId}-label`,
    noteId: `${inputId}-note`,
    describedBy: note ? `${inputId}-note` : undefined,
    invalid: error ? true : undefined,
  };
}

/** Label on top, control in the middle, one line of help underneath. With `labelInside` the control draws an InsideLabel itself. */
export function Field({
  label, hint, error, success, optional, required, inputId, labelId, noteId, as, labelInside, className, children,
}: FieldProps & { required?: boolean; inputId: string; labelId: string; noteId: string; as?: "label" | "span"; labelInside?: boolean; className?: string; children: ReactNode }) {
  return (
    <div className={cn("grid w-full min-w-0 grid-cols-1 content-start gap-2", className)}>
      {!labelInside && <Label id={labelId} htmlFor={as === "span" ? undefined : inputId} {...{ as, optional, required }}>{label}</Label>}
      {children}
      <Note id={noteId} hint={hint} error={error} success={success} />
    </div>
  );
}

/** The label in a field, small and on top. `className` says when and how far it comes down to lie where the words go. */
export function InsideLabel({ label, optional, required, inputId, labelId, as, className }: Pick<FieldProps, "label" | "optional"> & { required?: boolean; inputId: string; labelId: string; as?: "label" | "span"; className: string }) {
  return (
    <Label
      id={labelId}
      htmlFor={as === "span" ? undefined : inputId}
      // the padding keeps Thai marks whole, because a long label is cut
      className={cn("-my-1 max-w-[78%] origin-left truncate py-1 text-[0.9375rem] leading-5 font-medium text-ink-soft select-none moving:gentle", className)}
      {...{ as, optional, required }}
    >
      {label}
    </Label>
  );
}

const drop: Move<unknown> = () => [{ translate: "0 -60%", opacity: 0 }, { translate: "0 0", opacity: 1 }];

/** One line of help. When it turns into an error or good news, the new line drops in and its sign pops. */
export function Note({ id, hint, error, success }: Pick<FieldProps, "hint" | "error" | "success"> & { id?: string }) {
  const Icon = error ? ExclamationIcon : success ? CheckIcon : null;
  const kind = error ? "error" : success ? "success" : hint ? "hint" : "";
  const line = useJump<HTMLDivElement>(kind, drop);
  useSoundWhen(kind === "error", "no");
  useSoundWhen(kind === "success", "success");
  const sign = useJump<HTMLSpanElement>(kind, swell);
  return (
    <div ref={line} id={id} aria-live="polite" className={cn("flex min-h-6.5 items-center gap-2 pl-1 text-note text-ink-soft empty:hidden", error && "font-semibold text-error")}>
      {Icon && <span ref={sign} className="flex-none"><Icon className={cn("size-5 rounded-full p-0.75", error ? "bg-error text-paper" : "bg-go text-on-tone")} /></span>}
      {(error || success || hint) && <span>{error || success || hint}</span>}
    </div>
  );
}

/** For the box of a field: it shakes its head once when an error comes up. */
export const useRefuse = <T extends HTMLElement = HTMLDivElement>(error: ReactNode) => useJump<T, boolean>(Boolean(error), refuse);

/** The outlined box around text fields and the select. */
export const boxStyles = "relative rounded-2xl bg-paper text-ink outlined moving:transition-[border-color,box-shadow] moving:duration-150";
export const boxError = "outlined-error";
export const boxOff = "bg-panel-soft text-ink-soft [--box:var(--jiab-panel-deep)]";
export const counterStyles = "flex-none px-3 text-note font-semibold text-[color-mix(in_oklab,var(--jiab-ink),var(--jiab-paper)_22%)]";
export const placeholderStyles = "placeholder:text-[color-mix(in_oklab,var(--jiab-ink),var(--jiab-paper)_26%)] placeholder:opacity-100";

/** Nothing in the field and nobody in it: then the label lies where the words go, and the placeholder waits until you are there. */
export const waiting = "not-focus:placeholder:opacity-0!";
/** An empty field only counts as empty in CSS when it has a placeholder. */
export const holder = (placeholder: string | undefined, labelInside: boolean | undefined) => (labelInside ? placeholder || " " : placeholder);
