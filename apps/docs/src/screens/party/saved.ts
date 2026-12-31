/** What this device remembers. Nothing is sent anywhere. */
import { defaultLook, isLook, MAX_PEOPLE, TAPS, type Look, type QualityMode } from "@jiab-ui/party-map";

export const speeds = ["0.5", "1", "2"] as const;
export const tapChoices = ["10", "15", "25"] as const;
export interface Settings {
  people: number;
  /** Size of friends, 100 is normal. */
  size: number;
  speed: (typeof speeds)[number];
  taps: (typeof tapChoices)[number];
  quality: QualityMode;
  paused: boolean;
}
export interface Saved { name: string; look: Look; settings: Settings }

const KEY = "cozy-party";
export const firstSettings: Settings = { people: 100, size: 100, speed: "1", taps: String(TAPS) as Settings["taps"], quality: "auto", paused: false };

const oneOf = <T extends string>(list: readonly T[], v: unknown, other: T) => (list.includes(v as T) ? (v as T) : other);
const within = (v: unknown, low: number, high: number, other: number) => (typeof v === "number" && v >= low && v <= high ? Math.round(v) : other);

export function readSaved(): Saved {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<Saved>, s: Partial<Settings> = v.settings ?? {};
    return {
      name: typeof v.name === "string" ? v.name.slice(0, 16) : "",
      look: isLook(v.look) ? v.look : defaultLook,
      settings: {
        people: within(s.people, 1, MAX_PEOPLE, firstSettings.people), size: within(s.size, 80, 140, 100), speed: oneOf(speeds, s.speed, "1"),
        taps: oneOf(tapChoices, s.taps, firstSettings.taps), quality: oneOf(["auto", "high", "low"], s.quality, "auto"), paused: s.paused === true,
      },
    };
  } catch {
    return { name: "", look: defaultLook, settings: firstSettings };
  }
}
export function writeSaved(change: Partial<Saved>) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...readSaved(), ...change }));
  } catch {
    /* storage is off: it still works for this visit */
  }
}
