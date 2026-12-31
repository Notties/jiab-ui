import { prefersReducedMotion } from "./motion";

/** Folds something away before it is taken off the page, so what is below it moves up instead of jumping. `then` takes it off. */
export function leave(node: HTMLElement | null, then: () => void) {
  if (!node || prefersReducedMotion()) return then();
  // a second press on the way out does nothing
  if (node.getAnimations().some((a) => a.id === "leave")) return;
  const frames = [
    { height: `${node.offsetHeight}px`, opacity: 1, scale: 1 },
    { opacity: 0, scale: 0.94, offset: 0.55 },
    { height: "0px", paddingBlock: "0px", borderBlockWidth: "0px", opacity: 0, scale: 0.94 },
  ];
  node.animate(frames, { id: "leave", duration: 240, easing: "ease-in-out" }).finished.then(then, then);
}
