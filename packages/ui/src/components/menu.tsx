"use client";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { CheckIcon } from "../icons";
import { cn } from "../lib/cn";
import { useSound } from "../lib/sound";
import { popupStyles } from "./popup";
import { RowMark } from "./row-mark";

export interface MenuProps {
  /** The button that opens it. */
  trigger: ReactElement<Record<string, unknown>>;
  /** Where it opens. It flips by itself when there is no room. */
  side?: "top" | "bottom" | "left" | "right";
  /** Which edge of the button it lines up with. */
  align?: "start" | "center" | "end";
  /** Starts open. For a menu that is only loaded after a press on its button. */
  defaultOpen?: boolean;
  /** MenuItem, MenuLink, MenuChoice, MenuSwitch, MenuGroup and MenuDivider. */
  children: ReactNode;
  className?: string;
}

/** A few actions behind one button. To pick a value in a form, use Select. */
export function Menu({ trigger, side = "bottom", align = "start", defaultOpen, children, className }: MenuProps) {
  const play = useSound();
  return (
    <BaseMenu.Root modal={false} defaultOpen={defaultOpen} onOpenChange={(open, { reason }) => (reason === "item-press" ? play("pick", 4) : play(open ? "pop" : "tuck"))}>
      <BaseMenu.Trigger render={trigger} />
      <BaseMenu.Portal>
        <BaseMenu.Positioner side={side} align={align} sideOffset={12} collisionPadding={10} className="z-60 outline-none">
          <BaseMenu.Popup
            data-jiab="menu"
            className={cn(popupStyles, "relative isolate max-h-(--available-height) min-w-56 overflow-y-auto", className)}
          >
            <RowMark />
            {children}
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.Root>
  );
}

const row = cn(
  "flex min-h-12.5 cursor-pointer items-center gap-3 rounded-2xl pr-5 pl-3.5 text-lead font-semibold outline-none select-none data-disabled:cursor-default data-disabled:opacity-55 forced-colors:data-highlighted:outline-2 forced-colors:data-highlighted:-outline-offset-2 [&_svg]:size-5.5 [&_svg]:flex-none color-icon:size-8",
  "moving:[&>svg]:gentle moving:data-highlighted:[&>svg]:-rotate-8 moving:data-highlighted:[&>svg]:scale-112 moving:active:[&>svg]:scale-90",
);

export interface MenuItemProps extends Omit<ComponentProps<typeof BaseMenu.Item>, "className"> {
  /** Small picture before the text. */
  icon?: ReactNode;
  /** For things that remove or end something. Put it last. */
  danger?: boolean;
  className?: string;
}

export function MenuItem({ icon, danger, className, children, ...props }: MenuItemProps) {
  return (
    <BaseMenu.Item className={cn(row, danger && "text-error", className)} {...props}>
      {icon}
      {children}
    </BaseMenu.Item>
  );
}

export interface MenuLinkProps extends Omit<ComponentProps<typeof BaseMenu.LinkItem>, "className"> {
  /** Small picture before the text. */
  icon?: ReactNode;
  className?: string;
}

/** Goes to another page. Pass your router's link as `render`. */
export function MenuLink({ icon, className, children, ...props }: MenuLinkProps) {
  return (
    <BaseMenu.LinkItem closeOnClick className={cn(row, className)} {...props}>
      {icon}
      {children}
    </BaseMenu.LinkItem>
  );
}

export interface MenuGroupProps {
  /** Small heading above the group, read before its items. */
  label: string;
  children: ReactNode;
}

const groupLabel = "px-3.5 pt-2.5 pb-1 text-note font-semibold text-ink-soft";

/** Actions that belong together. */
export function MenuGroup({ label, children }: MenuGroupProps) {
  return (
    <BaseMenu.Group>
      <BaseMenu.GroupLabel className={groupLabel}>{label}</BaseMenu.GroupLabel>
      {children}
    </BaseMenu.Group>
  );
}

const indicator = "ml-auto grid size-7 flex-none place-items-center rounded-full bg-main text-on-main [&_svg]:size-4.5 moving:springing moving:data-ending-style:scale-0 moving:data-ending-style:duration-100 moving:data-starting-style:scale-0 moving:data-starting-style:-rotate-45";

export interface MenuChoiceProps<T extends string = string> {
  /** Small heading above the choices. */
  label: string;
  /** What there is to pick from. */
  options: readonly { value: T; label: string; icon?: ReactNode }[];
  value: T;
  onValueChange: (value: T) => void;
}

/** Pick exactly one, right in the menu. It stays open, so people can try a few. */
export function MenuChoice<T extends string>({ label, options, value, onValueChange }: MenuChoiceProps<T>) {
  const play = useSound();
  return (
    <BaseMenu.RadioGroup
      value={value}
      onValueChange={(next: T) => {
        play("pick", options.findIndex((o) => o.value === next) + 1);
        onValueChange(next);
      }}
    >
      <BaseMenu.GroupLabel className={groupLabel}>{label}</BaseMenu.GroupLabel>
      {options.map((option) => (
        <BaseMenu.RadioItem key={option.value} value={option.value} className={cn(row, "pr-3")}>
          {option.icon}
          {option.label}
          <BaseMenu.RadioItemIndicator className={indicator}><CheckIcon /></BaseMenu.RadioItemIndicator>
        </BaseMenu.RadioItem>
      ))}
    </BaseMenu.RadioGroup>
  );
}

export interface MenuSwitchProps {
  /** On or off. */
  checked: boolean;
  /** Called with on or off. */
  onCheckedChange: (checked: boolean) => void;
  /** Small picture before the text. */
  icon?: ReactNode;
  children: ReactNode;
}

/** Something that is on or off. The menu stays open. */
export function MenuSwitch({ checked, onCheckedChange, icon, children }: MenuSwitchProps) {
  const play = useSound();
  return (
    <BaseMenu.CheckboxItem
      checked={checked}
      onCheckedChange={(on) => {
        play(on ? "on" : "off");
        onCheckedChange(on);
      }}
      className={cn(row, "pr-3")}
    >
      {icon}
      {children}
      {/* the small sister of Switch */}
      <span
        aria-hidden="true"
        className={cn(
          "relative ml-auto h-7 w-12 flex-none rounded-full shadow-[inset_0_2px_0_rgb(18_15_38/0.16)] before:absolute before:top-0.75 before:bottom-1.25 before:rounded-full before:bg-white before:shadow-[0_2px_0_rgb(18_15_38/0.28)] forced-colors:border forced-colors:before:bg-[ButtonText] moving:transition-colors moving:duration-200",
          checked
            ? "bg-main before:right-0.75 before:left-[calc(100%-1.4375rem)] moving:before:[transition:right_200ms_var(--ease-glide),left_300ms_var(--ease-glide)]"
            : "bg-outline before:right-[calc(100%-1.4375rem)] before:left-0.75 moving:before:[transition:left_200ms_var(--ease-glide),right_300ms_var(--ease-glide)]",
        )}
      />
    </BaseMenu.CheckboxItem>
  );
}

/** A line between groups. */
export const MenuDivider = () => <BaseMenu.Separator className="mx-3 my-1.5 h-0.75 rounded-full bg-panel-soft" />;
