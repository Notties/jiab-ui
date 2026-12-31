import { describe, expect, test } from "bun:test";
import { contrast, luminance } from "./color";
import { createTheme, type TokenName } from "./theme";
import { themeNames, themes } from "./themes";
import { wrapNames, wraps } from "./wraps";

const pairs: [text: TokenName, on: TokenName, min: number][] = [
  ["ink", "panel", 7], ["ink", "panel-soft", 7], ["ink", "panel-deep", 7],
  ["ink-soft", "panel", 4.5], ["ink-soft", "panel-soft", 4.5],
  ["ink", "paper", 7], ["paper", "ink", 7],
  ["accent", "paper", 4.5], ["accent", "bright", 4.5], ["ink", "bright", 7], ["error", "panel", 4.5], ["error", "paper", 4.5],
  ["outline", "paper", 3],
  ["on-tone", "coin", 4.5], ["on-tone", "go", 4.5], ["on-tone", "stop", 4.5],
  ["on-tone", "common", 4.5], ["on-tone", "special", 4.5], ["on-tone", "rare", 4.5],
  ["ink", "hill-1", 7], ["ink", "hill-2", 7], ["ink", "hill-3", 7], ["ink", "hill-4", 7],
  ["ink", "yours", 7], ["ink-soft", "yours", 4.5], ["ink", "dusk", 7],
  ["ink", "sky-1", 7], ["ink", "sky-2", 7], ["ink", "sky-3", 7],
];

describe.each(themeNames)("%s", (name) => {
  test.each([["day", "normal"], ["day", "more"], ["night", "normal"], ["night", "more"]] as const)("text is readable by %s, %s contrast", (mode, contrastMode) => {
    const t = createTheme(themes[name], { mode, contrast: contrastMode });
    for (const ground of ["bold", "dark", "night-1", "night-2"] as const) expect(contrast("#ffffff", t[ground]), `white on ${ground}`).toBeGreaterThanOrEqual(4.5);
    for (const [text, on, min] of pairs) expect(contrast(t[text], t[on]), `${text} on ${on}`).toBeGreaterThanOrEqual(min);
    for (const on of ["panel", "panel-soft", "panel-deep"] as const) expect(contrast(t.focus, t[on]), `focus on ${on}`).toBeGreaterThanOrEqual(3);
  });
  test("the lip is darker than the face it carries", () => {
    for (const mode of ["day", "night"] as const) {
      const t = createTheme(themes[name], { mode });
      expect(luminance(t["main-lip"])).toBeLessThan(luminance(t.main));
      expect(luminance(t.lip)).toBeLessThan(luminance(t["panel-soft"]));
      // raised is lighter than the ground, and a tray is darker, by day and by night
      const steps = [t.paper, t.panel, t["panel-soft"], t["panel-deep"]].map(luminance);
      expect(steps).toEqual([...steps].sort((a, b) => b - a));
    }
  });
  test("big white text is readable on the main button", () => {
    for (const mode of ["day", "night"] as const) {
      const t = createTheme(themes[name], { mode });
      expect(contrast(t["on-main"], t.main)).toBeGreaterThanOrEqual(3);
    }
  });
  test("more contrast lifts the main button to 7", () => {
    const t = createTheme(themes[name], { contrast: "more" });
    expect(contrast(t["on-main"], t.main)).toBeGreaterThanOrEqual(7);
  });
});

test("the gift papers have the same colors in Tailwind", async () => {
  const css = await Bun.file(new URL("../tailwind.css", import.meta.url)).text();
  for (const name of wrapNames) expect(css).toContain(`--color-wrap-${name}: ${wraps[name].face};`);
  expect(css.match(/--color-wrap-/g)).toHaveLength(wrapNames.length);
});

test("hand-picked colors are kept exactly, except with more contrast", () => {
  const seed = { ...themes.tangerine, exact: { panel: "#fdf1dc", lip: "#cfa57c" } } as const;
  const t = createTheme(seed);
  expect(t.main).toBe(themes.tangerine.main);
  expect(t).toMatchObject(seed.exact);
  expect(createTheme(seed, { contrast: "more" }).panel).toBe("#ffffff");
});

test("any hue gives a main color that big white text can sit on", () => {
  const seed = { ...themes.tangerine, main: undefined };
  for (let hue = 0; hue < 360; hue += 5) {
    const t = createTheme({ ...seed, hue });
    expect(contrast(t["on-main"], t.main), `hue ${hue}`).toBeGreaterThanOrEqual(3);
  }
});
