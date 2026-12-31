/** True when movement should be skipped: the system asks for it, or data-motion="reduced" is set. */
export const prefersReducedMotion = () =>
  typeof document !== "undefined" && (matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "reduced");
