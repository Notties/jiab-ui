export type Hex = `#${string}`;

const DEG = Math.PI / 180;

/** OKLCH to linear sRGB. Values outside 0..1 are out of gamut. */
function oklchToLinear(l: number, c: number, h: number): [number, number, number] {
  const a = c * Math.cos(h * DEG);
  const b = c * Math.sin(h * DEG);
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
  ];
}

/** The other way around: lightness, chroma and hue of a hex color. */
export function toOklch(hex: Hex): [l: number, c: number, h: number] {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  const L = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const M = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const S = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * L - 2.428592205 * M + 0.4505937099 * S;
  const B = 0.0259040371 * L + 0.7827717662 * M - 0.808675766 * S;
  return [0.2104542553 * L + 0.793617785 * M - 0.0040720468 * S, Math.hypot(a, B), (Math.atan2(B, a) / DEG + 360) % 360];
}

const inGamut = (rgb: number[]) => rgb.every((v) => v >= -0.0005 && v <= 1.0005);

/** OKLCH to hex. Chroma is lowered until the color fits in sRGB, so hue and lightness stay put. */
export function oklch(l: number, c: number, h: number): Hex {
  let chroma = c;
  let rgb = oklchToLinear(l, chroma, h);
  while (chroma > 0 && !inGamut(rgb)) {
    chroma = Math.max(0, chroma - 0.004);
    rgb = oklchToLinear(l, chroma, h);
  }
  const channel = (value: number) => {
    const v = Math.min(1, Math.max(0, value));
    const s = v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
    return Math.round(s * 255).toString(16).padStart(2, "0");
  };
  return `#${rgb.map(channel).join("")}`;
}

/** WCAG relative luminance of a six digit hex color. */
export function luminance(hex: Hex): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio, from 1 to 21. */
export function contrast(a: Hex, b: Hex): number {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

export type Need = readonly [against: Hex, ratio: number];

/** Moves lightness one step at a time until every contrast target is met. */
export function fit(l: number, c: number, h: number, needs: Need[], step: number): Hex {
  let lightness = l;
  let color = oklch(lightness, c, h);
  for (let i = 0; i < 70 && needs.some(([bg, min]) => contrast(color, bg) < min); i++) {
    lightness += step;
    if (lightness < 0.05 || lightness > 0.985) break;
    color = oklch(lightness, c, h);
  }
  return color;
}

/** Puts some of `b` into `a`. */
export function blend(a: Hex, b: Hex, amount: number): Hex {
  const part = (i: number) => {
    const [x, y] = [a, b].map((hex) => parseInt(hex.slice(i, i + 2), 16)) as [number, number];
    return Math.round(x + (y - x) * amount).toString(16).padStart(2, "0");
  };
  return `#${part(1)}${part(3)}${part(5)}`;
}

/** Multiplies every channel, so the color gets darker and keeps its hue. */
export function darken(hex: Hex, amount: number): Hex {
  const part = (i: number) =>
    Math.round(parseInt(hex.slice(i, i + 2), 16) * amount).toString(16).padStart(2, "0");
  return `#${part(1)}${part(3)}${part(5)}`;
}
