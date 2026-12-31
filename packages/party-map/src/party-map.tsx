"use client";
import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore, type KeyboardEvent, type PointerEvent } from "react";
import { PartyEngine, type EngineOptions } from "./engine";
import type { Cheer, Greeting, RoomSource } from "./room";

export interface PartyMapProps extends Omit<EngineOptions, "calm"> {
  room: RoomSource;
  /** The map keeps still until this is true. */
  playing: boolean;
  onProgress?: (part: number) => void;
  /** The engine when every picture is ready, and null when it is gone. */
  onReady: (engine: PartyEngine | null) => void;
  calm: () => boolean;
}

const arrows: Record<string, readonly [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
const greetings: Record<string, Greeting> = { 1: "Hi!", 2: "♥", 3: "Ha ha" };
const cheers: Record<string, Cheer> = { 1: "heart", 2: "clap", 3: "laugh", 4: "popper" };

/** Pressing counts once. Holding counts about four times a second, for people who cannot tap fast. */
export function useHoldToTap(tap: () => void) {
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const stop = () => clearTimeout(timer.current);
  useEffect(() => () => clearTimeout(timer.current), []);
  const start = () => {
    stop();
    tap();
    const again = () => { tap(); timer.current = setTimeout(again, 220); };
    timer.current = setTimeout(again, 450);
  };
  return { start, stop };
}

/** The island. Everything on it is drawn by the engine, so React never renders while friends walk. */
export function PartyMap({ room, playing, onProgress, onReady, onSound, onSay, onMeet, onPhoto, calm }: PartyMapProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [engine, setEngine] = useState<PartyEngine | null>(null);
  const tell = useEffectEvent((e: PartyEngine | null) => { setEngine(e); onReady(e); });
  const progress = useEffectEvent((part: number) => onProgress?.(part));
  const sound = useEffectEvent<NonNullable<EngineOptions["onSound"]>>((name, step) => onSound?.(name, step));
  const say = useEffectEvent((text: string) => onSay?.(text));
  const meet = useEffectEvent<NonNullable<EngineOptions["onMeet"]>>((who) => onMeet?.(who));
  const photo = useEffectEvent<NonNullable<EngineOptions["onPhoto"]>>((p) => onPhoto?.(p));

  useEffect(() => {
    let gone = false;
    const made = new PartyEngine(canvas.current!, room, { onSound: (n, s) => sound(n, s), onSay: (t) => say(t), onMeet: (w) => meet(w), onPhoto: (p) => photo(p), calm });
    const watch = new ResizeObserver(() => made.measure());
    watch.observe(canvas.current!);
    void made.load((part) => { if (!gone) progress(part); }).then(() => { if (!gone) tell(made); });
    return () => {
      gone = true;
      watch.disconnect();
      made.destroy();
      tell(null);
    };
  }, [room, calm]);

  useEffect(() => {
    if (!engine || !playing) return;
    engine.start();
    return () => engine.stop();
  }, [engine, playing]);

  const finger = useRef<number | null>(null);
  const keys = useRef(new Set<string>());
  const hold = useHoldToTap(() => engine?.send({ type: "tap" }));
  const steer = () => {
    let x = 0, y = 0;
    for (const k of keys.current) { x += arrows[k]![0]; y += arrows[k]![1]; }
    engine?.send({ type: "steer", x, y });
  };
  const place = (e: PointerEvent) => {
    const box = e.currentTarget.getBoundingClientRect();
    return [e.clientX - box.left, e.clientY - box.top] as const;
  };
  const letGo = () => { finger.current = null; hold.stop(); };
  const onKeyDown = (e: KeyboardEvent) => {
    if (!engine || e.ctrlKey || e.metaKey || e.altKey) return;
    const { state } = engine.room;
    const watching = state.mode !== "free" && !state.away;
    if (arrows[e.key]) { keys.current.add(e.key); steer(); }
    else if (e.key === " " || e.key === "Enter") {
      if (state.prize) { if (!e.repeat) hold.start(); }
      else if (e.key === "Enter") engine.nearestFriend();
      else if (!e.repeat) engine.send({ type: "jump" });
    } else if (watching && cheers[e.key]) engine.send({ type: "cheer", kind: cheers[e.key]! });
    else if (!watching && greetings[e.key]) engine.send({ type: "greet", text: greetings[e.key]! });
    else return;
    e.preventDefault();
  };

  return (
    <canvas
      ref={canvas}
      tabIndex={playing ? 0 : -1}
      role="application"
      aria-label="Party island. Arrow keys walk, Space jumps, 1 to 3 send a greeting, Enter meets the nearest friend. During a draw, 1 to 4 cheer. When the big prize fills up, press or hold Space. Find lists friends and places."
      className="block size-full cursor-pointer touch-none select-none outline-none focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-main"
      onPointerDown={(e) => {
        if (e.button || !engine) return;
        finger.current = e.pointerId;
        if (engine.room.state.prize) hold.start();
        else engine.press(...place(e));
      }}
      onPointerMove={(e) => {
        if (finger.current !== e.pointerId || !engine || engine.far || engine.room.state.prize) return;
        engine.drag(...place(e));
      }}
      onPointerUp={letGo}
      onPointerCancel={letGo}
      onPointerLeave={letGo}
      onKeyDown={onKeyDown}
      onKeyUp={(e) => {
        if (keys.current.delete(e.key)) steer();
        if (e.key === " " || e.key === "Enter") hold.stop();
      }}
      onBlur={() => { keys.current.clear(); steer(); hold.stop(); }}
    />
  );
}

/** Reads the cards and numbers around the map. Changes at most ten times a second. */
export const useHud = (engine: PartyEngine) => useSyncExternalStore(engine.subscribe, engine.getHud);

/** A stick for the thumb. Hidden from screen readers: the map takes arrow keys. */
export function Joystick({ engine, className }: { engine: PartyEngine; className?: string }) {
  const knob = useRef<HTMLSpanElement>(null);
  const finger = useRef<number | null>(null);
  const move = (e: PointerEvent) => {
    const box = e.currentTarget.getBoundingClientRect(), r = box.width / 2;
    let x = (e.clientX - box.left - r) / (r * 0.62), y = (e.clientY - box.top - r) / (r * 0.62);
    const far = Math.max(1, Math.hypot(x, y));
    x /= far;
    y /= far;
    engine.send({ type: "steer", x, y });
    knob.current!.style.transform = `translate(${x * r * 0.5}px, ${y * r * 0.5}px)`;
  };
  const stop = () => {
    if (finger.current === null) return;
    finger.current = null;
    engine.send({ type: "steer", x: 0, y: 0 });
    knob.current!.style.transform = "";
  };
  return (
    <div
      aria-hidden="true"
      className={`grid size-28 cursor-grab touch-none place-items-center rounded-full bg-white/55 ${className ?? ""}`}
      onPointerDown={(e) => { finger.current = e.pointerId; e.currentTarget.setPointerCapture(e.pointerId); move(e); }}
      onPointerMove={(e) => { if (finger.current === e.pointerId) move(e); }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onLostPointerCapture={stop}
    >
      <span ref={knob} className="block size-13 rounded-full bg-main" />
    </div>
  );
}
