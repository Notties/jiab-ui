import { useEffect } from "react";

/** Loads a file as soon as the page has nothing better to do, so it is there when somebody presses. */
export function useSoon(load: () => Promise<unknown>) {
  useEffect(() => {
    const go = () => void load().catch(() => {});
    // Safari has no requestIdleCallback
    if (!("requestIdleCallback" in window)) {
      const timer = setTimeout(go, 1500);
      return () => clearTimeout(timer);
    }
    const idle = requestIdleCallback(go, { timeout: 4000 });
    return () => cancelIdleCallback(idle);
  }, [load]);
}
