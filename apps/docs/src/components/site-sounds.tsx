"use client";
import { useSound, type SoundName } from "@jiab-ui/react";
import { useEffect, useEffectEvent } from "react";

/** The site's own links and folds. Components of the library play their own sounds. `data-sound` picks another one. */
export function SiteSounds() {
  const play = useSound();
  const press = useEffectEvent((event: MouseEvent) => {
    const at = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-sound], [data-jiab], a[href], summary") : null;
    if (!at) return;
    if (at.dataset.sound) play(at.dataset.sound as SoundName);
    else if (at.dataset.jiab) return;
    else if (at.localName === "summary") play((at.parentElement as HTMLDetailsElement).open ? "fold" : "unfold");
    else if (!at.closest("[data-jiab]")) play("link");
  });
  useEffect(() => {
    const listen = (event: MouseEvent) => press(event);
    document.addEventListener("click", listen, true);
    return () => document.removeEventListener("click", listen, true);
  }, []);
  return null;
}
