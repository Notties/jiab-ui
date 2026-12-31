import type { ThemeSeed } from "./theme";

/** The default goes first: its colors are also set on :root, and the themes after it have to win over that. */
export const themes = {
  "rice-paper": {
    hue: 290,
    inkHue: 300,
    panelHue: 80,
    sky: ["#c1e5ef", "#ecf1df", "#fef2dc"],
    hills: ["#cadea1", "#b3ce8a", "#adc986", "#a6c584"],
  },
  tangerine: {
    main: "#ee5f1f",
    hue: 42,
    inkHue: 30,
    panelHue: 75,
    sky: ["#ffc79c", "#ffe0c2", "#fff4e3"],
    hills: ["#fec7a2", "#f1b385", "#ecaf7f", "#e6ab79"],
  },
  strawberry: {
    main: "#ea4479",
    hue: 0,
    inkHue: 5,
    panelHue: 40,
    sky: ["#ffc4cf", "#ffdde0", "#fff1ea"],
    hills: ["#ffc0d1", "#f2acbc", "#eea7b6", "#e9a2b0"],
    // brick red, so an error never looks like the pink of a focused field
    exact: { error: "#a62a12" },
  },
  sunset: {
    hue: 328,
    inkHue: 325,
    panelHue: 65,
    sky: ["#d9c2f5", "#ffcfd2", "#ffe9c9"],
    hills: ["#dfc9fa", "#d1b5eb", "#cdb0e5", "#caabdf"],
  },
  matcha: {
    hue: 138,
    chroma: 0.16,
    inkHue: 150,
    panelHue: 112,
    sky: ["#d3e8b4", "#e7f2cf", "#fbf8e2"],
    hills: ["#d6e09f", "#c3d189", "#bdcc84", "#b6c87f"],
  },
  lagoon: {
    hue: 205,
    inkHue: 225,
    panelHue: 200,
    sky: ["#aee6ee", "#d3f2f0", "#fff6df"],
    hills: ["#a1e3e0", "#86d2d2", "#82cdce", "#7dc8cb"],
  },
  blueberry: {
    hue: 262,
    inkHue: 270,
    panelHue: 275,
    sky: ["#bcd3ff", "#d9e4ff", "#f4f1ff"],
    hills: ["#c1d4fe", "#afc2f1", "#abbdec", "#a8b7e7"],
  },
  cocoa: {
    hue: 48,
    chroma: 0.1,
    inkHue: 45,
    panelHue: 75,
    sky: ["#ecd3b8", "#f5e4cf", "#fdf4e6"],
    hills: ["#eecdb1", "#debb9a", "#d9b795", "#d3b390"],
  },
  // the colors of Cozy Party: orange buttons and cream panels in front of a wooden theatre at night
  campfire: {
    main: "#fa6400",
    hue: 45,
    inkHue: 350,
    panelHue: 80,
    sky: ["#dccbdf", "#f6dcd3", "#ffe9cf"],
    hills: ["#fcd0b7", "#f4c2a4", "#efbea0", "#eaba9b"],
    exact: {
      ink: "#4a2c38", "ink-soft": "#74525a", paper: "#fffaf0", panel: "#fdf1dc", "panel-soft": "#f3dfbf", "panel-deep": "#e9cda4",
      lip: "#cfa57c", outline: "#a58a7c", "main-lip": "#bd4d00", accent: "#ad4600", error: "#b3261e", yours: "#ffe3cc",
    },
  },
} as const satisfies Record<string, ThemeSeed>;

export type ThemeName = keyof typeof themes;
export const defaultTheme: ThemeName = "rice-paper";
export const themeNames = Object.keys(themes) as ThemeName[];
