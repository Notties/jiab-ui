export interface Scale {
  min: number;
  max: number;
  ticks: number[];
}

/** Round numbers for the side of a chart, with zero always among them. */
export function scaleOf(values: readonly number[], steps = 4): Scale {
  const lowest = Math.min(0, ...values);
  const highest = Math.max(0, ...values);
  const rough = (highest - lowest || 1) / steps;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = ([1, 2, 5, 10].find((n) => n * power >= rough * 0.999) ?? 10) * power;
  // 2.5 people do not exist
  const whole = values.every(Number.isInteger) ? Math.max(1, step) : step;
  const from = Math.floor(lowest / whole + 1e-9);
  const to = Math.max(from + 1, Math.ceil(highest / whole - 1e-9));
  const ticks = Array.from({ length: to - from + 1 }, (_, i) => Number(((from + i) * whole).toPrecision(12)));
  return { min: ticks[0]!, max: ticks.at(-1)!, ticks };
}

/** How high a value stands, from 0 at the bottom to 100 at the top. */
export const heightOf = (value: number, { min, max }: Scale) => ((value - min) / (max - min)) * 100;

type Dot = readonly [x: number, y: number];
const at = (n: number) => Number(n.toFixed(2));

/** A soft line through every dot. It never goes higher or lower than the dots themselves, so it shows nothing that is not there. */
export function softLine(dots: readonly Dot[]): string {
  if (!dots.length) return "";
  const slopes = dots.slice(1).map(([x, y], i) => (y - dots[i]![1]) / (x - dots[i]![0]));
  const lean = dots.map((_, i) => {
    const [a, b] = [slopes[i - 1], slopes[i]];
    if (a === undefined || b === undefined) return a ?? b ?? 0;
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  return dots
    .map(([x, y], i) => {
      if (!i) return `M${at(x)} ${at(y)}`;
      const [px, py] = dots[i - 1]!;
      const third = (x - px) / 3;
      return `C${at(px + third)} ${at(py + lean[i - 1]! * third)} ${at(x - third)} ${at(y - lean[i]! * third)} ${at(x)} ${at(y)}`;
    })
    .join("");
}

/** The dots of a line, in pieces: it breaks where a value is missing. */
export function unbroken<T>(dots: readonly (T | null)[]): T[][] {
  const pieces: T[][] = [];
  dots.forEach((dot, i) => {
    if (dot === null) return;
    if (i && dots[i - 1] !== null) pieces.at(-1)!.push(dot);
    else pieces.push([dot]);
  });
  return pieces;
}

/** Whole percentages that are 100 together. */
export function shares(values: readonly number[]): number[] {
  const sum = values.reduce((a, b) => a + b, 0);
  if (sum <= 0) return values.map(() => 0);
  const exact = values.map((v) => (v / sum) * 100);
  const whole = exact.map(Math.floor);
  const missing = 100 - whole.reduce((a, b) => a + b, 0);
  exact.map((v, i) => [v - whole[i]!, i] as const).toSorted((a, b) => b[0] - a[0]).slice(0, missing).forEach(([, i]) => whole[i]!++);
  return whole;
}

/** A slice of a ring around 50 50, from one share of the round to another. The gap is as wide on the inside as on the outside. */
export function slice(from: number, to: number, outer: number, inner: number, gap: number): string {
  const point = (r: number, turn: number) => {
    const angle = turn * 2 * Math.PI;
    return `${at(50 + r * Math.sin(angle))} ${at(50 - r * Math.cos(angle))}`;
  };
  // an arc that ends where it starts is nothing, so a full ring goes almost around
  const end = Math.min(to, from + 0.9999);
  const middle = (from + end) / 2;
  const side = (r: number) => (to - from >= 0.9999 ? 0 : gap / 2 / (2 * Math.PI * r));
  const [a, b] = [Math.min(from + side(outer), middle), Math.max(end - side(outer), middle)];
  const [c, d] = [Math.min(from + side(inner), middle), Math.max(end - side(inner), middle)];
  return `M${point(outer, a)}A${outer} ${outer} 0 ${b - a > 0.5 ? 1 : 0} 1 ${point(outer, b)}L${point(inner, d)}A${inner} ${inner} 0 ${d - c > 0.5 ? 1 : 0} 0 ${point(inner, c)}z`;
}
