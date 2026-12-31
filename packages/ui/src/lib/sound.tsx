"use client";
import { createContext, useCallback, useContext, useEffect, useEffectEvent, useRef, type ReactNode } from "react";
import { soundGroups, type SoundName } from "./sound-names";
import type { JiabSynth } from "./synth";

export type { SoundName };
type Play = (name: SoundName, step?: number) => void;

const SoundContext = createContext<Play>(() => {});

/** Plays a cozy sound. Does nothing outside JiabProvider or while sound is off. */
export const useSound = () => useContext(SoundContext);

/** Plays a sound when something becomes true, for example a field that shows an error. Never on the first look. */
export function useSoundWhen(now: boolean, name: SoundName | false) {
  const play = useSound();
  const before = useRef(now);
  const start = useEffectEvent(() => {
    if (name) play(name);
  });
  useEffect(() => {
    const was = before.current;
    before.current = now;
    if (now && !was) start();
  }, [now]);
}

/** The quiet sound of a key, for a field that people type in. */
export function useTypeSound() {
  const play = useSound();
  return (now: string, before: unknown) => play(now.length < String(before ?? "").length ? "erase" : "type");
}

/** The sounds are a file of their own. It comes when the page has time for it, and not at all while sound is off. */
const loadSynth = () => import("./synth");

/** The same sound again within so many milliseconds is one sound: a form with three wrong fields says no once. */
const gapOf = (name: SoundName) => ((soundGroups.news as readonly string[]).includes(name) ? 250 : 40);

export function SoundProvider({ on, children }: { on: boolean; children: ReactNode }) {
  const audio = useRef<{ context: AudioContext; synth?: JiabSynth } | null>(null);
  const last = useRef(new Map<SoundName, number>());
  useEffect(() => () => { void audio.current?.context.close(); audio.current = null; }, []);
  useEffect(() => {
    if (!on) return;
    const timer = setTimeout(() => void loadSynth().catch(() => {}), 1500);
    return () => clearTimeout(timer);
  }, [on]);
  const play = useCallback<Play>(
    (name, step = 0) => {
      // before the first press a browser keeps sounds back and would play them all at once later
      if (!on || navigator.userActivation?.hasBeenActive === false) return;
      const now = performance.now();
      if (now - (last.current.get(name) ?? -Infinity) < gapOf(name)) return;
      last.current.set(name, now);
      try {
        const player = (audio.current ??= { context: new AudioContext() });
        if (player.context.state === "suspended") void player.context.resume();
        if (player.synth) return player.synth.play(name, step);
        loadSynth()
          .then(({ JiabSynth }) => {
            player.synth ??= new JiabSynth(player.context);
            // a sound that comes long after the press is stranger than none
            if (audio.current === player && performance.now() - now < 300) player.synth.play(name, step);
          })
          .catch(() => {});
      } catch {
        /* no audio on this device: everything still works in silence */
      }
    },
    [on],
  );
  return <SoundContext value={play}>{children}</SoundContext>;
}
