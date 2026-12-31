"use client";
import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import type { ReactNode } from "react";
import { SoundProvider } from "../lib/sound";
import { ToastProvider } from "./toast";

export interface JiabProviderProps {
  children: ReactNode;
  /** Off by default. Let the player turn it on. */
  sound?: boolean;
  /** Most toasts on screen at once. */
  toastLimit?: number;
}

/**
 * Put it once around the app, inside <body className="jiab">.
 * Colors come from attributes on <html>: data-theme, data-contrast and data-motion.
 */
export function JiabProvider({ children, sound = false, toastLimit = 3 }: JiabProviderProps) {
  return (
    <SoundProvider on={sound}>
      <BaseTooltip.Provider delay={180}>
        <ToastProvider limit={toastLimit}>{children}</ToastProvider>
      </BaseTooltip.Provider>
    </SoundProvider>
  );
}
