import { clamp, PACKED, spots, STAGE, zoneOf, type Point } from "./island";
import type { RoomState } from "./room";

export interface Screen { w: number; h: number }
/** Map units to CSS pixels at zoom 1: about the same size on every phone, bigger on big screens. */
export const unitScale = ({ w, h }: Screen) => clamp(Math.min(w / 390, h / 600), 0.86, 1.5);
/** Room kept free under the crowd for the cheer buttons. */
const BUTTONS = 96;
/** Below this height the browser's own bars take a lot of the phone. */
const SHORT = 760;
/** Smallest friend, in CSS pixels wide. */
export const smallest = (people: number, far: boolean, height: number) => (far && people > 60 ? 31 : people > PACKED || height < SHORT ? 35 : 39);

export interface Aim { x: number; y: number; zoom: number; still: boolean }

/** From this width the card stands beside the stage, so the stage can go up and everybody gets bigger. */
export const WIDE = 1024;
/** Where the stage stands on the screen while everybody watches. */
const stageAt = ({ w, h }: Screen) => (w >= WIDE ? h * 0.29 : Math.min(304, h * 0.4));

/** Everybody in the crowd fits between the card at the top and the buttons at the bottom. */
export function crowdView(seats: readonly Point[], screen: Screen): Aim {
  const k = unitScale(screen), top = STAGE.y - 84, feet = stageAt(screen);
  let wide = 0, low = top + 1;
  for (const s of seats) { wide = Math.max(wide, Math.abs(s.x - STAGE.x)); low = Math.max(low, s.y); }
  const least = screen.h < SHORT ? 0.36 : seats.length > PACKED ? 0.38 : 0.42;
  const fit = clamp(Math.min(screen.w / 2 / (wide + 34), (screen.h - feet - BUTTONS) / (low - top)), least, 0.86 * k);
  return { x: STAGE.x, y: top + (screen.h / 2 - feet) / fit, zoom: fit / k, still: true };
}

export function aimAt(room: RoomState, screen: Screen, far: boolean, friend: boolean, zoneFor: number): Aim {
  const k = unitScale(screen), { me } = room;
  if (room.photo) return { x: 330, y: 362, zoom: 1.12, still: true };
  if (far) {
    const zoom = Math.min((screen.w * 1.12) / 1600, (screen.h - 34) / 2190) / k, tall = 2190 * zoom * k;
    return { x: 800, y: 1085 - clamp((screen.h - tall) / 2 - 20, 0, 28) / (zoom * k), zoom, still: true };
  }
  if (room.mode !== "free" && !room.away) return crowdView(room.people.map((p) => p.seat), screen);
  const zone = room.mode === "free" && !friend && zoneFor > 0.5 ? zoneOf(me) : null;
  const cam = zone && spots[zone].cam;
  if (cam) {
    const zoom = clamp(screen.w / (k * cam[2]), 0.66, 1.08), slack = Math.max(0, (cam[2] - screen.w / (k * zoom)) / 2);
    return { x: cam[0] + clamp(me.x - cam[0], -slack, slack), y: cam[1], zoom, still: false };
  }
  return { x: me.x, y: me.y - 34 + (friend ? 64 / k : 0), zoom: 1, still: false };
}

export class Camera implements Point {
  x = 0;
  y = 0;
  zoom = 1;
  /** CSS pixels per map unit. */
  scale = 1;
  screen: Screen = { w: 1, h: 1 };
  private set = false;

  /** Moves part of the way to the aim. 1 jumps there. */
  follow(aim: Aim, part: number) {
    const { w, h } = this.screen, k = unitScale(this.screen);
    if (!this.set) { part = 1; this.set = true; }
    this.zoom += (aim.zoom - this.zoom) * part;
    this.scale = k * this.zoom;
    const vw = w / this.scale, vh = h / this.scale;
    let { x, y } = aim;
    if (!aim.still) {
      // stay over the island, but never let the edge push you off the screen
      x = clamp(x, Math.min(800, vw / 2 - 34), Math.max(800, 1634 - vw / 2));
      y = clamp(y, Math.min(1090, vh / 2 - 20), Math.max(vh / 2 - 20, 2215 - vh / 2));
    }
    this.x += (x - this.x) * part;
    this.y += (y - this.y) * part;
  }
  jump() { this.set = false; }
  toScreenX(x: number) { return (x - this.x) * this.scale + this.screen.w / 2; }
  toScreenY(y: number) { return (y - this.y) * this.scale + this.screen.h / 2; }
  toMap(sx: number, sy: number): Point { return { x: (sx - this.screen.w / 2) / this.scale + this.x, y: (sy - this.screen.h / 2) / this.scale + this.y }; }
}
