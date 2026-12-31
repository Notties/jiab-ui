"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";

const never = () => () => {};

/** The way back from a ready-made page, under it. In the frame on its docs page it is not needed. */
export function BackToDocs() {
  const alone = useSyncExternalStore(never, () => window === window.top, () => false);
  const slug = usePathname().split("/").at(-1);
  if (!alone) return null;
  return (
    <p className="bg-panel px-4 py-4 text-center text-lead text-ink [--ring:var(--jiab-accent)]">
      {slug !== "little-quest" && "Party Nest is made up. "}<Link href={`/examples/${slug}`} className="rounded-lg font-bold underline decoration-2 underline-offset-4 focus-visible:focus-ring">About this page</Link>
    </p>
  );
}
