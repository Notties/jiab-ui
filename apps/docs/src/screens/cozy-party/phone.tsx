"use client";
import { Button } from "@jiab-ui/react";
import { useReducer, useState } from "react";
import { Evening, Screens } from "./cozy-party";
import { moments, newNight, reduce, type Place } from "./night";

const words: Record<Place, string> = {
  home: "Two ways in: make a room, or type the code of a friend.",
  room: "Every field has its label inside, so the form fits on one phone screen.",
  invite: "Scan it, type it, or send it. Friends start to come in.",
  join: "The code tells you right away whether there is such a room.",
  look: "Your character says its name while you type it.",
  wait: "Friends sit down one after the other.",
  wrap: "A box, a paper, a sticker, and a wish that stays a secret.",
  draw: "The popcorn hops over the heads and picks a gift. Its owner draws next.",
  end: "Press any gift to read its wish again.",
};

/** One phone on the page, and buttons to jump to another moment of the night. */
export function Phone() {
  const [night, send] = useReducer(reduce, undefined, () => newNight());
  // the page itself keeps the focus until somebody uses the phone
  const [used, setUsed] = useState(false);
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-6" onPointerDown={() => setUsed(true)} onKeyDown={() => setUsed(true)}>
      <section aria-label="Phone" className="rounded-[52px] border-10 border-panel-deep">
        <Evening className="h-[780px] w-[390px] rounded-[42px]"><Screens night={night} send={send} still={!used} /></Evening>
      </section>
      <div className="grid max-w-80 min-w-60 flex-1 gap-4">
        <p className="min-h-[4lh] text-label font-semibold text-pretty">{words[night.place]}</p>
        <h3 className="text-label font-bold">Jump to</h3>
        <div className="flex flex-wrap gap-2.5">
          {moments.map((m) => <Button key={m.id} size="sm" variant={night.place === m.id ? "primary" : "quiet"} aria-pressed={night.place === m.id} onClick={() => send({ type: "jump", to: m.id })}>{m.title}</Button>)}
        </div>
      </div>
    </div>
  );
}
