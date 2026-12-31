/** The eight colors a friend can have. */
const face = { cocoa: "#c98350", grape: "#8b8cf0", honey: "#ff9d4f", sunny: "#ffd84f", mint: "#56cdbd", rose: "#e3a6ea", sky: "#74bdf8", coral: "#ff8a80" } as const;
export type Coat = keyof typeof face;
export const coats = Object.keys(face) as Coat[];

const channel = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
const mix = (a: string, b: string, t: number) => "#" + [0, 1, 2].map((i) => Math.round(channel(a, i) + (channel(b, i) - channel(a, i)) * t).toString(16).padStart(2, "0")).join("");
/** Shadows lean to their own warm or cool side, or they would look dirty. */
const shade: Record<Coat, string> = { cocoa: "#9a5733", grape: "#6562cd", honey: "#e2702c", sunny: "#f0a833", mint: "#2f9f9b", rose: "#bd7bcb", sky: "#4590de", coral: "#dd5a66" };

export function tones(coat: Coat) {
  const [f, s] = [face[coat], shade[coat]];
  return {
    coat: f, "coat.light": mix(f, "#ffffff", 0.45), "coat.shade": s, "coat.deep": mix(s, "#2d2240", 0.4), "coat.belly": mix(f, "#fff9ee", 0.78),
    mane: mix(s, "#2d2240", 0.35), "mane.light": s, "mane.shade": mix(s, "#2d2240", 0.6), "mane.deep": "#2d2240",
  };
}
