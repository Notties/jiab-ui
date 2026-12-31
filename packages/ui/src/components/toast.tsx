"use client";
import { Toast as BaseToast } from "@base-ui/react/toast";
import { useMemo, type ReactNode } from "react";
import { BellColorIcon, CheckColorIcon, WarningColorIcon } from "../color-icons";
import { cn } from "../lib/cn";
import { useSound, type SoundName } from "../lib/sound";
import { buttonStyles, pressable, toneClasses } from "./tone";

export interface ToastOptions {
  /** What happened, in a few words. */
  title: ReactNode;
  /** One more line. */
  text?: ReactNode;
  /** Picture on the left, instead of the bell, check or warning sign. `null` for only words. */
  art?: ReactNode;
  /** Success and danger show a sign, not only a color. @default "plain" */
  tone?: "plain" | "success" | "danger";
  /** One thing to do, such as Undo. */
  action?: { label: string; onClick: () => void };
  /** The countdown waits while the player reads, hovers or focuses it. 0 keeps it open. @default 6 */
  seconds?: number;
  /** Another sound, or `false` for none. By default each `tone` has its own. */
  sound?: SoundName | false;
  /** Interrupts the screen reader. Only for things that cannot wait. */
  urgent?: boolean;
}

type ToastData = Pick<ToastOptions, "art" | "tone">;

/** Shows short notes that leave by themselves. Needs JiabProvider around the app. */
export function useToast() {
  const { add, close } = BaseToast.useToastManager<ToastData>();
  const play = useSound();
  return useMemo(
    () => ({
      show({ title, text, art, tone = "plain", action, seconds = 6, sound = tones[tone].sound, urgent = false }: ToastOptions) {
        if (sound) play(sound);
        const id: string = add({
          title,
          description: text,
          timeout: seconds * 1000,
          priority: urgent ? "high" : "low",
          data: { art, tone },
          actionProps: action && {
            children: action.label,
            onClick: () => {
              action.onClick();
              close(id);
            },
          },
        });
        return id;
      },
      close,
    }),
    [add, close, play],
  );
}

const tones = {
  plain: { sign: <BellColorIcon look="sticker" />, sound: "toast", className: "[--art:var(--jiab-common)]" },
  success: { sign: <CheckColorIcon look="sticker" />, sound: "success", className: "[--art:var(--jiab-go)] [--lip:color-mix(in_oklab,var(--jiab-go),var(--jiab-on-tone)_38%)]" },
  danger: { sign: <WarningColorIcon look="sticker" />, sound: "warning", className: "[--art:var(--jiab-stop)] [--lip:color-mix(in_oklab,var(--jiab-stop),var(--jiab-on-tone)_38%)]" },
} as const;

function ToastList() {
  const { toasts } = BaseToast.useToastManager<ToastData>();
  return toasts.map((toast) => {
    const { art, tone = "plain" } = toast.data ?? {};
    const picture = art === undefined ? tones[tone].sign : art;
    return (
      <BaseToast.Root
        key={toast.id}
        toast={toast}
        data-jiab="toast"
        className={cn(
          "pointer-events-auto absolute inset-x-0 bottom-0 z-[calc(9-var(--toast-index))] mx-auto w-max max-w-full surface-panel raised rounded-[1.625rem] focus-visible:focus-ring",
          tones[tone].className,
          // two lines get one width, so a stack of them lines up. A single short line stays small
          toast.description && "min-w-[min(19rem,100%)]",
          // Each one sits on top of the newer ones, and glides down when one below it leaves.
          // Base UI moves a toast with `transform` while a finger drags it, so this has to be `transform` too
          "transform-[translate(calc(var(--toast-swipe-movement-x)+var(--out-x,0px)),calc(var(--toast-swipe-movement-y)-var(--toast-offset-y)-var(--toast-index)*0.875rem+var(--out-y,0px)))_scale(var(--size,1))]",
          "data-ending-style:opacity-0 data-limited:opacity-0 data-starting-style:opacity-0",
          "moving:transition-[transform,opacity] moving:duration-300 moving:ease-[cubic-bezier(0.3,1.35,0.5,1)]",
          "moving:data-starting-style:[--out-y:2.5rem] moving:data-starting-style:[--size:0.9]",
          "moving:data-ending-style:duration-200 moving:data-ending-style:ease-in moving:data-ending-style:[--out-y:1.5rem] moving:data-ending-style:[--size:0.95]",
          "moving:data-[swipe-direction=right]:data-ending-style:[--out-x:8rem] moving:data-[swipe-direction=right]:data-ending-style:[--out-y:0px]",
        )}
      >
        <BaseToast.Content className={cn("flex min-h-14 items-center gap-3 p-2", !picture && "pl-5", toast.actionProps ? "pr-2.5" : "pr-5")}>
          {picture && (
            <span
              aria-hidden="true"
              className={cn(
                "art-bands grid size-13 flex-none place-items-center rounded-2xl text-on-tone [&>img]:size-11 [&>img]:object-contain [&>svg]:size-7.5 color-icon:size-11.5",
                tone === "danger" ? "moving:animate-shake" : "moving:animate-pop",
              )}
            >
              {picture}
            </span>
          )}
          <span className="min-w-0 flex-1 py-1">
            <BaseToast.Title render={<b />} className="block text-label font-bold text-balance wrap-anywhere" />
            <BaseToast.Description render={<span />} className="mt-0.5 block text-body leading-snug text-pretty wrap-anywhere text-ink-soft" />
          </span>
          {toast.actionProps && <BaseToast.Action className={cn(buttonStyles({ size: "sm" }), pressable, toneClasses.quiet, "ml-1 flex-none")} />}
        </BaseToast.Content>
      </BaseToast.Root>
    );
  });
}

export function ToastProvider({ children, limit = 3 }: { children: ReactNode; limit?: number }) {
  return (
    <BaseToast.Provider limit={limit}>
      {children}
      <BaseToast.Portal>
        <BaseToast.Viewport className="jiab pointer-events-none fixed inset-x-4 bottom-5 z-60 mx-auto max-w-[27rem] outline-none sm:bottom-8">
          <ToastList />
        </BaseToast.Viewport>
      </BaseToast.Portal>
    </BaseToast.Provider>
  );
}
