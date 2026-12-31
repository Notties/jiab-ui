import { useCallback, useLayoutEffect, useRef } from "react";
import { prefersReducedMotion } from "./motion";

type Spot = { x: number; y: number };
const itemsIn = (box: HTMLElement) => [...box.children].filter((item) => item instanceof HTMLElement);
/** Where it belongs. */
const place = (item: HTMLElement): Spot => ({ x: item.offsetLeft, y: item.offsetTop });
/** How far it is from there right now, while it is on its way or in your hand. */
const away = (item: HTMLElement): Spot => {
  const [x = 0, y = 0] = getComputedStyle(item).translate.split(" ").map((n) => parseFloat(n) || 0);
  return { x, y };
};
const add = (a: Spot, b: Spot): Spot => ({ x: a.x + b.x, y: a.y + b.y });
const measure = (box: HTMLElement, spot: (item: HTMLElement) => Spot) => new Map(itemsIn(box).map((item) => [item, spot(item)]));

/**
 * Items that change place in a list glide there instead of jumping, and new ones pop in.
 * `order` is anything that changes with the order, such as the ids joined together.
 * Call `remember` right before a change when the items are not where they belong, for example at the end of a drag.
 */
export function useGlide<T extends HTMLElement>(order: unknown) {
  const list = useRef<T>(null);
  const places = useRef<Map<HTMLElement, Spot>>(null);
  const remember = useCallback(() => {
    if (list.current) places.current = measure(list.current, (item) => add(place(item), away(item)));
  }, []);
  useLayoutEffect(() => {
    const box = list.current;
    if (!box) return;
    const before = places.current;
    const now = (places.current = measure(box, place));
    // nobody can follow more than this at once
    if (before && now.size <= 80 && !prefersReducedMotion()) {
      for (const [item, at] of now) {
        const was = before.get(item);
        if (!was) item.animate([{ opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1 }], { duration: 280, easing: "cubic-bezier(0.3, 1.7, 0.5, 1)" });
        else if (was.x !== at.x || was.y !== at.y) {
          const from = add({ x: was.x - at.x, y: was.y - at.y }, away(item));
          item.animate([{ translate: `${from.x}px ${from.y}px` }, { translate: "0px 0px" }], { duration: 340, easing: "cubic-bezier(0.25, 0.6, 0.25, 1)" });
        }
      }
    }
    // the width of the window moves items too, and that is not a change of order
    const watch = new ResizeObserver(() => {
      places.current = measure(box, place);
    });
    watch.observe(box);
    return () => watch.disconnect();
  }, [order]);
  return { list, remember };
}
