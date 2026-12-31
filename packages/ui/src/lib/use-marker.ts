import { useLayoutEffect, useRef } from "react";

/** Finds the label around the option that is on. */
export const checkedLabel = ":has(> input:checked)";

type Place = Record<"top" | "right" | "bottom" | "left", number>;
const edges = ["top", "right", "bottom", "left"] as const;

/** How far an item is from the four edges of a box, where it rests. The small moves it makes while you press it do not count. */
export function placeIn(box: HTMLElement, item: HTMLElement): Place {
  let [left, top] = [item.offsetLeft, item.offsetTop];
  for (let at = item.offsetParent; at instanceof HTMLElement && at !== box; at = at.offsetParent) {
    left += at.offsetLeft + at.clientLeft;
    top += at.offsetTop + at.clientTop;
  }
  return { top, right: box.clientWidth - left - item.offsetWidth, bottom: box.clientHeight - top - item.offsetHeight, left };
}

/** Writes the place of the chosen item on its list. It remembers the last place, so it knows which way the marker goes. */
function follow(box: HTMLElement, chosen: string) {
  let last: Place | null = null;
  let looked = false;
  return (still: boolean) => {
    const item = box.querySelector<HTMLElement>(chosen);
    if (!item?.offsetParent) {
      delete box.dataset.marked;
      last = null;
    } else {
      const at = placeIn(box, item);
      const was = last;
      last = at;
      if (box.dataset.marked === undefined) box.dataset.marked = looked ? "new" : "";
      if (!was || edges.some((edge) => was[edge] !== at[edge])) {
        for (const edge of edges) box.style.setProperty(`--at-${edge}`, `${at[edge]}px`);
        box.toggleAttribute("data-still", still);
        if (was) box.dataset.way = [at.left > was.left && "right", at.left < was.left && "left", at.top > was.top && "down", at.top < was.top && "up"].filter(Boolean).join(" ");
      }
    }
    looked = true;
  };
}

/**
 * Finds the chosen item in a list, so one marker can slide from item to item. The list needs `position: relative`,
 * and the marker is a child of it with the utility `glider`.
 * The list gets the place as --at-top, --at-right, --at-bottom and --at-left, and `data-way` says which way the marker goes.
 * It has `data-marked` while something is chosen: "new" for the first one that is chosen later, because there is nothing to slide from.
 */
export function useMarker<T extends HTMLElement>(now: unknown, chosen = "[aria-current]") {
  const list = useRef<T>(null);
  const place = useRef<{ box: HTMLElement; go: ReturnType<typeof follow> }>(null);
  useLayoutEffect(() => {
    const box = list.current;
    if (!box) return;
    if (place.current?.box !== box) place.current = { box, go: follow(box, chosen) };
    const { go } = place.current;
    go(false);
    // fonts, themes and the width of the window move the items too. Then the marker is simply there, without sliding
    const watch = new ResizeObserver(() => go(true));
    watch.observe(box);
    return () => watch.disconnect();
  }, [now, chosen]);
  return list;
}
