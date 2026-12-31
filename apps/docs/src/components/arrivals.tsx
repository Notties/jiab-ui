"use client";
import { prefersReducedMotion } from "@jiab-ui/react";
import { useEffect, useRef, type ComponentProps } from "react";

const ways = {
  /** Dealt onto the table, one after the other. */
  land: (i: number): Keyframe[] => [
    { translate: "0 -2.5rem", rotate: `${i % 2 ? 5 : -5}deg`, scale: "0.9", opacity: 0, easing: "ease-in" },
    { translate: "0 0", rotate: "0deg", scale: "1.04 0.95", opacity: 1, offset: 0.55, easing: "ease-out" },
    { scale: "0.99 1.02", offset: 0.78, easing: "ease-in-out" },
    { translate: "0 0", rotate: "0deg", scale: "1" },
  ],
  /** Jumps up from behind something. */
  rise: (): Keyframe[] => [
    { translate: "0 70%", scale: "0.92 1.06", opacity: 0, easing: "ease-out" },
    { translate: "0 -16%", scale: "0.96 1.05", opacity: 1, offset: 0.5, easing: "ease-in" },
    { translate: "0 0", scale: "1.08 0.92", offset: 0.76, easing: "ease-out" },
    { translate: "0 0", scale: "1 1" },
  ],
};

/** Its children arrive one by one, the first time they scroll into view. What is already in view when the page opens stays where it is, and without scripts nothing is ever hidden. */
export function Arrivals({ as: As = "div", way = "land", ...props }: ComponentProps<"div"> & { as?: "div" | "ul"; way?: keyof typeof ways }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const items = [...(box.current?.children ?? [])];
    let first = true;
    const eye = new IntersectionObserver((seen) => {
      let turn = 0;
      for (const { target, isIntersecting } of seen) {
        if (!isIntersecting) continue;
        eye.unobserve(target);
        if (!first && !prefersReducedMotion()) target.animate(ways[way](items.indexOf(target)), { duration: 620, delay: turn++ * 90, fill: "backwards" });
      }
      first = false;
    }, { rootMargin: "0px 0px -6% 0px" });
    items.forEach((item) => eye.observe(item));
    return () => eye.disconnect();
  }, [way]);
  return <As ref={box as never} {...(props as object)} />;
}
