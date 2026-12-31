"use client";
import { Cursor, JiabProvider } from "@jiab-ui/react";
import { defaultTheme, themeNames, type ThemeName } from "@jiab-ui/tokens";
import { useSyncExternalStore, type ReactNode } from "react";
import { SiteSounds } from "./site-sounds";

export interface Look {
  theme: ThemeName;
  mode: "day" | "night";
  contrast: "normal" | "more" | null;
  sound: boolean;
  /** Off: everything stands still. On: as the system asks. */
  motion: boolean;
  /** The cute mouse cursors. Off: the ones of the system. */
  cursor: boolean;
}

export const themeTitles: Record<ThemeName, string> = {
  "rice-paper": "Rice paper",
  tangerine: "Tangerine",
  strawberry: "Strawberry",
  sunset: "Sunset",
  matcha: "Matcha",
  lagoon: "Lagoon",
  blueberry: "Blueberry",
  cocoa: "Cocoa",
  campfire: "Campfire",
};

export const LOOK_KEY = "jiab-look";
const firstLook: Look = { theme: defaultTheme, mode: "day", contrast: null, sound: true, motion: true, cursor: true };
let look: Look | undefined;
/** What the person picked. Only this is saved, so the rest keeps following the defaults. */
let picked: Partial<Look> = {};
const listeners = new Set<() => void>();

function read(): Look {
  if (look) return look;
  look = firstLook;
  try {
    const saved = JSON.parse(localStorage.getItem(LOOK_KEY) ?? "{}") as Partial<Look>;
    if (themeNames.includes(saved.theme as ThemeName)) picked.theme = saved.theme;
    if (saved.mode === "day" || saved.mode === "night") picked.mode = saved.mode;
    if (saved.contrast === "more" || saved.contrast === "normal") picked.contrast = saved.contrast;
    if (typeof saved.sound === "boolean") picked.sound = saved.sound;
    if (typeof saved.motion === "boolean") picked.motion = saved.motion;
    if (typeof saved.cursor === "boolean") picked.cursor = saved.cursor;
    look = { ...firstLook, ...picked };
  } catch {
    /* storage is off: the look still works for this visit */
  }
  return look;
}

export function setLook(change: Partial<Look>) {
  look = { ...read(), ...change };
  picked = { ...picked, ...change };
  wear(look);
  try {
    localStorage.setItem(LOOK_KEY, JSON.stringify(picked));
  } catch {
    /* same as above */
  }
  listeners.forEach((tell) => tell());
}

function wear(look: Look) {
  const root = document.documentElement;
  root.dataset.theme = look.theme;
  root.dataset.mode = look.mode;
  if (look.contrast) root.dataset.contrast = look.contrast;
  if (look.motion) delete root.dataset.motion;
  else root.dataset.motion = "reduced";
}

/** Another tab changed it, or the page around this one: a ready-made page is shown in a frame. */
function follow(event: StorageEvent) {
  if (event.key !== LOOK_KEY) return;
  look = undefined;
  picked = {};
  wear(read());
  listeners.forEach((tell) => tell());
}

/** Turns the lights off or on. The new light spreads out from the button, where the browser can. */
export function switchLights(from?: Element | null) {
  const mode = read().mode === "night" ? "day" : "night";
  const root = document.documentElement;
  if (!from || !document.startViewTransition || root.dataset.motion === "reduced" || matchMedia("(prefers-reduced-motion: reduce)").matches) return setLook({ mode });
  const box = from.getBoundingClientRect();
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.dataset.lights = "";
  const change = document.startViewTransition(() => setLook({ mode }));
  change.ready
    .then(() => root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] }, { duration: 520, easing: "cubic-bezier(0.4, 0, 0.2, 1)", pseudoElement: "::view-transition-new(root)" }))
    .catch(() => {});
  change.finished.finally(() => delete root.dataset.lights);
}

const subscribe = (tell: () => void) => {
  if (!listeners.size) addEventListener("storage", follow);
  listeners.add(tell);
  return () => {
    listeners.delete(tell);
    if (!listeners.size) removeEventListener("storage", follow);
  };
};

export const useLook = () => useSyncExternalStore(subscribe, read, () => firstLook);

const useSystem = (wish: string) =>
  useSyncExternalStore(
    (tell) => {
      const query = matchMedia(wish);
      query.addEventListener("change", tell);
      return () => query.removeEventListener("change", tell);
    },
    () => matchMedia(wish).matches,
    () => false,
  );
/** True when the system asks for more contrast. */
export const useSystemContrast = () => useSystem("(prefers-contrast: more)");
/** True when the system asks for less movement. Then the site cannot turn it on. */
export const useSystemStill = () => useSystem("(prefers-reduced-motion: reduce)");
/** True with a mouse or a trackpad. */
export const useMouse = () => useSystem("(any-pointer: fine)");

export function Providers({ children }: { children: ReactNode }) {
  const { sound, cursor } = useLook();
  return <JiabProvider sound={sound}><SiteSounds />{cursor && <Cursor />}{children}</JiabProvider>;
}
