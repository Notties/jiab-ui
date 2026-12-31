"use client";
import { prefersReducedMotion, useSound, type SoundName } from "@jiab-ui/react";
import { useEffect, useEffectEvent, useReducer, useRef } from "react";
import { friends, prizes } from "@/party/cast";
import { fairRandom } from "@/party/rules";
import { calledUp, openAt, reduce, startShow, type Action, type Moment, type Show, type Step } from "@/party/show";

/** The short beats of a turn. Everything else waits for a press. */
const beats: Partial<Record<Step, number>> = { shake: 1300, number: 1500 };

const sounds: Partial<Record<Step, SoundName>> = {
  first: "open", roll: "go", named: "tada", called: "bell", shake: "shake", number: "star", owner: "claim", circle: "level", prize: "gift", prizeRoll: "drum", won: "reward", end: "claim",
};

const pictures = [...friends.map((f) => f.value), ...prizes.map((p) => p.art), "gift", "gift-numbered", "jar"];

export interface PartyControls {
  show: Show;
  send: (action: Action) => void;
  /** The one big button. After the end it starts a new night. */
  press: () => void;
  restart: () => void;
}

/** One party for as many screens as you like. In the real product the steps come from the server. */
export function useParty(start: Moment | null = null): PartyControls {
  const [show, send] = useReducer(reduce, start, (moment) => (moment ? openAt(moment) : startShow()));
  const play = useSound();
  const { step } = show;

  useEffect(() => {
    const wait = beats[step];
    if (!wait) return;
    const clock = setTimeout(() => send({ type: "beat", step }), wait);
    return () => clearTimeout(clock);
  }, [step]);

  const before = useRef(step);
  const changed = useEffectEvent(() => {
    const sound = sounds[step];
    if (sound) play(sound, 4);
    if (calledUp(show) && navigator.userActivation?.hasBeenActive) navigator.vibrate?.([180, 90, 180]);
  });
  useEffect(() => {
    if (before.current === step) return;
    before.current = step;
    changed();
  }, [step]);

  // every picture is here before its step, so nothing pops in late
  useEffect(() => {
    for (const name of pictures) new Image().src = `/art/${name}.svg`;
  }, []);

  const restart = () => send({ type: "restart", seed: Math.floor(fairRandom() * 1e6) });
  return { show, send, restart, press: () => (step === "end" ? restart() : send({ type: "press", instant: prefersReducedMotion() })) };
}
