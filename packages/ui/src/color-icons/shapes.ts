/** Small helpers that write SVG paths, so a drawing reads like a list of shapes. */
export type Point = readonly [x: number, y: number, radius?: number];

const n = (v: number) => String(Math.round(v * 10) / 10);
const at = (x: number, y: number) => `${n(x)} ${n(y)}`;

/** A soft corner at p, without the letter that leads to it. */
function corner(before: Point, p: Point, after: Point, radius: number) {
  const toBefore = Math.hypot(before[0] - p[0], before[1] - p[1]);
  const toAfter = Math.hypot(after[0] - p[0], after[1] - p[1]);
  const r = Math.min(radius, toBefore / 2, toAfter / 2);
  if (r <= 0) return at(p[0], p[1]);
  const a = [p[0] + ((before[0] - p[0]) * r) / toBefore, p[1] + ((before[1] - p[1]) * r) / toBefore] as const;
  const b = [p[0] + ((after[0] - p[0]) * r) / toAfter, p[1] + ((after[1] - p[1]) * r) / toAfter] as const;
  return `${at(...a)}Q${at(p[0], p[1])} ${at(...b)}`;
}

/** Any straight-sided shape with soft corners. A point can carry its own radius. */
export function poly(points: readonly Point[], radius = 0) {
  const parts = points.map((p, i) => `${i ? "L" : "M"}${corner(points[(i + points.length - 1) % points.length]!, p, points[(i + 1) % points.length]!, p[2] ?? radius)}`);
  return `${parts.join("")}z`;
}

export const box = (x: number, y: number, w: number, h: number, r = 0) => {
  const c = Math.min(r, w / 2, h / 2);
  if (c <= 0) return `M${at(x, y)}H${n(x + w)}V${n(y + h)}H${n(x)}z`;
  const turn = (dx: number, dy: number) => `a${n(c)} ${n(c)} 0 0 1 ${at(dx, dy)}`;
  return `M${at(x + c, y)}H${n(x + w - c)}${turn(c, c)}V${n(y + h - c)}${turn(-c, c)}H${n(x + c)}${turn(-c, -c)}V${n(y + c)}${turn(c, -c)}z`;
};

export const round = (cx: number, cy: number, rx: number, ry = rx) =>
  `M${at(cx - rx, cy)}a${n(rx)} ${n(ry)} 0 1 0 ${at(rx * 2, 0)}a${n(rx)} ${n(ry)} 0 1 0 ${at(-rx * 2, 0)}z`;

/** Shapes inside each other cut holes, because every path is filled with evenodd. */
export const ring = (cx: number, cy: number, outer: number, inner: number) => round(cx, cy, outer) + round(cx, cy, inner);

const spot = (cx: number, cy: number, r: number, degrees: number) => {
  const a = (degrees * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const;
};

/** Part of a ring with round ends. 0 degrees points right, 90 down. */
export function arc(cx: number, cy: number, r: number, width: number, from: number, to: number) {
  const [o, i, e] = [r + width / 2, r - width / 2, width / 2];
  const big = to - from > 180 ? 1 : 0;
  return `M${at(...spot(cx, cy, o, from))}A${n(o)} ${n(o)} 0 ${big} 1 ${at(...spot(cx, cy, o, to))}A${n(e)} ${n(e)} 0 0 1 ${at(...spot(cx, cy, i, to))}A${n(i)} ${n(i)} 0 ${big} 0 ${at(...spot(cx, cy, i, from))}A${n(e)} ${n(e)} 0 0 1 ${at(...spot(cx, cy, o, from))}z`;
}

/** Part of a ring that ends in an arrow, clockwise. */
export function turn(cx: number, cy: number, r: number, width: number, from: number, to: number, head: number, length: number) {
  const [o, i, e] = [r + width / 2, r - width / 2, width / 2];
  const big = to - from > 180 ? 1 : 0;
  const a = (to * Math.PI) / 180;
  const [x, y] = spot(cx, cy, r, to);
  const tip: Point = [x - Math.sin(a) * length, y + Math.cos(a) * length];
  const [out, wide, near, inn] = [spot(cx, cy, o, to), spot(cx, cy, r + head, to), spot(cx, cy, r - head, to), spot(cx, cy, i, to)];
  return `M${at(...spot(cx, cy, o, from))}A${n(o)} ${n(o)} 0 ${big} 1 ${at(...out)}L${corner(out, wide, tip, 3)}L${corner(wide, tip, near, 4)}L${corner(tip, near, inn, 3)}L${at(...inn)}A${n(i)} ${n(i)} 0 ${big} 0 ${at(...spot(cx, cy, i, from))}A${n(e)} ${n(e)} 0 0 1 ${at(...spot(cx, cy, o, from))}z`;
}

/** Round petals around a middle. `inner` is where two petals meet. */
export function petals(cx: number, cy: number, count: number, inner: number, r: number) {
  const meet = (i: number) => at(...spot(cx, cy, inner, -90 + ((i - 0.5) * 360) / count));
  return `M${meet(0)}${Array.from({ length: count }, (_, i) => `A${n(r)} ${n(r)} 0 1 1 ${meet(i + 1)}`).join("")}z`;
}

/** A small cloud that stands on y. */
export const puff = (cx: number, y: number) => `M${at(cx - 10, y)}a8 8 0 0 1 0 -16a10.5 10.5 0 0 1 18 -2.5a9.3 9.3 0 0 1 1.5 18.5z`;

/** A thick line through points, drawn as a shape. */
export function bar(points: readonly Point[], width: number, radius = width / 3) {
  const side = (sign: number) =>
    points.map((p, i): Point => {
      const [a, b] = [points[i - 1] ?? p, points[i + 1] ?? p];
      const unit = (from: Point, to: Point) => {
        const d = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
        return [-(to[1] - from[1]) / d, (to[0] - from[0]) / d] as const;
      };
      const [u, v] = [i ? unit(a, p) : unit(p, b), i < points.length - 1 ? unit(p, b) : unit(a, p)];
      const [mx, my] = [u[0] + v[0], u[1] + v[1]];
      const k = width / (mx * mx + my * my);
      return [p[0] + mx * k * sign, p[1] + my * k * sign, radius];
    });
  return poly([...side(-1), ...side(1).reverse()]);
}

export const spin = (points: readonly Point[], degrees: number, cx = 50, cy = 50): Point[] =>
  points.map(([x, y, r]) => {
    const a = (degrees * Math.PI) / 180;
    return [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a), r];
  });

export const starPoints = (cx: number, cy: number, outer: number, inner: number, tips = 5): Point[] =>
  Array.from({ length: tips * 2 }, (_, i) => spot(cx, cy, i % 2 ? inner : outer, -90 + (i * 180) / tips));

export const star = (cx: number, cy: number, outer: number, inner = outer * 0.52, radius = outer * 0.18) => poly(starPoints(cx, cy, outer, inner), radius);

export function gear(cx: number, cy: number, outer: number, inner: number, teeth: number, radius: number, share = 0.5) {
  const step = 360 / teeth;
  return poly(
    Array.from({ length: teeth }, (_, i): Point[] => {
      const a = -90 + i * step;
      const [tip, foot] = [(step * share) / 2 - 2, (step * share) / 2 + 3];
      return [spot(cx, cy, inner, a - foot), spot(cx, cy, outer, a - tip), spot(cx, cy, outer, a + tip), spot(cx, cy, inner, a + foot)];
    }).flat(),
    radius,
  );
}

export const heart = (cx: number, cy: number, s: number) => {
  const p = (x: number, y: number) => at(cx + x * s, cy + y * s);
  return `M${p(0, 34)}C${p(-5, 34)} ${p(-37, 11)} ${p(-37, -12)}C${p(-37, -26)} ${p(-27, -34)} ${p(-17, -34)}C${p(-9, -34)} ${p(-3, -30)} ${p(0, -24)}C${p(3, -30)} ${p(9, -34)} ${p(17, -34)}C${p(27, -34)} ${p(37, -26)} ${p(37, -12)}C${p(37, 11)} ${p(5, 34)} ${p(0, 34)}z`;
};
