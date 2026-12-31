"use client";
import { useEffect, useEffectEvent, useRef, type ComponentProps, type ReactNode } from "react";
import { CheckColorIcon, CrossColorIcon, InfoColorIcon, WarningColorIcon } from "../color-icons";
import { cn } from "../lib/cn";
import { leave } from "../lib/leave";
import { useSound } from "../lib/sound";
import { CloseMark } from "./close-mark";

const tones = {
  info: { icon: <InfoColorIcon look="sticker" />, sound: "bell", className: "[--art:var(--jiab-rare)] [--lip:color-mix(in_oklab,var(--jiab-rare),var(--jiab-on-tone)_38%)]" },
  success: { icon: <CheckColorIcon look="sticker" />, sound: "success", className: "[--art:var(--jiab-go)] [--lip:color-mix(in_oklab,var(--jiab-go),var(--jiab-on-tone)_38%)]" },
  warning: { icon: <WarningColorIcon look="sticker" />, sound: "warning", className: "[--art:var(--jiab-coin)] [--lip:color-mix(in_oklab,var(--jiab-coin),var(--jiab-on-tone)_38%)]" },
  danger: { icon: <CrossColorIcon look="sticker" />, sound: "no", className: "[--art:var(--jiab-stop)] [--lip:color-mix(in_oklab,var(--jiab-stop),var(--jiab-on-tone)_38%)]" },
} as const;

export interface BannerProps extends Omit<ComponentProps<"div">, "title"> {
  /** How serious it is. Each one has its own sign. */
  tone?: keyof typeof tones;
  /** The message, in one sentence. */
  title: ReactNode;
  /** One or two sentences. */
  children?: ReactNode;
  /** A picture instead of the icon. */
  art?: ReactNode;
  /** One small Button or ButtonLink. */
  action?: ReactNode;
  /** Shows a close button. Called when the banner has folded away. */
  onClose?: () => void;
  /** Name of the close button. */
  closeLabel?: string;
  /** For a banner that appears later: it drops in with a sound and is read out. Leave it off for one that is there from the start. */
  announce?: boolean;
}

/** A message that stays on the page until it is dealt with. For something that leaves by itself, use a toast. */
export function Banner({ tone = "info", title, children, art, action, onClose, closeLabel = "Close", announce, className, ...props }: BannerProps) {
  const { icon, sound, className: color } = tones[tone];
  const play = useSound();
  const arrive = useEffectEvent(() => {
    if (announce) play(sound);
  });
  useEffect(() => arrive(), []);
  const box = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={box}
      data-jiab="banner"
      role={announce ? (tone === "danger" ? "alert" : "status") : undefined}
      // a wash of its own color, so it shows on a page as light as paper too
      className={cn("@container w-full surface-paper key rounded-[1.625rem] bg-[color-mix(in_oklab,var(--jiab-paper),var(--art)_34%)] p-2 [--lip-size:5px]", color, announce && "moving:animate-arrive", className)}
      {...props}
    >
      {/* the colored lip is for the banner, not for a button in it */}
      <div className="flex items-start gap-3 [--lip-size:initial] [--lip:initial]">
        <span
          aria-hidden="true"
          className={cn("art-bands grid size-14 flex-none place-items-center rounded-[1.125rem] text-on-tone [&>img]:size-12 [&>img]:object-contain [&>svg]:size-7.5 color-icon:size-12.5", announce && (tone === "danger" ? "moving:animate-shake" : "moving:animate-pop"))}
        >
          {art ?? icon}
        </span>
        <div className="flex min-h-14 min-w-0 flex-1 flex-col justify-center gap-3 @xl:flex-row @xl:items-center">
          <div className="min-w-0 flex-1 py-1.5">
            <p className="text-label font-bold text-balance">{title}</p>
            {children && <div className="mt-1 text-body text-pretty">{children}</div>}
          </div>
          {action && <div className="flex-none pb-2 @xl:py-1 @xl:pr-1">{action}</div>}
        </div>
        {onClose && (
          <button type="button" aria-label={closeLabel} onClick={() => { play("stow"); leave(box.current, onClose); }} className="group/x -mr-0.5 grid size-11 flex-none cursor-pointer place-items-center rounded-full [--ring-offset:-4px] focus-visible:focus-ring">
            <CloseMark />
          </button>
        )}
      </div>
    </div>
  );
}
