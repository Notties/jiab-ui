import type { Mark } from "./paint";
import { round } from "@jiab-ui/react/shapes";

const n = (v: number) => String(Math.round(v * 10) / 10);
type Spot = readonly [x: number, y: number, halfWidth: number];

/** A soft tube through points, with round ends. Every point has its own half width, so it can end thin like a tail or a horn. */
export function tube(points: readonly Spot[], steps = 3) {
  const spots: Spot[] = [];
  const at = (i: number) => points[Math.max(0, Math.min(points.length - 1, i))]!;
  for (let i = 0; i < points.length - 1; i++)
    for (let s = 0; s < steps; s++) {
      const t = s / steps, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      const curve = (k: 0 | 1 | 2) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3);
      spots.push([curve(0), curve(1), curve(2)]);
    }
  spots.push(at(points.length - 1));
  const side = (sign: number) =>
    spots.map(([x, y, r], i) => {
      const a = spots[Math.max(0, i - 1)]!, b = spots[Math.min(spots.length - 1, i + 1)]!, d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [x - ((b[1] - a[1]) / d) * r * sign, y + ((b[0] - a[0]) / d) * r * sign] as const;
    });
  const run = (list: (readonly [number, number])[]) =>
    list.slice(1, -1).map((p, i) => {
      const next = list[i + 2]!, last = i === list.length - 3;
      return `Q${n(p[0])} ${n(p[1])} ${n(last ? next[0] : (p[0] + next[0]) / 2)} ${n(last ? next[1] : (p[1] + next[1]) / 2)}`;
    }).join("");
  const left = side(1), right = side(-1).reverse(), first = spots[0]![2], end = spots.at(-1)![2];
  return `M${n(left[0]![0])} ${n(left[0]![1])}${run(left)}A${n(end)} ${n(end)} 0 0 0 ${n(right[0]![0])} ${n(right[0]![1])}${run(right)}A${n(first)} ${n(first)} 0 0 0 ${n(left[0]![0])} ${n(left[0]![1])}z`;
}

/** The same points on the other side of x = middle. */
export const flip = (points: readonly Spot[], middle: number): Spot[] => points.map(([x, y, r]) => [middle * 2 - x, y, r]);

/** An ellipse that leans. */
export function lean(cx: number, cy: number, rx: number, ry: number, degrees: number) {
  const a = (degrees * Math.PI) / 180, x = rx * Math.cos(a), y = rx * Math.sin(a);
  return `M${n(cx - x)} ${n(cy - y)}A${n(rx)} ${n(ry)} ${degrees} 1 0 ${n(cx + x)} ${n(cy + y)}A${n(rx)} ${n(ry)} ${degrees} 1 0 ${n(cx - x)} ${n(cy - y)}z`;
}
export const pair = (cx: number, dx: number, y: number, rx: number, ry = rx) => round(cx - dx, y, rx, ry) + round(cx + dx, y, rx, ry);

/** The dark line around a piece that lies on top of this one. */
export const under = (d: string, w: number): Mark => [d, "ink", { w }];
/** The white shine at the top left. */
export const shine = (d: string, w = 4.5): Mark => [d, "white", { w, alpha: 0.95 }];
export const dot = (x: number, y: number, r = 2.4): Mark => [round(x, y, r), "white", { alpha: 0.95 }];
