"use client";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { cn } from "../lib/cn";
import { useSound } from "../lib/sound";
import { Button, type ButtonProps } from "./button";

export interface DialogProps {
  /** Open or closed, when you keep it yourself. */
  open?: boolean;
  /** Open at the start. */
  defaultOpen?: boolean;
  /** Called when it opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** The button that opens it. Focus goes back here afterwards. */
  trigger?: ReactElement<Record<string, unknown>>;
  /** The question, in a few words. */
  title: ReactNode;
  /** One picture or a small scene above the text. */
  art?: ReactNode;
  /** One or two sentences. Read out when the dialog opens. */
  children?: ReactNode;
  /** Buttons. Wrap the ones that close it in DialogClose. */
  actions?: ReactNode;
  /** Where focus lands first. By default on the first button. */
  initialFocus?: ComponentProps<typeof BaseDialog.Popup>["initialFocus"];
  className?: string;
}

/** Stops the game to ask one clear question. On phones it floats at the bottom, where thumbs reach. */
export function Dialog({ open, defaultOpen, onOpenChange, trigger, title, art, children, actions, initialFocus, className }: DialogProps) {
  const play = useSound();
  return (
    <BaseDialog.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={(next) => {
        play(next ? "open" : "close");
        onOpenChange?.(next);
      }}
    >
      {trigger && <BaseDialog.Trigger render={trigger} />}
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className="fixed inset-0 z-40 bg-night/60 moving:transition-opacity moving:duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <BaseDialog.Viewport className="fixed inset-0 z-50 grid items-end overflow-y-auto p-3 pb-[max(1rem,env(safe-area-inset-bottom))] sm:place-items-center sm:p-6">
          <BaseDialog.Popup
            data-jiab="dialog"
            initialFocus={initialFocus}
            className={cn(
              "group/dialog surface-panel jiab raised relative w-full rounded-[1.625rem] p-4 pb-5 text-center text-lead sm:max-w-[390px] sm:p-5 sm:pb-6",
              "moving:transition-[translate,scale,opacity] moving:duration-260 moving:ease-soft moving:data-ending-style:translate-y-8 moving:data-ending-style:opacity-0 moving:data-starting-style:translate-y-12 moving:data-starting-style:scale-90 moving:data-starting-style:opacity-0",
              className,
            )}
          >
            <BaseDialog.Title className="mt-1 mb-2.5 text-title font-bold text-balance">{title}</BaseDialog.Title>
            {/* the picture jumps in a moment after the panel */}
            {art && (
              <div className="mb-3.5 flex h-37.5 origin-bottom items-end justify-center *:max-h-full moving:transition-[scale,rotate,translate] moving:delay-120 moving:duration-450 moving:ease-squish moving:group-data-starting-style/dialog:translate-y-6 moving:group-data-starting-style/dialog:scale-50 moving:group-data-starting-style/dialog:-rotate-12">
                {art}
              </div>
            )}
            {children && <BaseDialog.Description render={<div />} className="mx-auto mb-4.5 max-w-[300px] text-balance">{children}</BaseDialog.Description>}
            {actions && <div className="grid gap-3.5">{actions}</div>}
          </BaseDialog.Popup>
        </BaseDialog.Viewport>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}

/** A Button that also closes the dialog it is in. */
export function DialogClose({ variant = "quiet", ...props }: ButtonProps) {
  return <BaseDialog.Close render={<Button variant={variant} sound={false} {...props} />} />;
}
