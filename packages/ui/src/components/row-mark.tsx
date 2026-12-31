"use client";
import { useLayoutEffect, useRef } from "react";
import { cn } from "../lib/cn";
import { placeIn } from "../lib/use-marker";

/**
 * One soft mark behind the rows of a menu or a select. It goes along with the pointer and the arrow keys in one piece,
 * so it stays close and never crosses a row with an edge. Arrow keys give it a ring as well.
 * Put it first in the box around the rows, which needs `relative isolate`.
 */
export function RowMark({ className }: { className?: string }) {
  const mark = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = mark.current;
    const box = el?.parentElement;
    if (!el || !box) return;
    const go = (still: boolean) => {
      const row = box.querySelector<HTMLElement>("[data-highlighted]");
      if (!row) {
        delete el.dataset.on;
        return;
      }
      const { top, left } = placeIn(box, row);
      // while it can be seen it glides, also over a divider. Once it has faded it comes up where the pointer is
      el.toggleAttribute("data-still", still || Number(getComputedStyle(el).opacity) < 0.5);
      el.toggleAttribute("data-off", row.hasAttribute("data-disabled"));
      Object.assign(el.style, { left: `${left}px`, width: `${row.offsetWidth}px`, height: `${row.offsetHeight}px`, translate: `0 ${top}px` });
      el.dataset.on = "";
    };
    go(true);
    const watch = new MutationObserver(() => go(false));
    watch.observe(box, { subtree: true, attributes: true, attributeFilter: ["data-highlighted"] });
    // a small window makes the panel shorter after it is open
    const size = new ResizeObserver(() => go(true));
    size.observe(box);
    return () => {
      watch.disconnect();
      size.disconnect();
    };
  }, []);
  return (
    <span
      ref={mark}
      aria-hidden="true"
      className={cn(
        "absolute top-0 -z-1 rounded-2xl bg-panel-soft opacity-0 data-off:bg-transparent data-on:opacity-100 forced-colors:hidden",
        "has-[~:focus-visible,~*_:focus-visible]:shadow-[inset_0_0_0_2px_var(--jiab-focus)] contrast-more:shadow-[inset_0_0_0_2px_var(--jiab-focus)]",
        "moving:transition-[translate,height,opacity,background-color] moving:duration-180 moving:ease-gentle moving:data-still:transition-[opacity,background-color] moving:not-data-on:delay-80",
        className,
      )}
    />
  );
}
