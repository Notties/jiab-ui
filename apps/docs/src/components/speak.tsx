"use client";
import { createContext, use, type ReactNode } from "react";

const Thai = createContext(false);

/** Everything inside speaks Thai: the names of buttons, and what a screen reader says. */
export const SpeakThai = ({ children }: { children: ReactNode }) => <Thai value>{children}</Thai>;

/** Picks the words for the language of the page. */
export function useWords<T>(english: T, thai: NoInfer<T>): T {
  return use(Thai) ? thai : english;
}
