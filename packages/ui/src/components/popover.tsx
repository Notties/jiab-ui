"use client";
import { Popover as BasePopover } from "@base-ui/react/popover";
import type { ReactElement, ReactNode } from "react";
import { cn } from "../lib/cn";
import { useSound } from "../lib/sound";
import { Button, type ButtonProps } from "./button";
import { CloseMark } from "./close-mark";
import { Tail, tailSides } from "./tail";

export interface PopoverProps {
  /** Open or closed, when you keep it yourself. */
  open?: boolean;
  /** Open at the start. */
  defaultOpen?: boolean;
  /** Called when it opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** The button that opens it. Focus goes back here afterwards. */
  trigger: ReactElement<Record<string, unknown>>;
  /** What it is about, in a word or two. */
  title: ReactNode;
  /** Only reads the title out, and leaves out the close button next to it. */
  titleHidden?: boolean;
  /** Anything: a few words, a small form, a list. */
  children?: ReactNode;
  /** Where it opens. It flips by itself when there is no room. */
  side?: "top" | "bottom" | "left" | "right";
  /** Which edge of the button it lines up with. */
  align?: "start" | "center" | "end";
  /** Name of the close button. */
  closeLabel?: string;
  className?: string;
}

/** A small box that springs out of a button, with anything inside. The page around it stays usable. For actions use Menu, for a question use Dialog. */
export function Popover({ open, defaultOpen, onOpenChange, trigger, title, titleHidden = false, children, side = "bottom", align = "center", closeLabel = "Close", className }: PopoverProps) {
  const play = useSound();
  return (
    <BasePopover.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={(next) => {
        play(next ? "pop" : "tuck");
        onOpenChange?.(next);
      }}
    >
      <BasePopover.Trigger render={trigger} />
      <BasePopover.Portal>
        <BasePopover.Positioner side={side} align={align} sideOffset={20} collisionPadding={10} arrowPadding={22} className="z-60">
          <BasePopover.Popup
            data-jiab="popover"
            className={cn(
              "relative jiab surface-paper key w-72 max-w-(--available-width) rounded-[1.375rem] text-body outline-none drop-shadow-[0_10px_16px_rgb(18_15_38/0.18)]",
              "origin-(--transform-origin) data-ending-style:opacity-0 data-starting-style:opacity-0 moving:transition-[scale,opacity] moving:duration-280 moving:ease-soft moving:data-ending-style:scale-95 moving:data-ending-style:duration-120 moving:data-ending-style:ease-out moving:data-starting-style:scale-80",
              className,
            )}
          >
            <BasePopover.Arrow className={tailSides}><Tail /></BasePopover.Arrow>
            {/* the words scroll and the tail does not, or it would be cut off */}
            <div className="max-h-[calc(var(--available-height)-0.75rem)] overflow-y-auto overscroll-contain rounded-[1.1875rem] p-4">
              <BasePopover.Title className={titleHidden ? "sr-only" : cn("pr-8 text-label font-bold text-balance", children && "mb-2")}>{title}</BasePopover.Title>
              {children}
            </div>
            {/* last, so the first field inside gets the focus and not the way out */}
            {!titleHidden && (
              <BasePopover.Close aria-label={closeLabel} className="group/x absolute top-1.25 right-1.25 grid size-11 cursor-pointer place-items-center rounded-full [--ring-offset:-4px] focus-visible:focus-ring">
                <CloseMark />
              </BasePopover.Close>
            )}
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}

/** A Button that also closes the popover it is in. */
export function PopoverClose({ variant = "quiet", size = "sm", ...props }: ButtonProps) {
  return <BasePopover.Close render={<Button variant={variant} size={size} sound={false} {...props} />} />;
}
