"use client";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import type { MouseEvent } from "react";
import type { ButtonProps } from "./button";
import { cn } from "../lib/cn";
import { langOf } from "../lib/lang";
import { useSound } from "../lib/sound";
import { buttonStyles, keyTone, pressLook, pressSound } from "./tone";

export interface ButtonLinkProps extends Omit<useRender.ComponentProps<"a">, "className">, Pick<ButtonProps, "variant" | "size" | "icon" | "fullWidth" | "sound"> {
  className?: string;
}

/** Looks like a Button, is a link. For going to another page. Pass your router's link as `render`. */
export function ButtonLink({ variant = "primary", size = "md", icon, fullWidth = false, sound = pressSound(variant), className, onClick, children, render, ...props }: ButtonLinkProps) {
  const play = useSound();
  return useRender({
    defaultTagName: "a",
    render,
    props: mergeProps<"a">({ lang: langOf(children), ...props }, {
      className: cn(buttonStyles({ size, fullWidth }), pressLook(variant), className),
      onClick: (event: MouseEvent<HTMLAnchorElement>) => {
        if (sound) play(sound, sound === "tap" ? keyTone[size] : 0);
        onClick?.(event);
      },
      children: (
        <>
          {icon}
          {children}
        </>
      ),
    }),
    // tells tests and styles which component this is
    state: { jiab: "button-link" },
  });
}
