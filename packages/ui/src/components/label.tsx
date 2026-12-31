import type { ComponentProps, ReactNode } from "react";
import { cn } from "../lib/cn";
import { langOf } from "../lib/lang";

export interface LabelProps extends Omit<ComponentProps<"label">, "children"> {
  /** The words. */
  children: ReactNode;
  /** Id of the control it names. A press on the label goes there. */
  htmlFor?: string;
  /** Small picture before the words. */
  icon?: ReactNode;
  /** Adds a star. Put `required` on the control too, because that is what screen readers hear. */
  required?: boolean;
  /** Says that it can stay empty. Pass your own word to translate it. */
  optional?: boolean | string;
  /** A "span" names a group, which points back with `aria-labelledby`. */
  as?: "label" | "span";
}

/** Names a control. The fields of the library bring their own, so this is for what you build yourself. */
export function Label({ children, icon, required, optional, as: Name = "label", lang = langOf(children), className, ...props }: LabelProps) {
  const words = (
    <>
      {children}
      {required && <span aria-hidden="true" className="text-error"> *</span>}
      {optional && <span lang={langOf(optional)} className="font-medium text-ink-soft"> ({optional === true ? "optional" : optional})</span>}
    </>
  );
  return (
    <Name data-jiab="label" lang={lang} className={cn("w-fit text-lead font-bold forced-colors:border-0", icon ? "flex items-center gap-2" : "block", className)} {...props}>
      {icon && <span aria-hidden="true" className="flex-none text-accent [&>svg]:size-5.5 color-icon:size-7.5">{icon}</span>}
      {icon ? <span className="min-w-0">{words}</span> : words}
    </Name>
  );
}
