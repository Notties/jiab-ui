"use client";
import { Suspense, useState, useSyncExternalStore, type ReactNode } from "react";

const never = () => () => {};

/**
 * Put it around something that arrives in a file of its own.
 * On the first visit the page is already drawn, so the rest of it can be used while this part gets ready.
 * After a press on a link there is nothing to look at yet, so the old page stays until all of the new one is there.
 */
export function Wait({ children }: { children: ReactNode }) {
  const drawn = useSyncExternalStore(never, () => false, () => true);
  const [first] = useState(drawn);
  return first ? <Suspense>{children}</Suspense> : children;
}
