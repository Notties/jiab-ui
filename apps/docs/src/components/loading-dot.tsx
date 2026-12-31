"use client";
import { useLinkStatus } from "next/link";

/** Inside a Link: a small dot when the next page takes a moment. It holds its place, so nothing jumps. */
export function LoadingDot() {
  const { pending } = useLinkStatus();
  return <span aria-hidden="true" className={`size-2 flex-none rounded-full bg-main transition-opacity ${pending ? "opacity-100 delay-150 moving:animate-dot" : "opacity-0"}`} />;
}
