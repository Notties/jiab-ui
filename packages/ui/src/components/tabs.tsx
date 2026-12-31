"use client";
import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "../lib/cn";
import { useSound } from "../lib/sound";
import { CountBadge } from "./icon-button";

type WithClass<T> = Omit<T, "className"> & { className?: string };

/** Switch pages in the same place. Best with three to five. */
export function Tabs({ className, onValueChange, ...props }: WithClass<ComponentProps<typeof BaseTabs.Root>>) {
  const play = useSound();
  return (
    <BaseTabs.Root
      className={cn("surface-panel raised rounded-[1.625rem] p-2.5", className)}
      onValueChange={(value, details) => {
        play("tab");
        onValueChange?.(value, details);
      }}
      {...props}
    />
  );
}

/** The row of tabs, all the same width, on top of the panel. */
export function TabsList({ className, children, ...props }: WithClass<ComponentProps<typeof BaseTabs.List>>) {
  return (
    <BaseTabs.List activateOnFocus className={cn("relative grid auto-cols-fr grid-flow-col rounded-[1.25rem] bg-panel-soft p-1 pb-1.75", className)} {...props}>
      {/* One key for all tabs: it slides to the one you open. The edge behind takes a little longer, so it stretches softly on the way.
          The right edge is counted from the left: --active-tab-right is off when a count hangs over the end of the row */}
      <BaseTabs.Indicator
        renderBeforeHydration
        className={cn(
          "absolute top-(--active-tab-top) right-[calc(100%-var(--active-tab-left)-var(--active-tab-width))] bottom-(--active-tab-bottom) left-(--active-tab-left) rounded-2xl border-3 picked",
          "moving:data-[activation-direction=left]:[transition:left_260ms_var(--ease-glide),right_360ms_var(--ease-glide)]",
          "moving:data-[activation-direction=right]:[transition:right_260ms_var(--ease-glide),left_360ms_var(--ease-glide)]",
        )}
      />
      {children}
    </BaseTabs.List>
  );
}

export interface TabProps extends WithClass<ComponentProps<typeof BaseTabs.Tab>> {
  /** A color icon above the word, for a bar of categories. */
  icon?: ReactNode;
  /** Little number in the corner. */
  count?: number;
  /** How the number is read. @default (n) => `${n} new` */
  countLabel?: (count: number) => string;
}

export function Tab({ className, icon, count, countLabel = (n) => `${n} new`, children, ...props }: TabProps) {
  return (
    <BaseTabs.Tab
      data-jiab="tab"
      className={cn(
        "relative inline-flex min-h-13 cursor-pointer items-center justify-center gap-2 rounded-2xl px-2 text-body font-semibold text-ink-soft select-none sm:text-label [--ring-offset:0px]",
        "hover:text-ink focus-visible:focus-ring data-active:font-bold data-active:text-ink moving:gentle",
        icon && [
          "flex-col gap-0.5 px-1 pt-2.5 pb-2 text-note sm:text-note color-icon:size-9 [&>svg]:size-6",
          "data-active:[&>svg]:scale-110 moving:[&>svg]:gentle moving:data-active:[&>svg]:springing moving:not-data-active:hover:[&>svg]:-rotate-6 moving:active:[&>svg]:scale-90",
        ],
        className,
      )}
      {...props}
    >
      {icon}
      {children}
      {count !== undefined && (
        <>
          {count > 0 && <span className="sr-only">, {countLabel(count)}</span>}
          <CountBadge count={count} />
        </>
      )}
    </BaseTabs.Tab>
  );
}

export function TabsPanel({ className, ...props }: WithClass<ComponentProps<typeof BaseTabs.Panel>>) {
  return (
    <BaseTabs.Panel
      className={cn(
        "rounded-2xl px-1.5 pt-4 pb-2 focus-visible:focus-ring data-ending-style:hidden sm:px-3",
        // comes in from the side of the tab you pressed
        "moving:transition-[translate,opacity] moving:duration-260 moving:ease-out moving:data-starting-style:opacity-0 moving:data-starting-style:data-[activation-direction=left]:-translate-x-4 moving:data-starting-style:data-[activation-direction=right]:translate-x-4",
        className,
      )}
      {...props}
    />
  );
}
