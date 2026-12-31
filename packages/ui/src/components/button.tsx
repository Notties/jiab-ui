"use client";
import { Button as BaseButton } from "@base-ui/react/button";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "../lib/cn";
import { langOf } from "../lib/lang";
import { useSound, type SoundName } from "../lib/sound";
import { buttonStyles, keyTone, pressLook, pressSound, switchedOff, type ButtonSize, type Tone } from "./tone";

export interface ButtonProps extends Omit<ComponentProps<typeof BaseButton>, "className" | "color"> {
  /** What kind of action it is. The same color always means the same thing. `link` is underlined words, for a small extra. */
  variant?: Tone;
  /** 48, 56 or 68 px tall. */
  size?: ButtonSize;
  /** Small picture or icon before the text. */
  icon?: ReactNode;
  /** Keeps the name and the width, shows dots, ignores presses. */
  loading?: boolean;
  /** Read after the name while loading. */
  loadingLabel?: string;
  /** As wide as its place, for the bottom of a phone screen. */
  fullWidth?: boolean;
  /** Which sound to play. By default `coin` for a coin button, `link` for underlined words and `tap` for the rest. `false` keeps it silent. */
  sound?: SoundName | false;
  className?: string;
}

/** Anything the player can do. One primary button per screen, the rest stay quiet. */
export function Button({
  variant = "primary",
  size = "md",
  icon,
  loading = false,
  loadingLabel = "working",
  fullWidth = false,
  sound = pressSound(variant),
  disabled = false,
  focusableWhenDisabled,
  className,
  onClick,
  children,
  ...props
}: ButtonProps) {
  const play = useSound();
  const off = disabled && !loading;
  return (
    <BaseButton
      data-jiab="button"
      lang={langOf(children)}
      disabled={disabled || loading}
      focusableWhenDisabled={loading || focusableWhenDisabled}
      aria-busy={loading || undefined}
      className={cn(buttonStyles({ size, fullWidth }), off ? switchedOff : pressLook(variant, loading), loading && "cursor-progress", className)}
      onClick={(event) => {
        if (sound) play(sound, sound === "tap" ? keyTone[size] : 0);
        onClick?.(event);
      }}
      {...props}
    >
      {loading ? (
        <span className="grid place-items-center *:[grid-area:1/1]">
          <span className="inline-flex items-center gap-2 opacity-0">
            {icon}
            {children}
          </span>
          <span className="sr-only">, {loadingLabel}</span>
          <span className="flex gap-1.75" aria-hidden="true">
            {[0, 120, 240].map((delay) => (
              <i key={delay} className="size-2.25 rounded-full bg-current moving:animate-dot" style={{ animationDelay: `${delay}ms` }} />
            ))}
          </span>
        </span>
      ) : (
        <>
          {icon}
          {children}
        </>
      )}
    </BaseButton>
  );
}
