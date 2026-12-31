import { blend, darken, fit, oklch, toOklch, type Hex } from "./color";

/** The few choices a theme is made from. Everything else is worked out. */
export interface ThemeSeed {
  /** Exact brand color for main buttons. Leave out to let the hue decide. */
  main?: Hex;
  /** OKLCH hue (0 to 360) of the main color and its relatives. */
  hue: number;
  chroma?: number;
  /** Hue of text and name tags. */
  inkHue: number;
  /** Hue of the cream panels. */
  panelHue: number;
  sky: readonly [Hex, Hex, Hex];
  /** The hill far away, the one close by, and the ground going down. Light, because the text on them is ink. */
  hills: readonly [Hex, Hex, Hex, Hex];
  /** Hand-picked colors that win over the computed ones. "more" contrast and the night ignore them. */
  exact?: Partial<Record<TokenName, Hex>>;
}

export const tokenNames = [
  "ink", "ink-soft", "paper", "panel", "panel-soft", "panel-deep",
  "edge", "lip", "outline", "bright", "dark",
  "main", "on-main", "main-lip", "accent", "bold", "focus",
  "coin", "go", "stop", "error", "on-tone",
  "common", "special", "rare",
  "yours", "dusk", "night-1", "night-2",
  "sky-1", "sky-2", "sky-3", "hill-1", "hill-2", "hill-3", "hill-4",
] as const;

export type TokenName = (typeof tokenNames)[number];
export type ThemeTokens = Record<TokenName, Hex>;

export interface ThemeOptions {
  /** "more" deepens colors until text reaches 7 to 1. */
  contrast?: "normal" | "more";
  /** "night" turns the lights down: the same hues, light text on dark panels. */
  mode?: "day" | "night";
}

const WHITE: Hex = "#ffffff";

/**
 * Turns a seed into every color role.
 *
 * Text on `main` is always white, bold and 19px or larger. A computed main color
 * reaches 3 to 1 for that size. An exact brand color is kept as given, so check it
 * yourself. "more" contrast ignores the brand color.
 */
export function createTheme(seed: ThemeSeed, options: ThemeOptions = {}): ThemeTokens {
  const more = options.contrast === "more";
  if (options.mode === "night") return createNight(seed, more);
  const { hue, inkHue, panelHue, chroma = 0.17, exact } = seed;
  const warm = hue > 35 && hue < 200;

  const ink = oklch(more ? 0.16 : 0.28, 0.055, inkHue);
  const paper = more ? WHITE : oklch(0.986, 0.014, panelHue);
  const panel = more ? WHITE : oklch(0.962, 0.031, panelHue);
  const panelSoft = oklch(more ? 0.93 : 0.912, 0.048, panelHue - 2);
  const panelDeep = oklch(0.862, 0.063, panelHue - 5);
  // the white edge around everything raised, the solid lip below it, and the line around fields
  const edge = more ? ink : WHITE;
  const lip = oklch(more ? 0.55 : 0.75, 0.074, panelHue - 16);
  const outline = more ? ink : fit(0.654, 0.039, panelHue - 33, [[paper, 3.05]], -0.01);
  const inkSoft = fit(0.5, 0.05, inkHue === 300 ? 65 : inkHue, [[panel, 5], [panelSoft, 4.6]], -0.01);

  const main =
    !more && seed.main
      ? seed.main
      : warm
        ? fit(0.72, chroma, hue, [[WHITE, more ? 7 : 3.1]], -0.01)
        : fit(0.56, chroma, hue, [[WHITE, more ? 7 : 4.8], [panel, 3.1]], -0.01);

  const focus = more
    ? ink
    : fit(warm ? 0.68 : 0.52, chroma, hue, [[panel, warm ? 3.4 : 5], [panelSoft, warm ? 3.1 : 4.5], [panelDeep, 3]], -0.01);
  const accent = fit(0.56, chroma, hue, [[WHITE, more ? 7 : 4.8]], -0.01);

  // Next to a warm main color, danger moves toward pink so the two never look alike.
  const stop = warm ? oklch(0.785, 0.115, 12) : oklch(0.785, 0.115, 27);

  return {
    ink, "ink-soft": inkSoft, paper, panel, "panel-soft": panelSoft, "panel-deep": panelDeep,
    edge, lip, outline,
    main, "on-main": WHITE, "main-lip": darken(main, 0.74), accent, focus,
    // Things that are chosen, the ground for white text, and the dark lines around drawings
    bright: WHITE, bold: (!more && exact?.accent) || accent, dark: (!more && exact?.ink) || ink,
    // The tones are one family: about as light and as strong as each other, and softer than the pictures standing on them
    coin: oklch(0.875, 0.115, 86), go: oklch(0.83, 0.105, 133), stop, error: warm ? "#b81f4e" : "#c22f3f",
    "on-tone": fit(0.28, 0.055, inkHue, [[stop, 6]], -0.01),
    common: oklch(0.79, 0.095, 294), special: oklch(0.83, 0.09, 8), rare: oklch(0.8, 0.09, 236),
    // your own row in a list, and what stands behind faces: cool, so warm skin and fur show on it
    yours: oklch(more ? 0.94 : 0.925, warm ? 0.05 : 0.045, hue), dusk: more ? "#eee3f0" : "#dccbdf",
    "night-1": "#1b2142", "night-2": "#40345c",
    "sky-1": seed.sky[0], "sky-2": seed.sky[1], "sky-3": seed.sky[2],
    "hill-1": seed.hills[0], "hill-2": seed.hills[1], "hill-3": seed.hills[2], "hill-4": seed.hills[3],
    ...(more ? {} : exact),
  };
}

/**
 * The same theme after dark. As by day, what is raised is lighter than what it stands on, and trays are darker.
 * Hills keep their color, only without the sun.
 */
function createNight({ hue, inkHue, panelHue, chroma = 0.17, main: brand, hills }: ThemeSeed, more: boolean): ThemeTokens {
  const warm = hue > 35 && hue < 200;
  const wall = (l: number, c = 0.042) => oklch(l, c, inkHue);

  const ink = oklch(more ? 0.985 : 0.945, 0.022, panelHue);
  const [paper, panel, panelSoft, panelDeep] = more ? [wall(0.16), wall(0.16), wall(0.24), wall(0.31)] : [wall(0.325), wall(0.275), wall(0.23), wall(0.185)];
  const bright = wall(more ? 0.25 : 0.41, 0.055);
  const yours = oklch(more ? 0.3 : 0.39, 0.06, hue);
  const lit = (l: number, c: number, h: number, ratio: number) => fit(l, c, h, [[paper, ratio], [panelSoft, ratio], [bright, ratio], [yours, ratio]], 0.01);
  const accent = lit(0.76, Math.min(chroma, 0.13), hue, more ? 7 : 4.6);

  const main =
    !more && brand
      ? brand
      : warm
        ? fit(0.72, chroma, hue, [[WHITE, more ? 7 : 3.1]], -0.01)
        : fit(0.6, chroma, hue, [[WHITE, more ? 7 : 4]], -0.01);
  const stop = warm ? oklch(0.75, 0.115, 12) : oklch(0.75, 0.115, 27);
  const dark = wall(more ? 0.1 : 0.165);
  // every night is blue at the top, and near the ground it still glows in the color of the theme
  const [top, glow] = [oklch(0.2, 0.062, 278), oklch(0.37, 0.08, inkHue + 8)];
  const hill = (day: Hex, l: number) => {
    const [, c, h] = toOklch(day);
    return oklch(l, c * 0.5, h + (h < 180 && h > 90 ? 18 : 0));
  };

  return {
    ink, "ink-soft": lit(0.78, 0.04, panelHue, more ? 7 : 5), paper, panel, "panel-soft": panelSoft, "panel-deep": panelDeep,
    edge: more ? ink : wall(0.46, 0.055), lip: wall(more ? 0.5 : 0.13), outline: more ? ink : fit(0.55, 0.055, inkHue, [[paper, 3.05]], 0.01),
    bright, dark,
    main, "on-main": WHITE, "main-lip": darken(main, 0.6), accent, bold: fit(0.5, chroma * 0.85, hue, [[WHITE, more ? 7 : 4.8]], -0.01), focus: accent,
    coin: oklch(0.835, 0.115, 86), go: oklch(0.79, 0.105, 133), stop, error: lit(0.75, 0.14, warm ? 8 : 25, more ? 7 : 4.6),
    "on-tone": fit(0.22, 0.055, inkHue, [[stop, 6]], -0.01),
    common: oklch(0.75, 0.095, 294), special: oklch(0.79, 0.09, 8), rare: oklch(0.76, 0.09, 236),
    yours, dusk: wall(0.42, 0.05),
    "night-1": "#1b2142", "night-2": "#40345c",
    "sky-1": top, "sky-2": blend(top, glow, 0.5), "sky-3": glow,
    "hill-1": hill(hills[0], 0.4), "hill-2": hill(hills[1], 0.345), "hill-3": hill(hills[2], 0.325), "hill-4": hill(hills[3], 0.3),
  };
}

/** Theme tokens as CSS custom properties, ready for a `style` prop. */
export function themeVars(tokens: ThemeTokens): Record<`--jiab-${TokenName}`, Hex> {
  return Object.fromEntries(tokenNames.map((n) => [`--jiab-${n}`, tokens[n]])) as Record<`--jiab-${TokenName}`, Hex>;
}
