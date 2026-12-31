/** The shape of the island and everything that never moves, in map units. */
import type { PropName } from "./look";

export interface Point { x: number; y: number }
export type Zone = "Dance floor" | "Big present" | "Photo spot";
export type Place = Zone | "Stage";
/** Ellipse nobody can walk through: x, y, half width, half height. */
type Solid = readonly [number, number, number, number];
/** Name, x, y of its foot, scale. */
export type Prop = readonly [PropName, number, number, number];

export const WORLD = { w: 1600, h: 2150 } as const;
export const STAGE = { x: 800, y: 400 } as const;
export const DANCE = { x: 800, y: 1330, a: 318, b: 198 } as const;
const LAND = { x: 800, y: 1075, a: 716, b: 985, top: 345 };
export const clamp = (v: number, low: number, high: number) => Math.min(high, Math.max(low, v));

const inBox = (x: number, y: number, a: number, b: number) => (p: Point) => Math.abs(p.x - x) < a && Math.abs(p.y - y) < b;
const inOval = (x: number, y: number, a: number, b: number) => (p: Point) => ((p.x - x) / a) ** 2 + ((p.y - y) / b) ** 2 < 1;

export interface Spot {
  at: readonly [number, number];
  label: readonly [number, number];
  where: string;
  /** Camera while you stand there: x, y, width that should fit. */
  cam: readonly [number, number, number];
  inside: (p: Point) => boolean;
}
export const spots: Record<Zone, Spot> = {
  "Dance floor": { at: [800, 1350], label: [800, 1568], where: "On the dance floor", cam: [800, 1282, 740], inside: inBox(DANCE.x, DANCE.y, DANCE.a, DANCE.b) },
  "Big present": { at: [1270, 520], label: [1270, 610], where: "At the big present", cam: [1270, 345, 530], inside: inOval(1270, 455, 236, 136) },
  "Photo spot": { at: [330, 478], label: [330, 560], where: "At the photo spot", cam: [330, 345, 470], inside: inBox(330, 482, 176, 62) },
};
export const zones = Object.keys(spots) as Zone[];
export const places: readonly Place[] = ["Stage", ...zones];
export const placeAt = (p: Place): readonly [number, number] => (p === "Stage" ? [800, 560] : spots[p].at);
export const placeLabel = (p: Place): readonly [number, number] => (p === "Stage" ? [800, 470] : spots[p].label);
export const zoneOf = (p: Point): Zone | null => {
  for (const z of zones) if (spots[z].inside(p)) return z;
  return null;
};

export const solids: readonly Solid[] = [
  [800, 366, 282, 66],
  [500, 1056, 46, 66], [1100, 1056, 46, 66],
  [1270, 398, 112, 46],
  [330, 372, 180, 40],
];
/** Tall things stay at the far edge, so they never hide a friend. */
export const props: readonly Prop[] = [
  ["cone", 470, 190, 0.78], ["tree", 590, 120, 0.7], ["apple", 1010, 120, 0.7], ["cone", 1130, 190, 0.78],
  ["apple", 188, 150, 0.8], ["tree", 1420, 150, 0.84], ["tree", 62, 210, 0.86], ["apple", 1545, 220, 0.86],
  ["photo", 330, 404, 0.86], ["stage", 800, 430, 1],
  ["tree", -8, 600, 0.8], ["tree", 1606, 600, 0.8], ["cone", 2, 1080, 0.78], ["apple", 1602, 1080, 0.76],
  ["speaker", 500, 1108, 0.6], ["speaker", 1100, 1108, 0.6],
  ["apple", 4, 1640, 0.76], ["cone", 1598, 1640, 0.78], ["bush", 150, 2142, 0.9], ["bush", 1450, 2142, 0.9],
];

/** Keeps a point on the grass. */
export function keepOnIsland(p: Point) {
  if (p.y < LAND.top) p.y = LAND.top;
  const d = Math.abs((p.x - LAND.x) / LAND.a) ** 6 + Math.abs((p.y - LAND.y) / LAND.b) ** 6;
  if (d > 1) {
    const k = d ** (-1 / 6);
    p.x = LAND.x + (p.x - LAND.x) * k;
    p.y = LAND.y + (p.y - LAND.y) * k;
  }
}
/** Moves a point out of the stage, the speakers and so on. */
export function keepOutside(p: Point) {
  for (const [x, y, a, b] of solids) {
    const dx = (p.x - x) / a, dy = (p.y - y) / b, d = Math.hypot(dx, dy);
    if (d >= 1) continue;
    if (d < 0.01) p.y = y + b;
    else { p.x = x + (dx / d) * a; p.y = y + (dy / d) * b; }
  }
}
/** The next point to walk to: straight there, or around what is in the way. */
export function wayTo(p: Point, tx: number, ty: number, out: Point) {
  out.x = tx; out.y = ty;
  for (const [x, y, a, b] of solids) {
    const px = (p.x - x) / a, py = (p.y - y) / b, qx = (tx - x) / a, qy = (ty - y) / b;
    const vx = qx - px, vy = qy - py, l = vx * vx + vy * vy;
    if (l < 0.001 || qx * qx + qy * qy < 0.98) continue;
    const t = clamp(-(px * vx + py * vy) / l, 0, 1);
    let cx = px + vx * t, cy = py + vy * t, c = Math.hypot(cx, cy);
    if (t <= 0 || c >= 0.97) continue;
    if (c < 0.03) { cx = -vy; cy = vx; c = Math.hypot(cx, cy); }
    out.x = x + (cx / c) * a * 1.3; out.y = y + (cy / c) * b * 1.3;
    return;
  }
}

/** Above this many people the crowd stands closer together. */
export const PACKED = 110;
const CENTER = 1;
/** Seat number i of n in front of the stage. Seats 0 and 1 are in the middle of the front row. */
export function seat(i: number, n: number): Point {
  if (n <= 30) {
    let r = 200, left = i;
    for (;;) {
      const fits = Math.max(3, Math.floor((r * 2.35) / 82));
      if (left < fits) {
        const a = Math.PI / 2 + ((left + 0.5) / fits - 0.5) * 2.35;
        return { x: 800 + Math.cos(a) * r * 1.02, y: 422 + Math.sin(a) * r * 0.9 };
      }
      left -= fits; r += 74;
    }
  }
  const packed = n > PACKED;
  const columns = packed ? 11 : Math.ceil(Math.sqrt(n) * 0.88), rows = Math.ceil(n / columns);
  const dx = packed ? 92 : clamp(850 / columns, 94, 124), dy = packed ? 44 : clamp(640 / rows, 56, 84);
  const row = Math.floor(i / columns), j = i % columns;
  const side = (j % 2 ? 1 : -1) * Math.ceil(j / 2);
  const u = side - (columns % 2 ? 0 : 0.5) + (row % 2 ? 0.25 : -0.25);
  return { x: 800 + u * dx, y: 606 + row * dy - ((u * dx) / 430) ** 2 * 46 };
}
/** Your own seat: always in front, where the others do not hide you. */
export function mySeat(n: number): Point {
  if (n > 30) return seat(CENTER, n);
  let low = 0;
  for (let i = 0; i < n - 1; i++) low = Math.max(low, seat(i, n).y);
  return { x: 800, y: low + 26 };
}
/** The two marks on the stage: 0 for who draws, 1 for who brings the gift. */
export const mark = (who: 0 | 1): Point => ({ x: 800 + (who ? 73.5 : -73.5), y: 316 });
