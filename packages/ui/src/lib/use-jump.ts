import { useLayoutEffect, useRef } from "react";
import { prefersReducedMotion } from "./motion";

/** The frames to play when a value changes, or false to keep still. */
export type Move<V> = (now: V, before: V, node: HTMLElement) => Keyframe[] | false;

/** It swells for a moment, for a count or a picture that changed. It ends as it is now, for example bigger under the pointer. */
export const swell: Move<unknown> = () => [{ scale: 0.7 }, { scale: 1.18, offset: 0.55 }];
/** The new words slide in where the old ones were. */
export const turn: Move<unknown> = () => [{ translate: "0 45%", opacity: 0 }, { translate: "0 0", opacity: 1 }];
/** More comes in from below, less from above. */
export const count: Move<number> = (now, before) => [{ translate: `0 ${now > before ? 60 : -60}%`, opacity: 0 }, { translate: `0 ${now > before ? -12 : 12}%`, opacity: 1, offset: 0.55 }, { translate: "0 0" }];
/** The next page comes in from the right, the one before from the left. Works for numbers and for dates. */
export const turnPage: Move<number | string> = (now, before) =>
  before !== "" && [{ translate: now > before ? "2.5rem 0" : "-2.5rem 0", opacity: 0 }, { translate: now > before ? "-4px 0" : "4px 0", opacity: 1, offset: 0.6 }, { translate: "0 0" }];
/** Shakes its head when something goes wrong, and stays still when it is right again. */
export const refuse: Move<boolean> = (wrong) => wrong && [{ translate: "0" }, { translate: "-7px", offset: 0.25 }, { translate: "6px", offset: 0.5 }, { translate: "-3px", offset: 0.75 }, { translate: "0" }];

/** Plays a short movement once. Never for people who asked for less movement. */
export function jump(node: Element | null, frames: Keyframe[] | false, duration = 360) {
  // it slows down for every turn, so it never turns back with a jerk
  if (node && frames && !prefersReducedMotion()) node.animate(frames.map((frame, i) => ({ easing: i ? "ease-in-out" : "ease-out", ...frame })), { duration });
}

/** Plays a short movement each time a value changes, and never on the first look. */
export function useJump<T extends HTMLElement, V = unknown>(value: V, move: Move<V>, duration = 360) {
  const node = useRef<T>(null);
  const before = useRef(value);
  useLayoutEffect(() => {
    const was = before.current;
    before.current = value;
    if (!Object.is(was, value) && node.current) jump(node.current, move(value, was, node.current), duration);
  }, [value, move, duration]);
  return node;
}
/** Something small comes up out of its corner. */
export const arriveFrom: Move<unknown> = () => [{ scale: 0.6, opacity: 0 }, { scale: 1.05, opacity: 1, offset: 0.6 }, { scale: 1 }];
/** A stamp comes down hard and leaves its mark. */
export const thump: Move<boolean> = (on) => on && [{ scale: 2.4, rotate: "18deg", opacity: 0 }, { scale: 0.88, opacity: 1, offset: 0.5, easing: "ease-out" }, { scale: 1.06, offset: 0.75 }, {}];
