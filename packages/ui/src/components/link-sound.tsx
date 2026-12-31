"use client";
import type { ReactNode } from "react";
import { useSound } from "../lib/sound";

/** The soft sound of the links inside. On its own, so a list of links around it can stay on the server and take any `linkAs`. */
export function LinkSound({ children }: { children: ReactNode }) {
  const play = useSound();
  return (
    <div
      className="contents"
      onClick={(event) => {
        if ((event.target as Element).closest("a")) play("link");
      }}
    >
      {children}
    </div>
  );
}
