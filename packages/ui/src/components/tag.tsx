"use client";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactNode } from "react";
import { StarIcon } from "../icons";
import { cn } from "../lib/cn";
import { langOf } from "../lib/lang";
import { useSound } from "../lib/sound";
import { CloseMark } from "./close-mark";

const tagStyles = cva("inline-flex items-center gap-1.75 rounded-full border-2 border-edge text-note font-bold [&_svg]:size-4.5 color-icon:size-6", {
  variants: {
    variant: {
      plain: "bg-panel-deep text-ink night:bg-dusk",
      common: "bg-common text-on-tone",
      special: "bg-special text-on-tone",
      rare: "bg-rare text-on-tone",
      go: "bg-go text-on-tone",
      stop: "bg-stop text-on-tone",
      coin: "bg-coin text-on-tone",
    },
    removable: { true: "min-h-11 pr-1 pl-4", false: "min-h-9 px-3.5" },
  },
  defaultVariants: { variant: "plain", removable: false },
});

export interface TagProps extends Omit<ComponentProps<"span">, "children"> {
  /** What it marks. */
  variant?: NonNullable<VariantProps<typeof tagStyles>["variant"]>;
  /** Special and rare bring their own stars, so color is never the only sign. */
  icon?: ReactNode;
  children: ReactNode;
  /** Shows a remove button and is called when it is pressed. */
  onRemove?: () => void;
  /** Name of the remove button, such as "Remove Fruit". */
  removeLabel?: string;
}

/** A small word that sorts or marks things. */
export function Tag({ variant = "plain", icon, onRemove, removeLabel, className, children, ...props }: TagProps) {
  const play = useSound();
  const stars = variant === "rare" ? <><StarIcon /><StarIcon /></> : variant === "special" ? <StarIcon /> : null;
  return (
    <span lang={langOf(children)} className={cn(tagStyles({ variant, removable: Boolean(onRemove) }), className)} {...props}>
      {icon ?? stars}
      {children}
      {onRemove && (
        <button type="button" aria-label={removeLabel ?? (typeof children === "string" ? `Remove ${children}` : "Remove")} onClick={() => { play("remove"); onRemove(); }} className="group/x grid size-11 cursor-pointer place-items-center rounded-full [--ring-offset:-4px] focus-visible:focus-ring">
          <CloseMark />
        </button>
      )}
    </span>
  );
}
