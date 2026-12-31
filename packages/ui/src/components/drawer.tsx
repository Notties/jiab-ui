"use client";
import { Drawer as BaseDrawer } from "@base-ui/react/drawer";
import type { ReactElement, ReactNode } from "react";
import { CloseIcon } from "../icons";
import { cn } from "../lib/cn";
import { useSound } from "../lib/sound";
import { Button, type ButtonProps } from "./button";
import { IconButton } from "./icon-button";

const sides = {
  left: {
    swipe: "left",
    place: "items-stretch justify-start",
    popup: "h-full w-[min(22rem,100%-2rem)] [transform:translateX(var(--drawer-swipe-movement-x))] data-ending-style:[transform:translateX(calc(-100%-1.5rem))] data-starting-style:[transform:translateX(calc(-100%-1.5rem))]",
  },
  right: {
    swipe: "right",
    place: "items-stretch justify-end",
    popup: "h-full w-[min(22rem,100%-2rem)] [transform:translateX(var(--drawer-swipe-movement-x))] data-ending-style:[transform:translateX(calc(100%+1.5rem))] data-starting-style:[transform:translateX(calc(100%+1.5rem))]",
  },
  bottom: {
    swipe: "down",
    place: "items-end justify-center",
    popup: "max-h-[85%] w-full max-w-[36rem] [transform:translateY(var(--drawer-swipe-movement-y))] data-ending-style:[transform:translateY(calc(100%+2rem))] data-starting-style:[transform:translateY(calc(100%+2rem))]",
  },
} as const;

export interface DrawerProps {
  /** Open or closed, when you keep it yourself. */
  open?: boolean;
  /** Open at the start. */
  defaultOpen?: boolean;
  /** Called when it opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** The button that opens it. Focus goes back here afterwards. */
  trigger?: ReactElement<Record<string, unknown>>;
  /** What is inside, in a word or two. */
  title: ReactNode;
  /** One line under the title. Read out when the drawer opens. */
  text?: ReactNode;
  /** The edge it comes from. */
  side?: keyof typeof sides;
  children?: ReactNode;
  /** Buttons that stay in view at the bottom. Wrap the ones that close it in DrawerClose. */
  actions?: ReactNode;
  /** Name of the close button. */
  closeLabel?: string;
  className?: string;
}

/** A panel that slides in from an edge: menus, filters, a cart. Swipe it back out. For a question, use Dialog. */
export function Drawer({ open, defaultOpen, onOpenChange, trigger, title, text, side = "right", children, actions, closeLabel = "Close", className }: DrawerProps) {
  const play = useSound();
  const { swipe, place, popup } = sides[side];
  return (
    <BaseDrawer.Root
      open={open}
      defaultOpen={defaultOpen}
      swipeDirection={swipe}
      onOpenChange={(next) => {
        play(next ? "slide" : "stow");
        onOpenChange?.(next);
      }}
    >
      {trigger && <BaseDrawer.Trigger render={trigger} />}
      <BaseDrawer.Portal>
        <BaseDrawer.Backdrop className="fixed inset-0 z-40 bg-night/60 moving:transition-opacity moving:duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <BaseDrawer.Viewport className={cn("fixed inset-0 z-50 flex p-3 pb-[max(1rem,env(safe-area-inset-bottom))]", place)}>
          <BaseDrawer.Popup
            data-jiab="drawer"
            className={cn(
              "group/drawer surface-panel jiab raised flex flex-col overflow-hidden rounded-[1.625rem] outline-none data-swiping:select-none",
              // it comes a little too far and settles, and leaves without looking back
              "moving:transition-transform moving:duration-420 moving:ease-[cubic-bezier(0.3,1.25,0.5,1)] moving:data-ending-style:duration-220 moving:data-ending-style:ease-in data-swiping:duration-0",
              popup,
              className,
            )}
          >
            {side === "bottom" && <span aria-hidden="true" className="mx-auto mt-2.5 -mb-1 h-1.5 w-12 flex-none rounded-full bg-panel-deep group-data-swiping/drawer:w-18 group-data-swiping/drawer:bg-main moving:transition-[width,background-color] moving:duration-200" />}
            <div className="flex flex-none items-start gap-3 p-4 pb-2.5">
              <div className="min-w-0 flex-1 pt-2">
                <BaseDrawer.Title className="text-title font-bold text-balance">{title}</BaseDrawer.Title>
                {text && <BaseDrawer.Description className="mt-1 text-body text-ink-soft">{text}</BaseDrawer.Description>}
              </div>
              <BaseDrawer.Close render={<IconButton size="sm" label={closeLabel} icon={<CloseIcon />} sound={false} />} />
            </div>
            {/* what is inside catches up with the panel */}
            <BaseDrawer.Content
              className={cn(
                "min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-1.5 pb-5 moving:transition-[translate] moving:delay-60 moving:duration-420 moving:ease-glide",
                side === "bottom" ? "moving:group-data-starting-style/drawer:translate-y-8" : side === "left" ? "moving:group-data-starting-style/drawer:-translate-x-10" : "moving:group-data-starting-style/drawer:translate-x-10",
              )}
            >
              {children}
            </BaseDrawer.Content>
            {actions && <div className="grid flex-none gap-3.5 border-t-3 border-panel-soft p-4 pb-5">{actions}</div>}
          </BaseDrawer.Popup>
        </BaseDrawer.Viewport>
      </BaseDrawer.Portal>
    </BaseDrawer.Root>
  );
}

/** A Button that also closes the drawer it is in. */
export function DrawerClose({ variant = "quiet", ...props }: ButtonProps) {
  return <BaseDrawer.Close render={<Button variant={variant} sound={false} {...props} />} />;
}
