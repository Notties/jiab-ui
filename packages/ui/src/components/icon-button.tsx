"use client";
import { Button as BaseButton } from "@base-ui/react/button";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "../lib/cn";
import { useSound, type SoundName } from "../lib/sound";
import { swell, useJump, type Move } from "../lib/use-jump";
import { keyTone, pressable, switchedOff, toneClasses, type ButtonSize, type Tone } from "./tone";

const sizes: Record<ButtonSize, string> = {
  sm: "size-12 [&_svg]:size-6 color-icon:size-8",
  md: "size-14 [&_svg]:size-6.5 color-icon:size-9.5",
  lg: "size-17 [&_svg]:size-8 color-icon:size-12",
};

export interface IconButtonProps extends Omit<ComponentProps<typeof BaseButton>, "className" | "children" | "aria-label" | "color"> {
  /** Spoken name. Always needed, because an icon alone says nothing. */
  label: string;
  /** The picture. */
  icon: ReactNode;
  /** What kind of action it is. */
  variant?: Exclude<Tone, "link">;
  /** 48, 56 or 68 px across. */
  size?: ButtonSize;
  /** Turns it into an on and off button. */
  pressed?: boolean;
  /** Little number in the corner. */
  count?: number;
  /** How the number is read. @default (n) => `${n} new` */
  countLabel?: (count: number) => string;
  /** Which sound to play. By default `tap`, and `on` or `off` with `pressed`. `false` keeps it silent. */
  sound?: SoundName | false;
  className?: string;
}

/** For small actions everybody knows. */
export function IconButton({
  label,
  icon,
  variant = "quiet",
  size = "md",
  pressed,
  count,
  countLabel = (n) => `${n} new`,
  sound = pressed === undefined ? "tap" : pressed ? "off" : "on",
  disabled = false,
  className,
  onClick,
  ...props
}: IconButtonProps) {
  const play = useSound();
  const picture = useJump<HTMLSpanElement>(pressed, swell);
  return (
    <BaseButton
      data-jiab="icon-button"
      aria-label={count && count > 0 ? `${label}, ${countLabel(count)}` : label}
      aria-pressed={pressed}
      disabled={disabled}
      className={cn(
        "relative inline-grid flex-none place-items-center rounded-full",
        sizes[size],
        disabled ? switchedOff : [pressable, "lively", toneClasses[variant], "aria-pressed:picked aria-pressed:text-accent"],
        className,
      )}
      onClick={(event) => {
        if (sound) play(sound, sound === "tap" ? keyTone[size] : 0);
        onClick?.(event);
      }}
      {...props}
    >
      <span ref={picture} data-picture="" className="grid place-items-center">{icon}</span>
      {count !== undefined && <CountBadge count={count} />}
    </BaseButton>
  );
}

const arrive: Move<number> = (now, before, node) => now > 0 && swell(now, before, node);

/** The little number used on icon buttons and tabs. It pops when it changes and is gone at 0. Hidden from screen readers: put the count in the name. */
export function CountBadge({ count }: { count: number }) {
  const badge = useJump<HTMLSpanElement, number>(count, arrive);
  return (
    <span
      ref={badge}
      aria-hidden="true"
      className={cn("absolute -top-2.5 -right-2.5 min-w-7.5 rounded-full border-2 border-edge bg-stop px-1.5 text-center text-note leading-6.5 font-bold text-on-tone moving:transition-[scale,opacity] moving:duration-200", count <= 0 && "scale-0 opacity-0")}
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}
