"use client";
import { cn, soundGroups, SoundIcon, Switch, useSound, type SoundGroup, type SoundName } from "@jiab-ui/react";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { soundTexts } from "@/docs/sounds";
import { setLook, useLook } from "./look";

/** The sound of this site, on or off. */
export function SoundSwitch() {
  const { sound } = useLook();
  return <Switch className="w-full max-w-90" label="Sound on this site" checked={sound} onCheckedChange={(on) => setLook({ sound: on })} />;
}

const tiles: Record<SoundGroup, string> = {
  press: "bg-main text-on-main",
  write: "bg-rare text-on-tone",
  move: "bg-common text-on-tone",
  open: "bg-go text-on-tone",
  news: "bg-coin text-on-tone",
  party: "bg-special text-on-tone",
  nature: "bg-go text-on-tone",
};

/** One key for every sound of a group. Pressing one while the site is silent turns the sound on. */
export function SoundBoard({ group }: { group: SoundGroup }) {
  const { sound } = useLook();
  const play = useSound();
  const [last, setLast] = useState<{ name: SoundName; count: number }>();
  const waiting = useRef<SoundName | null>(null);
  const wake = useEffectEvent(() => {
    if (waiting.current) play(waiting.current);
    waiting.current = null;
  });
  useEffect(() => {
    if (sound) wake();
  }, [sound]);
  const press = (name: SoundName) => {
    setLast({ name, count: (last?.count ?? 0) + 1 });
    if (sound) return play(name);
    waiting.current = name;
    setLook({ sound: true });
  };
  return (
    <ul className="grid grid-cols-1 gap-3 min-[26rem]:grid-cols-2 lg:grid-cols-3">
      {soundGroups[group].map((name) => (
        <li key={name} className="grid">
          <button
            type="button"
            onClick={() => press(name)}
            className="surface-paper group/sound key springy flex min-h-17 min-w-0 cursor-pointer items-center gap-3 rounded-[1.25rem] py-1.5 pr-3 pl-2 text-left [--lip-size:4px] focus-visible:focus-ring"
          >
            <span key={last?.name === name ? last.count : 0} aria-hidden="true" className={cn("grid size-11 flex-none place-items-center rounded-[0.9rem] [&>svg]:size-6", tiles[group], last?.name === name && "moving:animate-pop")}>
              <SoundIcon className="moving:gentle moving:group-hover/sound:scale-112" />
            </span>
            <span className="min-w-0">
              <b className="block text-lead leading-tight">{name}</b>
              <span className="block text-note leading-tight text-pretty text-ink-soft">{soundTexts[name]}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
